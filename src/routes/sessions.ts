import type { SessionPayload } from "@/lib/api/responses";
import {
  supportsTruckMap,
  validInspection,
} from "@/lib/diagnostic-policy/guides";
import { knowledgeForSession } from "@/lib/knowledge/ontology";
import { evidenceCatalog } from "@/lib/evidence/catalog";
import { Router, type Response } from "express";
import {
  buildPayload,
  errorResult,
  mutateSession,
  parseBody,
  withSession,
  type ApiResult,
} from "@/lib/api/handlers";
import { uploadLimits } from "@/lib/config/env";
import {
  evaluateSession,
  nextQuestionFor,
  questionById,
} from "@/lib/diagnostic-policy";
import { testById } from "@/lib/diagnostic-policy/tests-catalog";
import { PROCEDURES } from "@/lib/procedures";
import { seriesForModelCode } from "@/lib/retrieval";
import {
  createId,
  createSessionAccess,
  newSession,
  sessionStore,
} from "@/lib/store";
import {
  actionRequestSchema,
  createSessionRequestSchema,
  patchVehicleRequestSchema,
  postAnswerRequestSchema,
  postEvidenceRequestSchema,
  postOutcomeRequestSchema,
  postStepRequestSchema,
} from "@/lib/validation/schemas";
import { accountToken, credential, indexCase } from "./garage";
import type { DiagnosticSession, EvidenceItem } from "@/types";

export const sessionsRouter = Router();

const MEDIA_TYPES = new Set(["photo", "video", "audio"]);

async function send(res: Response, result: ApiResult) {
  if (res.locals.caseKey && res.req.method !== "GET" && result.status === 200) {
    const session = (result.body as { session?: DiagnosticSession }).session;
    if (session) await indexCase(session.id, session);
  }
  res.status(result.status).json(result.body);
}

function stripUndefined<T extends Record<string, unknown>>(
  value: T,
): Partial<T> {
  return Object.fromEntries(
    Object.entries(value).filter(([, entry]) => entry !== undefined),
  ) as Partial<T>;
}

sessionsRouter.post(["/", "/:id/cases"], async (req, res) => {
  const parsed = parseBody(createSessionRequestSchema, req.body);
  if (!parsed.ok) return send(res, parsed.result);

  const session = newSession(createId("ses"), parsed.data.complaint ?? "");
  if (typeof req.params.id === "string") {
    const source = await sessionStore.authorize(
      req.params.id,
      credential(req, res, req.params.id),
    );
    if (!source) return send(res, errorResult(404, "session_not_found"));
    // Copy identity only. Each case requires its own bearer token.
    session.vehicle = structuredClone(source.vehicle);
  }
  const access = createSessionAccess(accountToken(res, session.id));
  await sessionStore.create(session, access.tokenHash);
  if (res.locals.caseKey) await indexCase(session.id, session);

  res.status(201).json({
    ...(await buildPayload(session)),
    ...(res.locals.caseKey
      ? { accountCase: true }
      : { sessionAccessToken: access.accessToken }),
  } satisfies SessionPayload);
});

sessionsRouter.get("/:id", async (req, res) => {
  const result = await withSession(
    req.params.id,
    credential(req, res, req.params.id),
    async (session) => ({
      status: 200,
      body: await buildPayload(session),
    }),
  );
  await send(res, result);
});

sessionsRouter.delete("/:id", async (req, res) => {
  const authorized = await sessionStore.authorize(
    req.params.id,
    credential(req, res, req.params.id),
  );
  if (!authorized) return send(res, errorResult(404, "session_not_found"));
  const deleted = await sessionStore.delete(req.params.id);
  if (!deleted) return send(res, errorResult(404, "session_not_found"));
  if (res.locals.caseKey) await indexCase(req.params.id);
  res.status(204).end();
});

sessionsRouter.patch("/:id/vehicle", async (req, res) => {
  const parsed = parseBody(patchVehicleRequestSchema, req.body);
  if (!parsed.ok) return send(res, parsed.result);

  const patch = parsed.data;

  if (
    (patch.manufacturer && patch.manufacturer !== "Toyota") ||
    (patch.modelName && patch.modelName !== "Land Cruiser")
  ) {
    return send(res, errorResult(422, "unsupported_vehicle"));
  }

  const result = await mutateSession(
    req.params.id,
    credential(req, res, req.params.id),
    (session) => {
      const merged = { ...session.vehicle, ...stripUndefined(patch) };

      // A model code implies its series. Inferred values are labelled as such.
      const inferredSeries = merged.modelCode
        ? seriesForModelCode(merged.modelCode)
        : undefined;
      if (merged.series === "unknown" && inferredSeries) {
        merged.series = inferredSeries;
      }

      const userSuppliedIdentity =
        patch.manufacturer !== undefined ||
        patch.modelName !== undefined ||
        patch.submodel !== undefined ||
        patch.vin !== undefined ||
        patch.series !== undefined ||
        patch.modelCode !== undefined ||
        patch.chassisCode !== undefined ||
        patch.engineCode !== undefined;

      return {
        ...session,
        vehicle: {
          ...merged,
          identificationConfidence: userSuppliedIdentity
            ? "user-confirmed"
            : merged.identificationConfidence,
        },
      };
    },
  );
  await send(res, result);
});

sessionsRouter.post("/:id/answers", async (req, res) => {
  const parsed = parseBody(postAnswerRequestSchema, req.body);
  if (!parsed.ok) return send(res, parsed.result);

  const question = questionById(parsed.data.questionId);
  if (!question) return send(res, errorResult(422, "unknown_question"));

  const authorized = await sessionStore.authorize(
    req.params.id,
    credential(req, res, req.params.id),
  );
  if (!authorized) return send(res, errorResult(404, "session_not_found"));
  const currentQuestion = nextQuestionFor(authorized);
  const recheck =
    parsed.data.questionId === "cranking-speed" &&
    currentQuestion === null &&
    authorized.answers.some(
      (a) =>
        a.questionId === "cranking-speed" &&
        ((["slow", "very-slow", "no-crank", "unknown"].includes(a.value) &&
          parsed.data.value === "normal") ||
          (a.value === "unknown" &&
            ["slow", "very-slow", "no-crank"].includes(parsed.data.value))),
    ) &&
    !authorized.answers.some((a) => a.questionId === "does-it-start");
  if (!recheck && currentQuestion?.id !== parsed.data.questionId) {
    return send(res, errorResult(409, "answer_not_current"));
  }

  const allowed = question.options.map((option) => option.value);
  if (allowed.length > 0 && !allowed.includes(parsed.data.value)) {
    return send(res, errorResult(422, "invalid_answer_value"));
  }

  const result = await mutateSession(
    req.params.id,
    credential(req, res, req.params.id),
    (session) => ({
      ...session,
      ...(recheck
        ? {
            actions: [
              ...(session.actions ?? []),
              {
                id: crypto.randomUUID(),
                kind: "Follow-up" as const,
                occurredAt: new Date().toISOString(),
                recordedAt: new Date().toISOString(),
                note:
                  "Cranking rechecked. Previous observation was " +
                  session.answers.find((a) => a.questionId === "cranking-speed")
                    ?.value +
                  ". New observation · " +
                  parsed.data.value +
                  ".",
              },
            ],
          }
        : {}),
      answers: [
        ...session.answers.filter(
          (answer) => answer.questionId !== parsed.data.questionId,
        ),
        {
          questionId: parsed.data.questionId,
          value: parsed.data.value,
          freeText: parsed.data.freeText,
          answeredAt: new Date().toISOString(),
        },
      ],
    }),
  );
  await send(res, result);
});

sessionsRouter.post("/:id/evidence", async (req, res) => {
  const parsed = parseBody(postEvidenceRequestSchema, req.body);
  if (!parsed.ok) return send(res, parsed.result);

  const body = parsed.data;
  const isMedia = MEDIA_TYPES.has(body.type);

  if (isMedia && body.allowModelAnalysis) {
    return send(res, errorResult(409, "media_transport_not_configured"));
  }

  if (isMedia) {
    if (body.sizeBytes && body.sizeBytes > uploadLimits.maxUploadBytes) {
      return send(res, errorResult(413, "file_too_large"));
    }
    if (
      body.mimeType &&
      !uploadLimits.allowedMimeTypes.includes(body.mimeType)
    ) {
      return send(res, errorResult(415, "unsupported_media_type"));
    }
    if (
      body.type === "video" &&
      body.durationSeconds &&
      body.durationSeconds > uploadLimits.maxVideoSeconds
    ) {
      return send(res, errorResult(413, "video_too_long"));
    }
  }

  if (body.type === "measurement" && !body.measurement) {
    return send(res, errorResult(422, "measurement_required"));
  }

  const item: EvidenceItem = {
    id: createId("evd"),
    type: body.type,
    userDescription: body.userDescription,
    machineObservation: undefined,
    observationLimit: isMedia
      ? "Only filename, type and size metadata were recorded. The selected file was not uploaded or analyzed."
      : undefined,
    captureConditions: {
      engineTemperature: body.captureConditions?.engineTemperature ?? "unknown",
      timing: body.captureConditions?.timing,
      relationToRepair: body.captureConditions?.relationToRepair ?? "unknown",
    },
    provenance: "user",
    fileName: body.fileName,
    mimeType: body.mimeType,
    sizeBytes: body.sizeBytes,
    createdAt: new Date().toISOString(),
    measurement: body.measurement,
  };

  const result = await mutateSession(
    req.params.id,
    credential(req, res, req.params.id),
    (session) => ({
      ...session,
      evidence: [...session.evidence, item],
    }),
  );
  await send(res, result);
});

sessionsRouter.post("/:id/analyze", async (req, res) => {
  const result = await withSession(
    req.params.id,
    credential(req, res, req.params.id),
    async (session) => ({
      status: 200,
      body: await buildPayload(session, { explain: true }),
    }),
  );
  await send(res, result);
});

sessionsRouter.post("/:id/actions", async (req, res) => {
  const parsed = parseBody(actionRequestSchema, req.body);
  if (!parsed.ok) return send(res, parsed.result);
  const action = parsed.data;
  if (Date.parse(action.occurredAt) > Date.now() + 60000)
    return send(res, errorResult(422, "future_action"));

  let conflict = false;
  let invalid = false;
  const result = await mutateSession(
    req.params.id,
    credential(req, res, req.params.id),
    (session) => {
      const actions = session.actions ?? [];
      const existing = actions.find((item) => item.id === action.id);
      if (existing) {
        conflict =
          JSON.stringify(existing.inspection) !==
            JSON.stringify(action.inspection) ||
          existing.note !== action.note ||
          existing.target !== action.target ||
          existing.kind !== action.kind ||
          existing.occurredAt !== action.occurredAt ||
          existing.odometerKm !== action.odometerKm;
        return session;
      }
      if (!validInspection(session, action)) {
        invalid = true;
        return session;
      }
      return {
        ...session,
        actions: [
          ...actions,
          { ...action, recordedAt: new Date().toISOString() },
        ],
      };
    },
  );
  await send(
    res,
    invalid
      ? errorResult(422, "invalid_inspection")
      : conflict
        ? errorResult(409, "action_id_conflict")
        : result,
  );
});

sessionsRouter.post("/:id/steps", async (req, res) => {
  const parsed = parseBody(postStepRequestSchema, req.body);
  if (!parsed.ok) return send(res, parsed.result);

  const { stepId, completed } = parsed.data;
  const procedure = PROCEDURES.find((p) =>
    p.steps.some((s) => s.id === stepId),
  );
  const step = procedure?.steps.find((s) => s.id === stepId);
  if (!procedure || !step) {
    return send(res, errorResult(422, "unknown_procedure_step"));
  }

  let blocked = false;
  const result = await mutateSession(
    req.params.id,
    credential(req, res, req.params.id),
    (session) => {
      blocked = false;
      if (session.completedStepIds.includes(stepId) === completed)
        return session;
      // Re-evaluate against the stored case inside the mutation. Another
      // device may have changed the vehicle, evidence or an earlier step.
      if (completed) {
        const progress = evaluateSession(session).repairs?.find(
          (p) => p.id === procedure.id,
        );
        if (progress?.current !== stepId || progress.blocked) {
          blocked = true;
          return session;
        }
      }
      const now = new Date().toISOString();
      return {
        ...session,
        actions: [
          ...(session.actions ?? []),
          {
            id: crypto.randomUUID(),
            kind: completed ? "Step completed" : "Step reopened",
            stepId,
            target: supportsTruckMap(session.vehicle)
              ? step.location?.target
              : undefined,
            note: step.instruction,
            occurredAt: now,
            recordedAt: now,
          },
        ],
        completedStepIds: completed
          ? [...session.completedStepIds, stepId]
          : session.completedStepIds.filter((value) => value !== stepId),
      };
    },
  );
  await send(
    res,
    blocked ? errorResult(409, "procedure_step_blocked") : result,
  );
});

sessionsRouter.post("/:id/outcome", async (req, res) => {
  const parsed = parseBody(postOutcomeRequestSchema, req.body);
  if (!parsed.ok) return send(res, parsed.result);

  const body = parsed.data;
  if (body.performedTestIds?.some((id) => !testById(id))) {
    return send(res, errorResult(422, "unknown_test"));
  }

  const result = await mutateSession(
    req.params.id,
    credential(req, res, req.params.id),
    (session) => ({
      ...session,
      previousOutcomes: session.outcome
        ? [...(session.previousOutcomes ?? []), session.outcome]
        : session.previousOutcomes,
      outcome: {
        resolved: body.resolved,
        performedTestIds: body.performedTestIds ?? [],
        notes: body.notes,
        recordedAt: new Date().toISOString(),
      },
    }),
  );
  await send(res, result);
});

sessionsRouter.get("/:id/knowledge", async (req, res) => {
  const result = await withSession(
    req.params.id,
    credential(req, res, req.params.id),
    async (session) => ({
      status: 200,
      body: {
        use: "context-only",
        edges: knowledgeForSession(session, evidenceCatalog),
      },
    }),
  );
  await send(res, result);
});

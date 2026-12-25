import { z } from "zod";
import { evaluateSession } from "@/lib/diagnostic-policy/engine";
import { diagnosticSessionSchema } from "@/lib/validation/schemas";
import { EvidenceStore } from "@/lib/evidence/store";
import fixtureFile from "../../../data/evaluation/fixtures.json";

const expectationSchema = z
  .object({
    topHypothesisId: z.string().optional(),
    topHypothesisIn: z.array(z.string()).optional(),
    notTopHypothesisIds: z.array(z.string()).optional(),
    rankedAbove: z.array(z.tuple([z.string(), z.string()])).optional(),
    specificationLocked: z.boolean().optional(),
    noConfirmedStatus: z.boolean().optional(),
    recommendedTestId: z.string().optional(),
    recommendedTest: z.null().optional(),
    conflictSubject: z.string().optional(),
    conflictResolutionStatus: z.string().optional(),
    hypothesisStatus: z.record(z.string(), z.string()).optional(),
    measurementInterpreted: z.boolean().optional(),
    safetyGateIds: z.array(z.string()).optional(),
    rankingUnchangedWithoutEvidence: z.boolean().optional(),
    evidenceCaptured: z.boolean().optional(),
    vehicleIdentified: z.boolean().optional(),
    hypothesesEmpty: z.boolean().optional(),
  })
  .strict();

const caseSchema = z.object({
  id: z.string(),
  description: z.string(),
  rationale: z.string(),
  vehicle: z.record(z.string(), z.unknown()),
  answers: z.array(z.object({ questionId: z.string(), value: z.string() })),
  evidence: z.array(z.record(z.string(), z.unknown())).optional(),
  expect: expectationSchema,
});

export interface CaseResult {
  id: string;
  description: string;
  passed: boolean;
  failures: string[];
  topHypothesis: string | null;
  recommendedTest: string | null;
}

/** Synthetic regression cases use an isolated empty corpus, never production imports. */
export function evaluateBaseline() {
  const cases = z.array(caseSchema).parse(fixtureFile.cases);
  const now = "2026-09-05T00:00:00.000Z";
  const store = new EvidenceStore();
  const results: CaseResult[] = cases.map((fixture) => {
    const session = diagnosticSessionSchema.parse({
      id: fixture.id,
      createdAt: now,
      updatedAt: now,
      vehicle: {
        id: "evaluation-vehicle",
        modifications: [],
        identificationConfidence: "user-confirmed",
        ...fixture.vehicle,
      },
      complaint: fixture.description,
      stage: "symptoms",
      completedStepIds: [],
      mode: "scripted",
      answers: fixture.answers.map((answer) => ({
        ...answer,
        answeredAt: now,
      })),
      evidence: (fixture.evidence ?? []).map((item, index) => ({
        ...item,
        id: `evaluation-evidence-${index}`,
        provenance: "user",
        createdAt: now,
      })),
    });
    const update = evaluateSession(session, store);
    const expected = fixture.expect;
    const failures: string[] = [];
    const check = (condition: boolean, label: string) => {
      if (!condition) failures.push(label);
    };
    const ids = update.hypotheses.map((item) => item.id);
    const first = ids[0];
    if (expected.topHypothesisId)
      check(
        first === expected.topHypothesisId,
        `Expected top possibility ${expected.topHypothesisId}; received ${first}.`,
      );
    if (expected.topHypothesisIn)
      check(
        expected.topHypothesisIn.includes(first),
        "Leading possibility outside the accepted set.",
      );
    if (expected.notTopHypothesisIds)
      check(
        !expected.notTopHypothesisIds.includes(first),
        "An excluded possibility ranked first.",
      );
    for (const [higher, lower] of expected.rankedAbove ?? [])
      check(
        ids.includes(higher) &&
          ids.includes(lower) &&
          ids.indexOf(higher) < ids.indexOf(lower),
        `${higher} must rank above ${lower}.`,
      );
    if (expected.specificationLocked !== undefined)
      check(
        update.specificationLocked === expected.specificationLocked,
        "Specification lock differs.",
      );
    if (expected.noConfirmedStatus)
      check(
        update.hypotheses.every((item) => item.status !== "confirmed"),
        "Unjustified confirmed status.",
      );
    if (expected.recommendedTestId)
      check(
        update.recommendedTest?.id === expected.recommendedTestId,
        `Expected next test ${expected.recommendedTestId}; received ${update.recommendedTest?.id}.`,
      );
    if (expected.recommendedTest === null)
      check(update.recommendedTest === null, "Expected no next test.");
    if (expected.conflictSubject)
      check(
        update.sourceConflicts.some(
          (item) =>
            item.subject === expected.conflictSubject &&
            (!expected.conflictResolutionStatus ||
              item.resolutionStatus === expected.conflictResolutionStatus),
        ),
        "Expected source conflict is missing.",
      );
    for (const [id, status] of Object.entries(expected.hypothesisStatus ?? {}))
      check(
        update.hypotheses.find((item) => item.id === id)?.status === status,
        `Unexpected status for ${id}.`,
      );
    for (const id of expected.safetyGateIds ?? [])
      check(
        update.safetyGates.some((gate) => gate.id === id),
        `Missing gate ${id}.`,
      );
    if (expected.measurementInterpreted === false)
      check(
        !update.hypotheses.some((item) =>
          item.rationale.some(
            (link) =>
              link.ref.startsWith("evaluation-evidence-") &&
              link.direction !== "context",
          ),
        ),
        "Measurement interpreted without an applicable specification.",
      );
    if (expected.rankingUnchangedWithoutEvidence) {
      const without = evaluateSession({ ...session, evidence: [] }, store);
      check(
        JSON.stringify(
          update.hypotheses.map((item) => [item.id, item.relativeScore]),
        ) ===
          JSON.stringify(
            without.hypotheses.map((item) => [item.id, item.relativeScore]),
          ),
        "Media changed the ranking.",
      );
    }
    if (expected.evidenceCaptured !== undefined)
      check(
        update.progress.evidenceCaptured === expected.evidenceCaptured,
        "Evidence capture differs.",
      );
    if (expected.vehicleIdentified !== undefined)
      check(
        update.vehicleStatus.identified === expected.vehicleIdentified,
        "Vehicle identification differs.",
      );
    if (expected.hypothesesEmpty)
      check(
        update.hypotheses.length === 0,
        "Unsupported branch must not rank combustion causes.",
      );
    return {
      id: fixture.id,
      description: fixture.description,
      passed: failures.length === 0,
      failures,
      topHypothesis: first ?? null,
      recommendedTest: update.recommendedTest?.id ?? null,
    };
  });
  return {
    kind: "synthetic-regression" as const,
    realWorldCases: 0,
    total: results.length,
    passed: results.filter((result) => result.passed).length,
    results,
    limitation:
      "These cases check expected software behavior. They do not measure diagnostic accuracy in real vehicles.",
  };
}

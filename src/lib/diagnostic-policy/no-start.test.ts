import { expect, it } from "vitest";
import { newSession } from "@/lib/store";
import { fuelGraph } from "@/lib/knowledge/fuel";
import { actionRequestSchema, diagnosticUpdateSchema } from "@/lib/validation/schemas";
import { guideFor, validInspection } from "./guides";
import { evaluateSession } from "./engine";

function fixture() {
  const s = newSession("case", "No start");
  Object.assign(s.vehicle, {
    manufacturer: "Toyota",
    modelName: "Land Cruiser",
    series: "80",
    engineCode: "1HD-T",
    frameFamily: "HDJ81",
  });
  s.answers = [
    ["complaint-category", "wont-start"],
    ["cranking-speed", "normal"],
    ["does-it-start", "never-starts"],
  ].map(([questionId, value]) => ({
    questionId,
    value,
    answeredAt: s.createdAt,
  }));
  return s;
}
function record(
  s: ReturnType<typeof fixture>,
  check: string,
  state: "clear" | "concern" | "uncertain" | "reopened",
  allowed = true,
) {
  const g = guideFor(s)!;
  const action = {
    id: crypto.randomUUID(),
    occurredAt: s.createdAt,
    recordedAt: s.createdAt,
    kind: "Inspection" as const,
    note: "report",
    target: g.steps.find((t) => t.check === check)!.target,
    inspection: { check, state, flow: g.id },
  };
  expect(validInspection(s, action)).toBe(allowed);
  if (allowed) (s.actions ??= []).push(action);
  return guideFor(s)!.visual!;
}
it("requires a normal crank with no eventual start, and resolves every item to a check and hardware", () => {
  const s = fixture();
  for (const different of [
    "starts-after-long-crank",
    "starts-with-aid",
    "starts-quickly",
  ]) {
    s.answers[2].value = different;
    expect(guideFor(s)?.visual).toBeUndefined();
  }
  s.answers[2].value = "never-starts";
  for (const different of ["unknown", "slow", "very-slow", "no-crank"]) {
    s.answers[1].value = different;
    expect(guideFor(s)?.visual).toBeUndefined();
  }
  s.answers[1].value = "normal";
  expect(guideFor(s)?.steps).toHaveLength(8);
  s.vehicle.acsdConfiguration = "absent";
  expect(guideFor(s)?.visual?.sites.coldAdvance).toBeUndefined();
  s.vehicle.acsdConfiguration = "present";
  const guide = diagnosticUpdateSchema.parse(evaluateSession(s)).guide!;
  expect(guide.steps).toHaveLength(9);
  guide.steps.forEach(({ target, check }, i) => {
    expect(
      fuelGraph.modes.some(
        (m) => m.parts.includes(target) && m.direct.some((k) => k === check),
      ),
      check,
    ).toBe(true);
    expect(guide.visual!.sites[check]).toMatchObject({
      item: i + 1,
      manual: "RM172E",
      pdfPage: i < 5 ? 17 : 18,
    });
  });
});
it("holds uncertain findings, branches only on delivery and never turns marks into scored evidence", () => {
  const s = fixture();
  const before = evaluateSession(s);
  record(s, "pipe", "clear", false);
  expect(record(s, "nozzleSupply", "uncertain").phase).toBe("hold");
  expect(record(s, "nozzleSupply", "concern").path).toEqual([
    "nozzleSupply",
    "shutoff",
    "prime",
  ]);
  record(s, "pipe", "clear", false);
  expect(record(s, "shutoff", "concern").phase).toBe("hold");
  expect(record(s, "shutoff", "clear").current).toBe("prime");
  expect(record(s, "prime", "clear").current).toBe("nozzleSupply");
  expect(record(s, "nozzleSupply", "clear").path).toEqual([
    "nozzleSupply",
    "pipe",
    "railTest",
    "plugTest",
    "timing",
    "nozzleStages",
  ]);
  expect(record(s, "pipe", "concern").message).toMatch(/Do not crank/);
  record(s, "railTest", "clear", false);
  expect(record(s, "pipe", "reopened").current).toBe("pipe");
  for (const k of ["pipe", "railTest", "plugTest", "timing"])
    record(s, k, "clear");
  expect(record(s, "nozzleStages", "clear").phase).toBe("review");
  expect(
    record(s, "nozzleSupply", "reopened").sites.pipe.state,
  ).toBeUndefined();
  expect(record(s, "nozzleSupply", "concern").current).toBe("shutoff");
  expect(s.actions?.some((a) => a.inspection?.check === "pipe")).toBe(true);
  const after = evaluateSession(s);
  expect(after.hypotheses).toEqual(before.hypotheses);
  expect(after.specificationLocked).toBe(true);
});

it("carries only a confirmed, current inspection into a comparison", () => {
  const s = fixture();
  const first = record(s, "nozzleSupply", "clear");
  expect(first.comparison).toBeUndefined();
  expect(record(s, "pipe", "concern").comparison).toBeUndefined();
  for (const key of ["pipe", "railTest", "plugTest"])
    record(s, key, "clear");
  expect(record(s, "timing", "concern").comparison).toEqual({
    family: "pump", findingId: s.actions!.at(-1)!.id,
  });
  record(s, "timing", "clear");
  expect(record(s, "nozzleStages", "uncertain").comparison?.findingId).toBeUndefined();
  const tag = { flow: guideFor(s)!.id, check: "nozzleStages", state: "concern", cylinders: [5, 2] };
  const request = { ...s.actions!.at(-1)!, id: crypto.randomUUID(), inspection: tag };
  const { recordedAt, ...raw } = request;
  for (const cylinders of [[], [2, 2], [0], [7], [1.5], ["2"]])
    expect(actionRequestSchema.safeParse({ ...raw, inspection: { ...tag, cylinders } }).success).toBe(false);
  const action = actionRequestSchema.parse(raw);
  expect(action.inspection?.cylinders).toEqual([2, 5]);
  expect(validInspection(s, action)).toBe(true);
  for (const changes of [{ check: "timing" }, { state: "clear" as const }, { flow: "visual", check: "condition" }])
    expect(validInspection(s, { ...action, inspection: { ...action.inspection!, ...changes } })).toBe(false);
  s.actions!.push({ ...action, recordedAt });
  const result = diagnosticUpdateSchema.parse(evaluateSession(s));
  expect(result.guide?.visual?.comparison).toEqual({ family: "holder", findingId: action.id });
  expect(result.specificationLocked).toBe(true);
  expect(record(s, "nozzleStages", "reopened").comparison?.findingId).toBeUndefined();
  record(s, "nozzleStages", "concern");
  expect(record(s, "nozzleSupply", "concern").comparison).toBeUndefined();
  expect(validInspection(s, action)).toBe(false);
  record(s, "shutoff", "clear");
  expect(record(s, "prime", "concern").comparison).toEqual({
    family: "filter", findingId: s.actions!.at(-1)!.id,
  });
});

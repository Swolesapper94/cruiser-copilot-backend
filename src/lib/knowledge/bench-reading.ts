import { z } from "zod";
import { pumpEvidence } from "./pump-evidence";
const units = {
  timer_piston_travel: "mm",
  cold_timer_piston_travel: "mm",
  pump_inner_pressure: "kPa",
  delivery_check: "cc",
  compensator_check: "cc",
  idle_delivery: "cc",
  overflow: "cc/min",
} as const;
const tests = Object.keys(units) as [
  keyof typeof units,
  ...(keyof typeof units)[],
];
const line = z.string().trim().min(1).max(100);
export const benchReading = z
  .strictObject({
    test: z.enum(tests),
    unit: z.enum(["mm", "kPa", "cc", "cc/min"]),
    value: z.number().nonnegative().max(1e7),
    rpm: z.number().int().positive().max(20000),
    outlet: z.number().int().min(1).max(6).optional(),
    strokes: z.number().int().positive().max(100000).optional(),
    plan: line,
    conditions: line,
  })
  .refine(
    (b) =>
      units[b.test] === b.unit &&
      (b.unit === "cc" ? !!b.strokes && !!b.outlet : !b.strokes && !b.outlet),
  );
export function validBench(e: {
  kind: string;
  targets: string[];
  date?: string;
  part?: string;
  reading?: z.infer<typeof benchReading>;
}) {
  return e.kind === "bench"
    ? !!e.reading &&
        !!e.part &&
        !!e.date &&
        e.targets.length === 1 &&
        e.targets[0] === pumpEvidence.tests[e.reading.test].part
    : !e.reading;
}

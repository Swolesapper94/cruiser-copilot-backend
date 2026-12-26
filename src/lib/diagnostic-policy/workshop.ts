import type { DiagnosticSession, Hypothesis, Vehicle } from "@/types";
import { PROCEDURES } from "@/lib/procedures";
import { supportsTruckMap } from "./guides";

// These are inspection locations. The ranking and observations remain
// independent, even if two possibilities point at the same assembly.
const locations: Record<string, Hypothesis["location"]> = {
  "air-ingress": { target: "filter.primer", check: "prime" },
  "fuel-restriction": { target: "filter.media", check: "element" },
  "injection-timing": { target: "pump.shaft", check: "timing" },
  "injector-fault": { target: "injectors.holder", check: "nozzleStages" },
  "acsd-fault": { target: "pump.timer", check: "coldAdvance" },
  "low-compression": { target: "engine.head", check: "compression" },
  "glow-plug-fault": { target: "glow.rail", check: "railTest" },
};
export function hypothesisLocation(v: Vehicle, id: string) {
  if (
    !supportsTruckMap(v) ||
    (id === "acsd-fault" && v.acsdConfiguration !== "present")
  )
    return;
  return locations[id];
}

export function repairProgress(
  session: DiagnosticSession,
  missing: string[],
  locked: boolean,
  hold?: string,
) {
  const { vehicle, completedStepIds: done } = session;
  return PROCEDURES.filter(
    (p) =>
      p.appliesTo.series.includes(vehicle.series) &&
      p.appliesTo.engineCodes.includes(vehicle.engineCode),
  ).map((p) => {
    // Never resume past a prerequisite, even for a historic case which
    // contains completed steps from before the vehicle details changed.
    const current = p.steps.find(
      (step) =>
        !done.includes(step.id) ||
        (step.specificationSubject && locked) ||
        (step.id === "step-1-prepare" && missing.length > 0),
    );
    const blocked =
      hold ||
      (current?.id === "step-1-prepare" && missing.length
        ? "Complete the vehicle details in Evidence before confirming preparation."
        : current?.specificationSubject && locked
          ? "Specification locked. A verified, vehicle-matched specification is required to continue."
          : undefined);
    return {
      id: p.id,
      title: p.title,
      current: current?.id,
      blocked,
      completed: p.steps.filter((s) => done.includes(s.id)).length,
      total: p.steps.length,
    };
  });
}

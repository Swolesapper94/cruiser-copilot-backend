import { noStartGuide } from "./no-start";
import type { DiagnosticSession, DiagnosticUpdate, Vehicle } from "@/types";

type Guide = NonNullable<DiagnosticUpdate["guide"]>;
type Step = Guide["steps"][number];
type Recipe = {
  applies: (v: Vehicle) => boolean;
  build: (
    answers: Record<string, string>,
    session: DiagnosticSession,
  ) => Guide | undefined;
};

// A recipe names graph nodes and check IDs. A workshop observation never
// establishes a specification, a repair authorization or a scored answer.
const power: Step[] = [
  {
    target: "battery.case",
    check: "bankId",
    label: "Battery layout",
    prompt:
      "Can you identify the battery bank and starter voltage from the labels? A second battery can be an accessory supply.",
  },
  {
    target: "battery.posts",
    check: "restraint",
    label: "Battery condition",
    prompt:
      "With power off, look for damage or residue at the battery and posts. Stop for damage, heat or leakage.",
  },
  {
    target: "earth.strap",
    check: "returnPath",
    label: "Cables and grounds",
    prompt:
      "Have an electrician compare feed and return losses under load. A clean-looking terminal can still have high resistance.",
  },
];
const command: Step = {
  target: "startControl.key",
  check: "keyPath",
  label: "Start signal",
  prompt:
    "Record whether the starter responds to the key. Have the workshop check the request and interlocks before condemning the motor.",
};
const motor: Step = {
  target: "starter.switch",
  check: "pullIn",
  label: "Starter engagement",
  prompt:
    "Was the solenoid and pinion response confirmed on a guarded bench? A click alone cannot prove motor current.",
};
const diesel: Step[] = [
  {
    target: "filter.primer",
    check: "prime",
    label: "Fuel supply",
    prompt:
      "Confirm fuel is present. Record recent filter work, loss of prime or leakage. Stop for any leak and leave isolation tests to a diesel shop.",
  },
  {
    target: "pump.solenoid",
    check: "stopFeed",
    label: "Fuel shutoff",
    prompt:
      "Does the workshop report show the correct feed during cranking? Verify the installed solenoid voltage before interpreting a reading.",
  },
  {
    target: "glow.rail",
    check: "railTest",
    label: "Cold preheat",
    prompt:
      "If starting is worse cold, compare the workshop rail report with the indicator. A lamp alone cannot prove the plugs received power.",
  },
  {
    target: "engine.head",
    check: "compression",
    label: "Compression",
    prompt:
      "If supply and preheat are accounted for, request a cylinder comparison from a diesel specialist. Check cranking speed and timing safety first.",
  },
];
export const supportsTruckMap = (v: Vehicle) =>
  v.series === "80" &&
  v.engineCode === "1HD-T" &&
  (!v.manufacturer || /^toyota$/i.test(v.manufacturer)) &&
  (!v.modelName || /^land\s*cruiser$/i.test(v.modelName));

const recipes: Recipe[] = [
  {
    applies: supportsTruckMap,
    build(a, session) {
      if (!["wont-start", "hard-start"].includes(a["complaint-category"]))
        return;
      const speed = a["cranking-speed"];
      if (!speed)
        return {
          id: "lc80.1hdt.start",
          title: "First separate cranking from firing",
          steps: [],
        };
      if (speed === "normal" && a["does-it-start"] === "never-starts")
        return noStartGuide(session);
      if (speed === "normal")
        return {
          id: "lc80.1hdt.firing",
          title: "Cranks normally · diesel starting",
          steps: diesel,
        };
      if (speed === "unknown")
        return {
          id: "lc80.1hdt.uncertain",
          title: "Confirm cranking before fuel tests",
          steps: power,
        };
      const silent = speed === "no-crank";
      return {
        id: silent ? "lc80.1hdt.silent" : "lc80.1hdt.slow",
        title: silent
          ? "No crank · starting circuit"
          : "Slow crank · supply and load",
        steps: [...power, ...(silent ? [command, motor] : [motor, command])],
      };
    },
  },
];
export function guideFor(session: DiagnosticSession) {
  const recipe = recipes.find((r) => r.applies(session.vehicle));
  return recipe?.build(
    Object.fromEntries(session.answers.map((a) => [a.questionId, a.value])),
    session,
  );
}
export function validInspection(
  session: DiagnosticSession,
  action:
    | NonNullable<DiagnosticSession["actions"]>[number]
    | Omit<NonNullable<DiagnosticSession["actions"]>[number], "recordedAt">,
) {
  const tag = action.inspection;
  if (!tag) return true;
  if (tag.cylinders && (tag.state !== "concern" || tag.check !== "nozzleStages"))
    return false;
  if (tag.flow === "visual")
    return (
      action.kind === "Inspection" &&
      !!action.target &&
      tag.check === "condition" &&
      recipes.some((r) => r.applies(session.vehicle))
    );
  const guide = guideFor(session);
  return (
    !!guide &&
    guide.id === tag.flow &&
    (!tag.cylinders ||
      (guide.visual?.current === tag.check && guide.visual.comparison?.family === "holder")) &&
    (!guide.visual ||
      (guide.visual.path.includes(tag.check) &&
        (guide.visual.current === tag.check ||
          !!guide.visual.sites[tag.check]?.state))) &&
    action.kind === "Inspection" &&
    guide.steps.some((s) => s.target === action.target && s.check === tag.check)
  );
}

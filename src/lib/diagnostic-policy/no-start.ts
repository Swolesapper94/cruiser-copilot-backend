import type { DiagnosticSession, DiagnosticUpdate } from "@/types";
import type { Topic } from "@/lib/knowledge/topics";
import type { fuelGraph } from "@/lib/knowledge/fuel";
import { page } from "@/lib/knowledge/vehicle";

type Guide = NonNullable<DiagnosticUpdate["guide"]>;
type Visual = NonNullable<Guide["visual"]>;
const id = "lc80.1hdt.no-start";

// RM172E EM-6/7. A target is an ontology location, not proof of a fault
// or of optional hardware. Companions give the whole-truck rendering context.
function site(
  item: number,
  topic: Topic,
  check: keyof typeof fuelGraph.checks,
  target: string,
  label: string,
  prompt: string,
  related: string[],
  answers: [string, string] = ["Looks OK", "Issue found"],
) {
  return {
    step: { target, check, label, prompt },
    data: {
      topic,
      item,
      ...page(item <= 5 ? "EM-6" : "EM-7"),
      related,
      answers,
    },
  };
}
const points = [
  site(
    1,
    "nozzle-supply",
    "nozzleSupply",
    "injectors.holder",
    "Fuel delivery",
    "Did a diesel specialist confirm fuel reaches the injector inlet? Fuel in the tank or at the filter cannot answer this.",
    ["pipes.unions", "pump.delivery"],
    ["Fuel present", "No delivery"],
  ),
  site(
    2,
    "fuel-shutoff",
    "shutoff",
    "pump.solenoid",
    "Fuel shutoff",
    "Did an electrician verify the fuel cut command, supply and valve response? A click alone cannot establish fuel flow.",
    ["harness.stop"],
  ),
  site(
    3,
    "pump-supply",
    "prime",
    "filter.primer",
    "Pump supply",
    "Did the workshop confirm a clear, air-free supply from the tank through the filter to the pump inlet?",
    ["tank.pickup", "lines.main", "lines.clean", "pump.feed"],
  ),
  site(
    4,
    "pipe-leak",
    "pipe",
    "pipes.unions",
    "Injection pipes",
    "Has a specialist ruled out leakage, cracks and loose unions on all six high-pressure lines?",
    ["pump.delivery", "injectors.holder"],
    ["No leaks", "Leak suspected"],
  ),
  site(
    5,
    "preheat",
    "railTest",
    "glow.rail",
    "Preheat supply",
    "Has the workshop verified power at the glow rail for the fitted preheat system? The dash lamp alone cannot establish this.",
    ["preheat.connector"],
  ),
  site(
    6,
    "glow-continuity",
    "plugTest",
    "glow.element",
    "Glow plugs",
    "Did all six plugs pass an individual continuity check using the correct isolated test for this installation?",
    ["glow.bodies"],
  ),
  site(
    7,
    "timing",
    "timing",
    "pump.shaft",
    "Injection timing",
    "Was installed injection timing verified against the correct 1HD-T procedure and pump configuration?",
    ["timing.pumpGear"],
  ),
  site(
    8,
    "cold-advance",
    "coldAdvance",
    "pump.timer",
    "Cold advance",
    "With ACSD confirmed, did advance and fast idle pass a matched bench test? The model shows the associated timer.",
    ["pump.governor"],
  ),
  site(
    9,
    "nozzles",
    "nozzleStages",
    "injectors.needle",
    "Nozzle pressure",
    "Did a diesel specialist verify both opening stages for the fitted nozzle on a guarded test bench?",
    ["injectors.nozzle"],
  ),
];

export function noStartGuide(session: DiagnosticSession): Guide {
  const fitted = session.vehicle.acsdConfiguration === "present";
  const entries = points.filter(
    (p) => p.data.topic !== "cold-advance" || fitted,
  );
  const steps = entries.map((p) => p.step);
  const sites: Visual["sites"] = Object.fromEntries(
    entries.map((p) => [p.step.check, { ...p.data }]),
  );
  const first = steps[0].check;
  const findings = new Map<string, string>();
  // Replay in server append order. Revisiting the delivery fork starts a fresh
  // branch. Older observations stay in history, never silently clearing tests.
  const targets = new Map<string, string>(
    steps.map((s) => [s.check, s.target]),
  );
  for (const a of session.actions ?? []) {
    const tag = a.inspection;
    if (tag?.flow !== id || !a.target || targets.get(tag.check) !== a.target)
      continue;
    if (tag.check === first) {
      findings.clear();
      for (const s of Object.values(sites)) delete s.state;
    }
    if (tag.state === "concern") findings.set(tag.check, a.id);
    else findings.delete(tag.check);
    sites[tag.check].state = tag.state === "reopened" ? undefined : tag.state;
  }
  const delivery = sites[first].state;
  const path = steps
    .filter(({ check }) => {
      const n = sites[check].item;
      return (
        n === 1 ||
        (delivery === "concern"
          ? n === 2 || n === 3
          : delivery === "clear" && n >= 4)
      );
    })
    .map((s) => s.check);
  const pending = path.find(
    (k) =>
      sites[k].state !== "clear" && !(k === first && delivery === "concern"),
  );
  let current = pending ?? path[path.length - 1];
  let phase: Visual["phase"] = "check";
  let message =
    "Start with a workshop delivery report. This result selects the next checks.";
  if (!pending) {
    phase = "review";
    if (delivery === "concern") {
      current = first;
      message =
        "Supply checks recorded. Ask a specialist to reassess delivery before following the other branch.";
    } else
      message =
        "Review the workshop findings. Passing these checks does not establish a cause or authorize a repair.";
  } else if (sites[pending].state === "uncertain") {
    phase = "hold";
    message =
      "Result unknown. Keep this check open until the workshop can confirm it.";
  } else if (sites[pending].state === "concern") {
    phase = "hold";
    message =
      pending === "pipe"
        ? "Stop. Do not crank or drive with a suspected leak. Arrange professional recovery."
        : "Pause here. Verify the finding with a specialist before moving on.";
  } else if (delivery === "concern") {
    message =
      "No delivery reported. Trace shutoff and pump supply, then reassess delivery.";
  } else if (delivery === "clear") {
    message =
      pending === "pipe"
        ? "Delivery confirmed. Check the pipes for leaks before moving on to preheat."
        : "Delivery confirmed. Next, review " +
          steps.find((t) => t.check === pending)!.label.toLowerCase() +
          " with the workshop.";
  }
  // Only the active check can offer a handoff. A check can accept a
  // position before recording, but only a held finding can seed a draft.
  const family = pending === "nozzleStages" ? "holder"
    : pending === "prime" ? "filter"
    : pending === "timing" || pending === "coldAdvance" ? "pump"
    : undefined;
  const comparison: Visual["comparison"] = family
    ? { family, findingId: findings.get(current) }
    : undefined;
  return {
    id,
    title: "Cranks normally but won’t start",
    steps,
    visual: { path, sites, current, phase, message, comparison },
  };
}

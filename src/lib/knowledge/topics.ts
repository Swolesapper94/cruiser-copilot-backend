import { DIAGNOSTIC_TESTS } from "@/lib/diagnostic-policy/tests-catalog";
// Local vocabulary only. The links to app hypotheses and tests are engineering
// mappings, not factory instructions or evidence that a particular fault exists.
type Node = { system: string; component: string; hypothesis?: string };
export const topics = {
  "speed-signal": { system: "instrumentation", component: "tachometer pickup" },
  metering: { system: "fuel", component: "fuel metering" },
  "battery-cables": { system: "starting", component: "battery cables" },
  "battery-charge": { system: "starting", component: "battery" },
  starter: { system: "starting", component: "starter motor" },
  "oil-viscosity": { system: "lubrication", component: "engine oil" },
  "nozzle-supply": { system: "fuel", component: "injector feed" },
  "fuel-shutoff": { system: "fuel", component: "shutoff solenoid" },
  "pump-supply": { system: "fuel", component: "pump inlet" },
  "pipe-leak": { system: "fuel", component: "injection pipes" },
  preheat: { system: "preheat", component: "preheat circuit" },
  "glow-continuity": {
    system: "preheat",
    component: "glow plugs",
    hypothesis: "glow-plug-fault",
  },
  "glow-resistance": {
    system: "preheat",
    component: "glow plugs",
    hypothesis: "glow-plug-fault",
  },
  timing: {
    system: "fuel",
    component: "injection pump",
    hypothesis: "injection-timing",
  },
  "cold-advance": {
    system: "fuel",
    component: "ACSD",
    hypothesis: "acsd-fault",
  },
  nozzles: {
    system: "fuel",
    component: "injector nozzles",
    hypothesis: "injector-fault",
  },
  filter: {
    system: "fuel",
    component: "fuel filter",
    hypothesis: "fuel-restriction",
  },
} satisfies Record<string, Node>;
export type Topic = keyof typeof topics;
export function topicDetail(topic: Topic) {
  const node: Node = topics[topic];
  const testIds = DIAGNOSTIC_TESTS.filter(
    (t) => node.hypothesis && t.targetsHypothesisIds.includes(node.hypothesis),
  ).map((t) => t.id);
  return { topic, ...node, testIds };
}

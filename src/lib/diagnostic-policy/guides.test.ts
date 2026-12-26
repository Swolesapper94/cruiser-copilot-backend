import { it, expect } from "vitest";
import { newSession } from "@/lib/store";
import { fuelGraph } from "@/lib/knowledge/fuel";
import { isComponentTarget } from "@/lib/knowledge/vehicle";
import { guideFor } from "./guides";

it("resolves all starting checks to hardware and cited procedures for the correct vehicle", () => {
  const s = newSession("test", "Car will not start");
  s.vehicle = {
    ...s.vehicle,
    series: "80",
    engineCode: "1HD-T",
    manufacturer: "Toyota",
    modelName: "Land Cruiser",
  };
  for (const [speed, count] of [
    ["unknown", 3],
    ["slow", 5],
    ["very-slow", 5],
    ["no-crank", 5],
    ["normal", 4],
  ] as const) {
    s.answers = [
      {
        questionId: "complaint-category",
        value: "hard-start",
        answeredAt: s.createdAt,
      },
      { questionId: "cranking-speed", value: speed, answeredAt: s.createdAt },
    ];
    const guide = guideFor(s)!;
    expect(guide.steps).toHaveLength(count);
    expect(new Set(guide.steps.map((t) => t.check)).size).toBe(count);
    for (const step of guide.steps) {
      expect(isComponentTarget(step.target)).toBe(true);
      const check =
        fuelGraph.checks[step.check as keyof typeof fuelGraph.checks];
      expect(check.sources.length).toBeGreaterThan(0);
      expect(check.tool).toBeTruthy();
    }
  }
  for (const variant of [
    { engineCode: "1HZ" },
    { series: "70" },
    { manufacturer: "Other" },
    { modelName: "Other" },
  ] as const) {
    expect(
      guideFor({ ...s, vehicle: { ...s.vehicle, ...variant } }),
    ).toBeUndefined();
  }
  s.answers[0].value = "smoke";
  expect(guideFor(s)).toBeUndefined();
});

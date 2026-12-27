import { it, expect } from "vitest";
import { pumpEvidence as g } from "./pump-evidence";
import { vehicleGraph } from "./vehicle";
import { fuelGraph } from "./fuel";
import { benchReading, validBench } from "./bench-reading";
it("resolves pump evidence to real hardware and tests without publishing owner data", () => {
  for (const row of Object.values(g.tests)) {
    expect(vehicleGraph.links[row.part]).toBeDefined();
    if ("check" in row) expect(fuelGraph.checks[row.check]).toBeDefined();
  }
  expect(Object.keys(g.layers)).toHaveLength(4);
  expect(JSON.stringify(g)).not.toMatch(
    /096000-|22100-|drive.google|observations|pump_rpm/,
  );
});
it("requires the report basis and exact component without changing fitment", () => {
  const b = {
    test: "delivery_check",
    unit: "cc",
    value: 1,
    rpm: 100,
    plan: "test A",
    conditions: "test setup",
    outlet: 3,
    strokes: 100,
  };
  const e = {
    kind: "bench",
    reading: benchReading.parse(b),
    targets: ["pump.plunger"],
    part: "fixture",
    date: "2020-02-01",
  };
  expect(validBench(e)).toBe(true);
  for (const change of [
    { targets: ["pump"] },
    { kind: "fitted" },
    { part: "" },
    { date: "" },
    { reading: undefined },
  ])
    expect(validBench({ ...e, ...change })).toBe(false);
  for (const change of [
    { outlet: 7 },
    { strokes: undefined },
    { unit: "mm" },
    { value: -1 },
    { rpm: 0 },
  ])
    expect(benchReading.safeParse({ ...b, ...change }).success).toBe(false);
});

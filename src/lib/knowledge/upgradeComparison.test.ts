import { describe, expect, it } from "vitest";
import { customerDraft, estimateVisit } from "./estimate";
import {
  exampleBench,
  exampleDay,
  exampleWork,
  estimateExample,
} from "./estimateExample";
import { compareBench, previewUpgrade, type Bench } from "./upgradeComparison";

describe("paired measurements", () => {
  const { basis, before, after } = exampleBench();
  const pairs = (test: Bench) =>
    compareBench("top", exampleDay, basis, before, test).map((m) => m.pair);
  it("compares a single matched run without filling in another route or truck", () => {
    expect(pairs(after).map((p) => p?.change)).toEqual([6, 14, 4]);
    for (const rows of [
      compareBench("unknown", exampleDay, basis, before, after),
      compareBench("front", exampleDay, basis, before, after),
      compareBench("top", exampleDay),
      compareBench("top", exampleDay, basis, undefined, after),
      compareBench("top", "2026-01-15", basis, before, after),
    ])
      expect(rows.every((m) => !m.pair && m.reason)).toBe(true);
  });
  it("distinguishes a decrease, measured zero and a missing channel", () => {
    const test = structuredClone(after);
    test.readings.power!.value = 0;
    test.readings.torque!.value = 285;
    delete test.readings.flow;
    expect(pairs(test).map((p) => p?.change)).toEqual([-120, 0, undefined]);
    expect(pairs(test)[0]?.after).toBe(0);
  });
  it("rejects incompatible units, points and invalid measurements independently", () => {
    const test = structuredClone(after);
    test.readings.power!.unit = "kW";
    test.readings.flow!.point = "Exhaust";
    expect(pairs(test).map((p) => p?.change)).toEqual([
      undefined,
      14,
      undefined,
    ]);
    test.readings.torque!.value = NaN;
    expect(pairs(test)).toEqual([null, null, null]);
  });
  it.each([
    { rpm: 3200 },
    { load: "other" },
    { conditions: "winter" },
    { method: "roller" },
    { configuration: "unrelated" },
    { source: "" },
    { source: "different run" },
    { kitRevision: "T2" },
    { kind: "observed" as const },
    { date: "2026-01-13" },
    { date: "2026-02-31" },
    { through: "2026-01-13" },
  ])("rejects a mismatched or expired run %j", (change) => {
    expect(pairs({ ...after, ...change })).toEqual([null, null, null]);
  });
});

describe("scoped upgrade proposal", () => {
  it.each(["top", "front", "unknown"] as const)(
    "keeps %s on hold without pricing the proposal from B",
    (route) => {
      const live = estimateExample(exampleWork, "visit", true);
      const snapshot = structuredClone(live);
      const proposed = estimateExample(
        { ...exampleWork, intercooler: true, chargeRoute: route },
        "visit",
        true,
      );
      const result = previewUpgrade(live, proposed, exampleDay);
      expect(result.installed).toBeNull();
      expect(result.delta).toBeNull();
      expect(result.holds.map((h) => h.needs)).toEqual(
        expect.arrayContaining(["physical", "documentation", "mechanic"]),
      );
      expect(result.targets.includes("bonnet.panel")).toBe(route !== "front");
      expect(result.targets.includes("cooler.condenser")).toBe(route !== "top");
      expect(result.targets).toContain("turbo.intake");
      expect(live).toEqual(snapshot);
      expect(estimateVisit(live, exampleDay).summary.total).toBe(24600);
      const { summary } = estimateVisit(proposed, exampleDay);
      expect(summary.total).toBeNull();
      expect(
        summary.serviceReady || summary.calibrationReady || summary.orderable,
      ).toBe(false);
      expect(
        JSON.stringify(customerDraft(summary, "B", 1, exampleDay)),
      ).not.toMatch(/bench|Demo T1|hp|N·m|g\/s/i);
    },
  );
  it("starts with an empty plan without pinning or inventing a zero-price visit", () => {
    const live = estimateExample({});
    const preview = previewUpgrade(
      live,
      estimateExample({ intercooler: true, chargeRoute: "front" }),
      exampleDay,
    );
    expect(preview.delta).toBeNull();
    expect(preview.installed).toBeNull();
    expect(preview.holds.length).toBeGreaterThan(0);
  });
  it("never accepts another visit or treats a filter price as an upgrade", () => {
    const live = estimateExample();
    expect(() => previewUpgrade(live, live, exampleDay)).toThrow();
    expect(() =>
      previewUpgrade(
        live,
        estimateExample({ intercooler: true }, "other"),
        exampleDay,
      ),
    ).toThrow();
  });
});

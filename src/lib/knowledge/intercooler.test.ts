import { expect, it, describe } from "vitest";
import { customerDraft, estimateVisit } from "./estimate";
import {
  exampleDay as day,
  exampleWork,
  exampleKit,
  estimateExample,
} from "./estimateExample";
import { clearance, studySchema, topSku, frontSku } from "./intercooler";
import { previewUpgrade, kitBench, compareBench } from "./upgradeComparison";
import { packetSchema } from "./sourcing";

const base = estimateExample(exampleWork, "visit", true);
const build = (mode: "separate" | "shared" | "unknown" = "shared") =>
  estimateExample(
    {
      ...exampleWork,
      intercooler: true,
      chargeRoute: "top",
      chargeKit: exampleKit(mode),
    },
    "visit",
    true,
  );
describe("one documented intake modification", () => {
  it.each([
    ["separate", 285, 57000, 153600, 129000],
    ["shared", 265, 53000, 149600, 125000],
    ["unknown", null, null, null, undefined],
  ] as const)(
    "resolves %s access",
    (mode, minutes, charge, total, increment) => {
      const v = build(mode);
      const p = previewUpgrade(base, v, day);
      expect(p.subtotal).toMatchObject({
        minutes,
        charge,
        total,
        parts: 96600,
        serviceReady: false,
      });
      expect(p.delta?.total).toBe(increment);
      expect(
        p.subtotal?.lines
          .filter((l) => l.jobs.includes("proposal"))
          .map((l) => l.amount)
          .sort(),
      ).toEqual([1500, 1500, 90000]);
      expect(estimateVisit(base, day).summary.total).toBe(24600);
      expect(
        JSON.stringify(customerDraft(p.subtotal!, "B", 2, day)),
      ).not.toMatch(
        /EXERCISE-TM|Fictional 4D|EX-1|Training rig|exercise-|Training exercise|bench|hp|N·m/i,
      );
    },
  );
  it("blocks catalog-only and wrong-route kits, including on an empty visit", () => {
    for (const sku of [topSku, frontSku] as const) {
      const live = estimateExample({}, "visit", true);
      const p = previewUpgrade(
        live,
        {
          ...live,
          work: {
            intercooler: true,
            chargeRoute: sku === topSku ? "top" : "front",
            chargeKit: { sku, revision: null },
          },
        },
        day,
      );
      expect(p.installed).toBeNull();
      expect(p.delta).toBeNull();
      expect(p.holds.length).toBeGreaterThan(0);
    }
  });
  it("refuses wrong engine, duplicate or missing components, superseded evidence and expired studies", () => {
    const s = exampleKit("shared").study!;
    for (const changed of [
      { engine: "1HZ" },
      { items: s.items.slice(1) },
      { items: s.items.map(() => s.items[0]) },
      { revision: "" },
    ])
      expect(studySchema.safeParse({ ...s, ...changed }).success).toBe(false);
    expect(
      packetSchema.safeParse({
        ...base.packet,
        chargeStudy: { ...s, engine: "1HZ" },
      }).success,
    ).toBe(false);
    for (const mutate of [
      (v: ReturnType<typeof build>) => {
        v.work.chargeKit!.revision = "new";
      },
      (v) => {
        v.work.chargeRoute = "front";
      },
      (v) => {
        v.packet.chargeStudy = undefined;
      },
      (v) => {
        v.packet.chargeStudy = { ...s, inspection: "another" };
      },
      (v) => {
        v.packet.kits[0].contents[0].quantity++;
      },
      (v) => {
        v.selection.kits = {};
      },
      (v) => {
        v.packet.offers.at(-1)!.currency = "EUR";
      },
      (v) => {
        Object.assign(v.packet.offers.at(-1)!, {
          observed: "2026-01-12",
          validThrough: "2026-01-13",
        });
      },
      (v) => {
        v.work.chargeKit!.study!.intake = "changed";
      },
      (v) => {
        v.work.chargeKit!.study!.cooling = "unknown";
      },
      (v) => {
        v.synthetic = false;
      },
      (v) => {
        v.book.reviews.find((r) => r.group === "intake")!.openMinutes = 26;
      },
    ] as Array<(v: ReturnType<typeof build>) => void>) {
      const v = build();
      mutate(v);
      expect(estimateVisit(v, day).summary.total, String(mutate)).toBeNull();
    }
    const v = build();
    v.work.chargeKit!.study!.intake = "changed";
    v.packet.chargeStudy!.intake = "changed";
    const result = estimateVisit(v, day);
    expect(result.graph.plan.holds["intake-overlap"]).toBeTruthy();
    expect(
      result.draft.sites.some(
        (s) =>
          s.slot.target.includes("intake") &&
          !s.slot.owners.includes("proposal") &&
          s.kind === "unresolved",
      ),
    ).toBe(true);
    expect(previewUpgrade(base, build(), "2026-02-01").installed).toBeNull();
  });
  it("allows an observed pair only in the matching private review", () => {
    const v = build();
    v.synthetic = false;
    const run = {
      configuration: "test only",
      kind: "observed",
      date: day,
      through: day,
      method: "rig",
      source: "single",
      rpm: 2300,
      load: "fixed",
      conditions: "lab",
      readings: { power: { value: 2, unit: "hp", point: "hub" } },
    };
    const study = studySchema.parse({
      ...v.packet.chargeStudy,
      sku: topSku,
      configuration: run.configuration,
      measurements: {
        before: { ...run, route: "baseline", kitRevision: "" },
        after: { ...run, route: "top", kitRevision: "r2" },
      },
      revision: "r2",
    });
    v.work.chargeKit = { sku: topSku, revision: "r2", study };
    v.packet.chargeStudy = study;
    const p = kitBench(v, day)!;
    expect(
      compareBench("top", day, p.basis, p.before, p.after)[0].pair?.change,
    ).toBe(0);
    v.work.chargeKit.revision = "r3";
    expect(kitBench(v, day)).toBeUndefined();
    expect(kitBench(build(), day)).toBeUndefined();
  });
  it("compares measured envelopes only against a compatible measured datum and limit", () => {
    const gap = (mm: number) => ({
      mm,
      datum: "test fixture",
      source: "test drawing",
    });
    expect(clearance(gap(84), gap(76), gap(12))).toEqual({
      state: "interference",
      mm: -4,
    });
    expect(
      clearance(gap(84), gap(76), { ...gap(12), datum: "other" }).mm,
    ).toBeNull();
    expect(clearance(gap(84), gap(76)).mm).toBeNull();
    const v = build();
    const withCollision = {
      ...v.work.chargeKit!.study!,
      gaps: [
        {
          item: "core" as const,
          space: gap(84),
          envelope: gap(76),
          reserve: gap(12),
        },
      ],
    };
    v.work.chargeKit!.study = withCollision;
    v.packet.chargeStudy = withCollision;
    const result = estimateVisit(v, day);
    expect(result.graph.plan.holds["charge-collision"]).toBeTruthy();
    expect(result.summary.total).toBeNull();
  });
});

it("prices a standalone kit only after an independent pipe decision", () => {
  const make = (intakePipe: "original" | "changed" | "unknown") =>
    estimateExample(
      {
        intakePipe,
        intercooler: true,
        chargeRoute: "top",
        chargeKit: exampleKit("separate"),
      },
      "empty",
      true,
    );
  const empty = estimateExample({}, "empty", true);
  const v = make("original");
  const preview = previewUpgrade(empty, v, day);
  expect(preview.installed).toMatchObject({
    parts: 93000,
    minutes: 180,
    charge: 36000,
    total: 129000,
    serviceReady: false,
  });
  expect(preview.delta).toBeNull();
  for (const intake of ["unknown", "changed", "original"] as const) {
    const other = make(intake);
    if (intake === "original") {
      other.work.chargeKit!.study!.intake = "changed";
      other.packet.chargeStudy!.intake = "changed";
    }
    const { graph, draft, summary } = estimateVisit(other, day);
    expect(graph.groups).not.toContain("intake");
    expect(graph.plan.holds["intake-overlap"]).toBeUndefined();
    expect(draft.reasons).toContain(graph.plan.holds["intake-layout"].reason);
    expect(graph.plan.selected).toEqual([]);
    expect(graph.plan.slots.every((s) => s.owners.includes("proposal"))).toBe(
      true,
    );
    expect(summary.charge).toBeNull();
    expect(summary.total).toBeNull();
    expect(kitBench(other, day)).toBeUndefined();
  }
});

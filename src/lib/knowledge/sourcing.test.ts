import { expect, it } from "vitest";
import { planService } from "./servicePlan";
import {
  sourceVisit,
  packetSchema,
  minor,
  sealExercise,
  emptyPacket,
  type Packet,
  type Selection,
  type Offer,
} from "./sourcing";

const when = "2026-01-14";
const sealPick = {
  date: when,
  kits: { kit: 1 },
  offers: { seal: "seal", kit: "kit" },
};
const filter = planService({ filter: true, head: "standard", transfer: "no" });
const part = (id: string) => ({
  id,
  brand: "Fictional",
  number: "EX-" + id,
  revision: "demo",
  source: "Synthetic reference",
});
function fixture(): Packet {
  const { packet } = sealExercise();
  packet.parts.push(
    part("element"),
    part("next"),
    part("alternate"),
    part("holder"),
  );
  const fit = packet.applications[0];
  packet.applications.push(
    {
      ...fit,
      target: "filter.can",
      places: ["filter head"],
      part: "element",
      equipment: "standard",
    },
    {
      ...fit,
      target: "injectors.holder",
      places: ["C2", "C5"],
      part: "holder",
    },
  );
  packet.offers.push({
    ...packet.offers[0],
    part: "element",
    id: "element",
    sku: "Example-E",
    unitMinor: 1200,
    pack: 1,
    stock: "available",
    available: 3,
    leadDays: 0,
  });
  return packet;
}
function calc(
  data = fixture(),
  selection: Selection = { date: when, offers: { element: "element" } },
) {
  return sourceVisit(filter, data, selection);
}
function link(
  from: string,
  to: string,
  kind: "alternative" | "supersedes" = "supersedes",
) {
  return {
    from,
    to,
    kind,
    authority: "manufacturer" as const,
    source: "Synthetic revision notice",
  };
}
it("retains owners, sites and source locators and never converts exposure to purchase", () => {
  for (const holders of [[2], [5, 2, 5], [6, 5, 4, 3, 2, 1, 2]]) {
    const plan = planService({ holders, pump: "replace", filter: true });
    const draft = sourceVisit(plan, fixture(), sealPick);
    expect(draft.sites.map((s) => s.slot)).toEqual(plan.slots);
    const rows = (target: string) =>
      draft.sites.filter((s) => s.slot.target === target);
    expect(rows("injectors.holder")).toHaveLength(new Set(holders).size);
    expect(rows("pipes.leakage")).toHaveLength(1);
    expect(rows("pipes.bolts")).toHaveLength(6);
    expect(
      rows("pipes.bolts").every(
        (r) => r.kind === "unresolved" && !r.fit.selected,
      ),
    ).toBe(true);
    expect(
      rows("pipes.unions").filter((r) => r.slot.owners.length === 2),
    ).toHaveLength(6);
    expect(rows("pipes.washers")).toHaveLength(12);
    expect(
      draft.lines.filter((l) => l.part.id === "seal")[0].origins,
    ).toHaveLength(12);
    expect(draft.landed).toBeNull();
    expect(draft.orderable || draft.serviceReady).toBe(false);
  }
});
it("separates included, transferred, conditional and inspected filter sites across heads", () => {
  for (const head of ["unknown", "heated", "standard", "modified"] as const)
    for (const transfer of ["yes", "no", "unknown"] as const) {
      const d = sourceVisit(
        planService({ filter: true, head, transfer }),
        fixture(),
        { date: when },
      );
      expect(d.sites.flatMap((s) => s.included)).toEqual(
        head === "modified" ? [] : ["Element gasket"],
      );
      expect(
        d.sites
          .filter((s) => s.slot.target === "filter.ring")
          .map((s) => s.kind),
      ).toEqual(
        head === "modified" || transfer === "no"
          ? []
          : [transfer === "yes" ? "required" : "conditional"],
      );
      expect(
        d.sites.find((s) => s.slot.target === "filter.drainRing")?.kind,
      ).toBe(head === "modified" ? undefined : "inspect");
      expect(d.lines.length).toBe(head === "standard" ? 1 : 0);
      expect(d.landed).toBeNull();
    }
});
it("restores the complete original draft after reverse, remove and clear", () => {
  const packet = fixture(),
    before = structuredClone(packet);
  const opts = {
    ...sealPick,
    offers: { ...sealPick.offers, element: "element" },
  };
  const review = (holders: number[]) =>
    sourceVisit(
      planService({ holders, filter: true, transfer: "no", head: "standard" }),
      packet,
      opts,
    );
  const initial = review([2]);
  expect(review([2, 5])).toEqual(review([5, 2, 5]));
  expect(
    review([5, 2]).lines.find((l) => l.part.id === "holder")?.required,
  ).toBe(2);
  expect(review([2])).toEqual(initial);
  const none = sourceVisit(planService({}), packet, opts);
  for (const a of [
    none.lines,
    none.kitResults,
    none.subtotals,
    none.deliveries,
  ])
    expect(a).toHaveLength(0);
  expect(none.landed).toBeNull();
  expect(packet).toEqual(before);
  expect(sourceVisit(filter, emptyPacket(), opts).lines).toHaveLength(0);
});
it("holds a conflicting station without changing a neighbor or pricing the conflict", () => {
  const d = sourceVisit(planService({ holders: [2, 5] }), fixture(), sealPick, {
    sites: { "injectors.holder@C2": { hold: "conflict" } },
  });
  expect(d.lines.find((l) => l.part.id === "holder")?.origins).toEqual([
    "injectors.holder@C5",
  ]);
  expect(d.sites.find((s) => s.id === "injectors.holder@C2")?.fit.reason).toBe(
    "conflict",
  );
  for (const state of [
    { installed: "different" },
    { factory: "other" },
    { candidate: "other" },
  ])
    expect(
      sourceVisit(
        filter,
        fixture(),
        { date: when },
        { sites: { "filter.can@filter head": state } },
      ).lines,
    ).toEqual([]);
  expect(
    sourceVisit(filter, fixture(), { date: when }, { mismatch: true }).lines,
  ).toEqual([]);
});
it("attributes the exact revision and excludes a listing without fit evidence", () => {
  const d = calc();
  expect(d.lines[0].part).toMatchObject({
    brand: "Fictional",
    number: "EX-element",
    normalized: "EXELEMENT",
    revision: "demo",
    source: "Synthetic reference",
  });
  expect(d.landed).toEqual({ amount: 1800, currency: "USD" });
  for (const patch of [
    { market: "US" },
    { transmission: "manual" },
    { engine: "1HZ" },
    { model: "other" },
    { catalog: "other" },
    { places: ["other"] },
    { equipment: "heated" },
    { from: "1993-01", to: "1994-01" },
    { authority: "supplier" },
    { inspection: null },
  ]) {
    const data = fixture();
    Object.assign(data.applications[1], patch);
    expect(calc(data).lines).toEqual([]);
  }
  const dup = fixture();
  dup.applications.push({ ...dup.applications[1], part: "next" });
  expect(calc(dup).lines).toEqual([]);
});
it("handles supersession chains, alternatives and unsupported reversed paths", () => {
  const data = fixture(),
    a = data.applications[1];
  a.links = [link("element", "next"), link("next", "alternate")];
  expect(calc(data).lines[0].part.id).toBe("alternate");
  expect(calc(data).lines[0].selected).toBeUndefined();
  a.links = [link("next", "element")];
  const select = { date: when, choices: { "filter.can@filter head": "next" } };
  expect(calc(data, select).lines).toHaveLength(0);
  a.links = [link("element", "next", "alternative")];
  expect(calc(data).lines).toHaveLength(0);
  expect(calc(data, select).lines[0].part.id).toBe("next");
  a.links[0].authority = "supplier";
  expect(calc(data, select).lines).toHaveLength(0);
  for (const links of [
    [link("element", "next"), link("next", "element")],
    [link("element", "alternate"), link("element", "next")],
  ]) {
    a.links = links;
    expect(calc(data, select).lines).toHaveLength(0);
  }
});
it("covers four sites, rounds eight to nine and prices freight once", () => {
  const { draft, comparison } = sealExercise();
  const [loose, kit] = draft.lines;
  expect(loose).toMatchObject({
    required: 12,
    covered: 4,
    loose: 8,
    selected: { packs: 3, supplied: 9, spare: 1, extension: 2700 },
  });
  expect(kit.selected?.extension).toBe(3300);
  expect(draft.subtotals).toEqual([
    { supplier: "Example supplier", currency: "USD", amount: 6000 },
  ]);
  expect(draft.deliveries).toHaveLength(1);
  expect(draft.landed).toEqual({ currency: "USD", amount: 6600 });
  expect(comparison).toEqual({
    profit: 2200,
    marginBps: 2500,
    markupBps: 3333,
  });
  expect(sealExercise(0).draft.landed?.amount).toBe(4200);
});
it("deduplicates overlapping kit contents and never allocates a seller's claim", () => {
  const data = fixture();
  data.parts.push(part("extra"));
  data.kits.push({
    ...data.kits[0],
    part: "extra",
    contents: [{ part: "seal", quantity: 10 }],
  });
  const p = planService({ holders: [2, 5] });
  const take = () =>
    sourceVisit(p, data, { date: when, kits: { kit: 1, extra: 1 } });
  const d = take();
  const claims = d.kitResults.flatMap((k) => k.allocations);
  expect(claims.length).toBe(12);
  expect(new Set(claims).size).toBe(12);
  expect(d.kitResults.flatMap((k) => k.extras)).toEqual([
    { part: "seal", quantity: 2 },
  ]);
  data.kits.reverse();
  expect(take()).toEqual(d);
  data.kits[0].authority = "supplier";
  expect(take().lines.find((l) => l.part.id === "seal")?.loose).toBe(8);
  expect(take().lines.some((l) => l.part.id === "extra")).toBe(false);
});
it("applies minimum packs after consolidation, independently of stock or price", () => {
  for (const [stock, available, label] of [
    ["available", 2, "Insufficient stock"],
    ["unknown", null, "Stock unknown"],
    ["unavailable", 2, "Conflicting stock"],
    ["backordered", 0, "Backordered"],
    ["available", 10, "Available"],
  ] as const) {
    const data = fixture();
    Object.assign(data.offers[2], {
      stock,
      available,
      pack: 2,
      minimumPacks: 4,
      leadDays: null,
    });
    const d = calc(data);
    expect(d.lines[0].selected).toMatchObject({
      packs: 4,
      supplied: 8,
      spare: 7,
      extension: 4800,
      availability: label,
    });
    expect(d.landed?.amount).toBe(5400);
  }
});
it("will not switch offers, use expired or future observations, or infer missing shipment costs", () => {
  for (const patch of [
    { validThrough: "2026-01-02" },
    { validThrough: null },
    { observed: "2026-01-23" },
    { unitMinor: null },
    { tax: null },
    { fees: null },
    { freight: null },
  ]) {
    const data = fixture();
    Object.assign(data.offers[2], patch);
    data.offers.push({
      ...data.offers[2],
      id: "other",
      supplier: "Second supplier",
      unitMinor: 1,
      observed: "2026-01-01",
      validThrough: "2026-02-01",
    });
    expect(calc(data).landed).toBeNull();
    expect(calc(data, { date: when }).lines[0].selected).toBeUndefined();
    expect(calc(data).lines[0].selected?.offer.id).toBe("element");
  }
  const data = fixture();
  data.offers.push({ ...data.offers[2], id: "correction", unitMinor: 1000 });
  expect(calc(data).lines[0].hold).toMatch(/Conflicting/);
  expect(calc(data).landed).toBeNull();
});
it("keeps currencies, suppliers and shipments independent", () => {
  const p = planService({ filter: true, head: "standard", transfer: "yes" });
  const data = fixture();
  data.parts.push(part("switch"));
  data.applications.push({
    ...data.applications[1],
    part: "switch",
    places: ["warning switch"],
    target: "filter.ring",
  });
  const alt: Offer = {
    ...data.offers[2],
    id: "switch",
    sku: "Switch",
    part: "switch",
    unitMinor: 123,
  };
  data.offers.push(alt);
  const run = () =>
    sourceVisit(p, data, {
      date: when,
      offers: { switch: "switch", element: "element" },
    });
  expect(run().landed?.amount).toBe(1923);
  alt.tax = 13;
  alt.fees = 5;
  expect(run().landed).toBeNull();
  alt.shipment = "split";
  expect(run().landed?.amount).toBe(2541);
  alt.currency = "JPY";
  expect(run().landed).toBeNull();
  expect(run().subtotals.map((s) => s.currency)).toEqual(["USD", "JPY"]);
  alt.supplier = "other";
  alt.currency = "USD";
  expect(run().subtotals.length).toBe(2);
});
it("rejects malformed numbers, orphans and hidden fields", () => {
  expect(minor("9.1", "USD")).toBe(910);
  expect(minor("0", "JPY")).toBe(0);
  expect(minor("", "EUR")).toBeNull();
  expect(() => minor("0.01", "JPY")).toThrow();
  expect(() => minor("3.141", "USD")).toThrow();
  expect(() => minor("-1", "AUD")).toThrow();
  expect(minor("1.001", "KWD")).toBe(1001);
  const base = fixture();
  for (const patch of [
    { pack: 0 },
    { minimumPacks: 1.1 },
    { available: -1 },
    { currency: "missing" },
    { unitMinor: 1.3 },
    { part: "missing" },
    { validThrough: "2026-02-30" },
    { url: "x" },
  ]) {
    expect(
      packetSchema.safeParse({
        ...base,
        offers: [{ ...base.offers[2], ...patch }],
      }).success,
    ).toBe(false);
  }
  expect(() =>
    packetSchema.parse({
      ...base,
      parts: [
        ...base.parts,
        { ...base.parts[2], id: "dup", number: "ex element" },
      ],
    }),
  ).toThrow();
  expect(() => sourceVisit(filter, base, { date: "invalid" })).toThrow();
});
it("prevents an inspection, modified filter head, missing radiator documentation or proposed kit from creating purchases", () => {
  for (const opts of [
    { pump: "inspect" },
    { filter: true, head: "modified" },
    { intercooler: true },
    { radiator: true },
  ] as const) {
    const x = sourceVisit(planService(opts), fixture(), sealPick);
    expect(x.lines).toEqual([]);
    expect(x.landed).toBeNull();
    expect(x.holds.length).toBeGreaterThan(0);
  }
  const replacement = sourceVisit(
    planService({ pump: "replace", holders: [2] }),
    fixture(),
    sealPick,
  );
  expect(
    replacement.sites.find((s) => s.slot.place === "complete pump")?.fit.reason,
  ).toMatch(/A2/);
  expect(replacement.holds.find((h) => h.id === "union-overlap")?.needs).toBe(
    "mechanic",
  );
  expect(replacement.serviceReady).toBe(false);
});

it("holds a supplier SKU mapped to two parts or inconsistent same-shipment charges", () => {
  for (const patch of [
    { part: "next" },
    { freight: 450 },
    { fees: 25 },
    { tax: 10 },
  ]) {
    const data = fixture();
    data.offers.push({ ...data.offers[2], id: "disputed", ...patch });
    expect(calc(data).lines[0].hold).toMatch(/Conflicting/);
    expect(calc(data).landed).toBeNull();
    expect(calc(data).subtotals).toEqual([]);
  }
  const data = fixture();
  data.offers.push({
    ...data.offers[2],
    id: "different",
    shipment: "separate",
    freight: 850,
  });
  expect(calc(data).landed?.amount).toBe(1800);
});

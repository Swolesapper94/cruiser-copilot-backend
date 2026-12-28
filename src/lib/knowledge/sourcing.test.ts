import { expect, it } from "vitest";
import { planService } from "./servicePlan";
import {
  sourceVisit,
  packetSchema,
  minor,
  sealExercise,
  emptyPacket,
  withFirstApplication,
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

// Isolated January cost fixture. No installed or commercial data.
const combined = {
  holders: [2, 5],
  intakePipe: "original",
  head: "standard",
  filter: true,
  transfer: "yes",
} as const;
const visit = { vehicle: "test truck", visit: "demo visit" };
const template = sealExercise().packet;
function dollarVisit(
  holders = [2, 5],
  intakePipe: "original" | "unknown" | "changed" = "original",
) {
  const plan = planService({ ...combined, holders, intakePipe });
  const data = emptyPacket();
  const opt: Selection = { date: when, offers: {}, decisions: {} };
  const initial = sourceVisit(plan, data, opt, visit);
  function supply(row: (typeof initial.sites)[number], price = true) {
    const id = row.slot.target + "." + row.slot.kind;
    if (!data.parts.some((p) => p.id === id)) data.parts.push(part(id));
    const old = { ...data, applications: data.applications.slice() };
    data.applications.push({
      ...template.applications[0],
      part: id,
      target: row.slot.target,
      places: [row.slot.place],
      equipment: row.equipment,
    });
    Object.assign(opt, withFirstApplication(plan, old, data, opt));
    if (price && !data.offers.some((o) => o.id === id)) {
      data.offers.push({
        ...template.offers[0],
        id,
        part: id,
        sku: id,
        unitMinor: 100,
        pack: 1,
        stock: "available",
        available: 99,
        leadDays: 1,
      });
      opt.offers![id] = id;
    }
    return id;
  }
  const run = () => sourceVisit(plan, data, opt, visit);
  initial.sites.filter((s) => s.kind === "required").forEach((s) => supply(s));
  const reviews = run().sites.filter(
    (s) => s.kind === "unresolved" || s.kind === "conditional",
  );
  const decide = (
    r: (typeof reviews)[number],
    choice: "reuse" | "replace" | "yes" | "no",
  ) => {
    opt.decisions![r.id] = {
      scope: r.review!.scope,
      revision: r.review!.revision,
      choice,
      basis: r.kind === "conditional" ? "fact" : "permitted",
      criteria: "Fixture criteria §2",
      inspection: "Bench check",
      reviewer: "Synthetic reviewer",
      date: when,
      rationale: "Reviewed at " + r.slot.place,
    };
  };
  const resolveAll = () =>
    reviews.forEach((r) =>
      decide(r, r.kind === "conditional" ? "yes" : "reuse"),
    );

  return { plan, data, opt, initial, run, supply, decide, reviews, resolveAll };
}
it("resolves the 20 + 15 + 1 visit and reopens individual cost decisions", () => {
  const v = dollarVisit(),
    d = v.run(),
    before = structuredClone(v.plan);
  expect(
    ["required", "unresolved", "conditional"].map(
      (k) => d.sites.filter((s) => s.kind === k).length,
    ),
  ).toEqual([20, 15, 1]);
  expect(d.subtotals[0].amount).toBe(2000);
  expect(d.deliveries[0].landed).toBe(2600);
  expect(d.landed).toBeNull();
  v.resolveAll();
  const gasket = v.reviews.find((s) => s.slot.kind === "seal")!;
  expect(v.run().sites.find((s) => s.id === gasket.id)?.kind).toBe("required");
  expect(v.run().landed).toBeNull();
  v.supply(gasket);
  expect(v.run().landed?.amount).toBe(2700);
  const bolt = v.reviews.find((s) => s.id === "injectors.bolt@C2")!;
  v.decide(bolt, "replace");
  expect(v.run().landed).toBeNull();
  const id = v.supply(bolt);
  delete v.opt.offers![id];
  expect(v.run().landed).toBeNull();
  v.opt.offers![id] = id;
  expect(v.run().landed?.amount).toBe(2800);
  v.decide(
    v.run().sites.find((r) => r.id === bolt.id)!,
    "reuse",
  );
  expect(v.run().landed?.amount).toBe(2700);
  const one = sourceVisit(
    planService({ ...combined, holders: [2] }),
    v.data,
    v.opt,
    visit,
  );
  expect(one.landed?.amount).toBe(2400);
  expect(
    sourceVisit(
      planService({ ...combined, holders: [5, 2, 5] }),
      v.data,
      v.opt,
      visit,
    ),
  ).toEqual(v.run());
  v.opt.decisions![bolt.id].inspection = " ";
  expect(v.run().landed).toBeNull();
  expect(v.run().subtotals[0].amount).toBe(2100);
  expect(v.plan).toEqual(before);
});

it("checks all 189 holder subsets and intake layouts with and without a supported refit", () => {
  let count = 0;
  for (let mask = 1; mask <= 63; mask++) {
    const holders = [1, 2, 3, 4, 5, 6].filter((n) => mask & (1 << (n - 1)));
    for (const layout of ["original", "changed", "unknown"] as const) {
      const v = dollarVisit(holders, layout);
      expect(v.run().landed).toBeNull();
      v.resolveAll();
      const gasket = v.reviews.find((r) => r.review?.mode === "refit");
      const open = v.run();
      expect(open.landed).toBeNull();
      expect(
        open.sites.filter((r) => r.slot.target === "pipes.leakage"),
      ).toHaveLength(1);
      expect(
        open.sites.filter((r) => r.slot.target === "pipes.bolts"),
      ).toHaveLength(6);
      expect(
        open.sites.filter((r) => r.slot.target === "pipes.washers"),
      ).toHaveLength(12);
      if (layout === "original") {
        expect(gasket?.equipment).toBe("original intake");
        v.decide(gasket!, "no");
        expect(v.run().landed?.amount).toBe((20 + 3 * holders.length) * 100);
        v.decide(gasket!, "yes");
        v.supply(gasket!);
        expect(v.run().landed?.amount).toBe((21 + 3 * holders.length) * 100);
        delete v.opt.decisions!["pipes.bolts@C1"];
        expect(v.run().landed).toBeNull();
      } else {
        expect(gasket).toBeUndefined();
        expect(open.reasons).toContain(v.plan.holds["intake-layout"].reason);
      }
      count++;
    }
  }
  expect(count).toBe(189);
}, 60000);

it("requires dated, applicable inspection evidence at this joint in this visit", () => {
  const v = dollarVisit(),
    id = "injectors.bolt@C2";
  v.resolveAll();
  v.decide(
    v.reviews.find((r) => r.review?.mode === "refit")!,
    "no",
  );
  const valid = v.opt.decisions![id];
  expect(v.run().landed?.amount).toBe(2600);
  for (const bad of [
    { date: "2026-02-31" },
    { date: "2027-01-01" },
    { reviewer: " " },
    { inspection: "" },
    { criteria: " " },
    { rationale: "" },
    { basis: "conflict" },
    { basis: "mandatory" },
    { choice: "inspect" },
    { choice: "no" },
    v.opt.decisions!["injectors.bolt@C5"],
  ] as const) {
    Object.assign(v.opt.decisions!, { [id]: { ...valid, ...bad } });
    const draft = v.run();
    expect(draft.landed).toBeNull();
    expect(draft.reasons.some((t) => t.includes("Clamp bolt · C2"))).toBe(true);
    expect(draft.sites.find((s) => s.id === "injectors.bolt@C5")?.kind).toBe(
      "reuse",
    );
  }
  v.opt.decisions![id] = valid;
  for (const context of [
    { ...visit, vehicle: "different" },
    { ...visit, visit: "later" },
    { ...visit, sites: { [id]: { mandatory: "manual §4" } } },
    { ...visit, sites: { [id]: { hold: "conflict" } } },
  ]) {
    expect(sourceVisit(v.plan, v.data, v.opt, context).landed).toBeNull();
  }
  v.data.parts.find((p) => p.id.startsWith("injectors.holder"))!.revision =
    "revised";
  expect(v.run().sites.find((s) => s.id === id)?.kind).toBe("unresolved");
  expect(v.run().sites.find((s) => s.id === "pipes.bolts@C1")?.kind).toBe(
    "reuse",
  );
});

it("prices first application through normal kit and pack rules and rechecks revisions", () => {
  const v = dollarVisit();
  v.resolveAll();
  const pipe = v.reviews.find((s) => s.id === "turbo.intake@pipe bolt 1")!;
  v.decide(
    v.reviews.find((r) => r.review?.mode === "refit")!,
    "no",
  );
  v.decide(pipe, "replace");
  const id = v.supply(pipe);
  const offer = v.data.offers.find((o) => o.id === id)!;
  offer.pack = 3;
  offer.minimumPacks = 2;
  expect(v.run().landed?.amount).toBe(2800);
  expect(v.run().lines.find((l) => l.part.id === id)?.selected?.spare).toBe(5);
  v.data.parts.push(part("bolt-kit"));
  v.data.kits.push({
    part: "bolt-kit",
    authority: "manufacturer",
    source: "Synthetic list",
    contents: [{ part: id, quantity: 1 }],
  });
  v.data.offers.push({
    ...offer,
    id: "kit-price",
    sku: "kit",
    part: "bolt-kit",
    pack: 1,
    minimumPacks: 1,
  });
  v.opt.offers!["bolt-kit"] = "kit-price";
  v.opt.kits = { "bolt-kit": 1 };
  expect(v.run().landed?.amount).toBe(2700);
  expect(v.run().kitResults[0].allocations).toEqual([pipe.id]);
  v.opt.decisions![pipe.id].choice = "reuse";
  expect(v.run().kitResults).toEqual([]);
  expect(v.run().landed?.amount).toBe(2600);
  v.opt.decisions![pipe.id].choice = "replace";
  const app = v.data.applications.find((a) => a.part === id)!;
  for (const change of [
    { equipment: "holder" },
    { authority: "supplier" },
    { inspection: null },
  ] as const) {
    const alt = structuredClone(v.data);
    Object.assign(
      alt.applications.find((a) => a.part === id)!,
      change,
    );
    expect(sourceVisit(v.plan, alt, v.opt, visit).landed).toBeNull();
  }
  app.source = "Revised notice";
  expect(v.run().landed).toBeNull();
});

it("separates opening facts for the old and new pump and checks A2 equipment", () => {
  for (const acsd of ["yes", "no", "unknown"] as const) {
    const plan = planService({ pump: "both", acsd });
    const data = emptyPacket();
    const opts: Selection = { date: when, decisions: {} };
    const run = () => sourceVisit(plan, data, opts, visit);
    const plugs = () =>
      run().sites.filter((s) => s.slot.rule === "Renew if opened");
    const [old, fresh] = plugs();
    expect(old.id).not.toBe(fresh.id);
    expect(old.equipment).toBe(
      acsd === "unknown"
        ? "unknown"
        : acsd === "yes"
          ? "with ACSD"
          : "without ACSD",
    );
    for (const r of [old, fresh])
      opts.decisions![r.id] = {
        scope: r.review!.scope,
        revision: r.review!.revision,
        basis: "fact",
        choice: r === old ? "no" : "yes",
        criteria: "Test timing procedure",
        inspection: "Test",
        reviewer: "Reviewer",
        date: when,
        rationale: "Scope",
      };
    if (acsd === "unknown") {
      expect(plugs().every((s) => s.note?.includes("A2"))).toBe(true);
      continue;
    }
    expect(plugs().map((r) => r.kind)).toEqual(["excluded", "required"]);
    expect(plugs()[1].fit.reason).toContain("A2");
    data.parts.push(part("plug"));
    data.applications.push({
      ...sealExercise().packet.applications[0],
      target: fresh.slot.target,
      places: [fresh.slot.place],
      part: "plug",
      equipment: "holder",
    });
    expect(plugs()[1].fit.selected).toBeUndefined();
    opts.decisions![fresh.id] = opts.decisions![old.id];
    expect(plugs()[1].kind).toBe("conditional");
  }
});

it("does not let matching offers resolve inspections, mandatory renewals or a documented exclusion", () => {
  const v = dollarVisit();
  for (const r of v.reviews) v.supply(r);
  const waiting = v.run();
  expect(waiting.subtotals[0].amount).toBe(2000);
  expect(waiting.deliveries[0].landed).toBe(2600);
  expect(waiting.landed).toBeNull();
  const gasket = waiting.sites.find((r) => r.review?.mode === "refit")!;
  for (const r of waiting.sites.filter((r) => r.review))
    v.decide(r, r === gasket ? "no" : "reuse");
  const ready = v.run();
  expect(ready.landed?.amount).toBe(2600);
  expect(ready.serviceReady || ready.calibrationReady || ready.orderable).toBe(
    false,
  );
  const id = "injectors.bolt@C2";
  v.opt.decisions![id].basis = "mandatory";
  expect(v.run().landed).toBeNull();
  v.opt.decisions![id].choice = "replace";
  expect(v.run().landed?.amount).toBe(2700);
  const conflict = {
    ...visit,
    sites: { [id]: { mandatory: "Factory requirement" } },
  };
  const exact = sourceVisit(v.plan, v.data, v.opt, conflict).sites.find(
    (r) => r.id === id,
  )!;
  v.decide(exact, "reuse");
  expect(
    sourceVisit(v.plan, v.data, v.opt, conflict).sites.find((r) => r.id === id)
      ?.note,
  ).toContain("Mandatory");
  // A mandatory seal and the inspected drain cannot be reclassified.
  for (const row of ready.sites.filter(
    (r) =>
      r.slot.rule === "Renew" ||
      r.slot.rule === "Inspect only" ||
      r.slot.rule === "Loosen only",
  )) {
    v.opt.decisions![row.id] = v.opt.decisions![id];
    expect(v.run().sites.find((r) => r.id === row.id)?.kind).toBe(row.kind);
  }
});

it("keeps a fresh C2 visit equivalent after removing C5 and only charges one shipment", () => {
  const results = [[2, 5], [2]].map((holders) => {
    const v = dollarVisit(holders);
    v.resolveAll();
    v.supply(v.reviews.find((r) => r.review?.mode === "refit")!);
    return sourceVisit(
      planService({ ...combined, holders: [2] }),
      v.data,
      v.opt,
      visit,
    );
  });
  expect(results[0]).toEqual(results[1]);
  expect(results[0].landed?.amount).toBe(2400);
  expect(results[0].deliveries).toHaveLength(1);
});

it("admits only the inspected ACSD variant and renews each opened plug once", () => {
  const plan = planService({ pump: "both", acsd: "yes" });
  let data = emptyPacket();
  let selection: Selection = { date: when, decisions: {} };
  const context = { ...visit };
  const run = () => sourceVisit(plan, data, selection, context);
  const [original, replacement] = run().sites.filter(
    (s) => s.review?.mode === "opened",
  );
  for (const r of [original, replacement]) {
    selection.decisions![r.id] = {
      scope: r.review!.scope,
      revision: r.review!.revision,
      choice: "yes",
      basis: "fact",
      criteria: "Timing inspection instructions",
      reviewer: "Reviewer",
      inspection: "Synthetic",
      date: when,
      rationale: "Opened",
    };
    const app = {
      ...template.applications[0],
      part: r === original ? "old" : "new",
      target: "pump.head",
      equipment: "with ACSD",
      places: [r.slot.place],
    };
    const after = {
      ...data,
      parts: [...data.parts, part(app.part)],
      applications: [...data.applications, app],
    };
    selection = withFirstApplication(plan, data, after, selection);
    data = after;
  }
  expect(run().lines.map((l) => [l.part.id, l.required])).toEqual([
    ["new", 1],
    ["old", 1],
  ]);
  selection.decisions![original.id].choice = "no";
  expect(run().lines.map((l) => l.part.id)).toEqual(["new"]);
  const changed = sourceVisit(
    planService({ pump: "both", acsd: "no" }),
    data,
    selection,
    context,
  );
  expect(changed.lines).toHaveLength(0);
  expect(
    changed.sites
      .filter((s) => s.review?.mode === "opened")
      .every((s) => s.kind === "conditional"),
  ).toBe(true);
});

import { expect, it } from "vitest";
import {
  estimateVisit,
  compareVisit,
  pinVisit,
  restoreVisit,
  customerDraft,
  type Visit,
} from "./estimate";
import {
  estimateExample as fixture,
  exampleWork as base,
  exampleDay as date,
  exampleWithC5Rate,
} from "./estimateExample";
import { sealExercise, packetSchema } from "./sourcing";
const both = () => fixture({ ...base, holders: [2, 5] });
const calc = (v: Visit) => estimateVisit(v, date).summary;
function sale(v: Visit) {
  return v.pricing.prices[calc(v).lines[0].scope];
}
function match(v: Visit) {
  const template = Object.values(v.pricing.prices)[0];
  for (const l of calc(v).lines) v.pricing.prices[l.scope] ??= { ...template };
}
it("calculates a reversible combined visit from physical sites, one labor charge and no double saving", () => {
  const a = fixture(),
    pin = pinVisit(a, 1, date);
  expect(packetSchema.safeParse(a.packet).success).toBe(true);
  expect(pin.summary).toMatchObject({
    units: 18,
    landed: 2400,
    parts: 3600,
    minutes: 105,
    charge: 21000,
    total: 24600,
  });
  const b = both(),
    s = calc(b);
  expect(s).toMatchObject({
    units: 21,
    landed: 2700,
    parts: 4200,
    minutes: 120,
    charge: 24000,
    total: 28200,
    savedMinutes: 60,
    savings: 12000,
    separate: { minutes: 180, charge: 36000 },
    orderable: false,
    serviceReady: false,
    calibrationReady: false,
  });
  expect(s.comparisons.find((c) => c.job.endsWith("@5"))).toMatchObject({
    alone: 15000,
    increment: 3000,
    minutes: 15,
  });
  expect(s.shared.length).toBe(4);
  const diff = compareVisit(pin, s, date);
  expect(diff.quantities.length).toBe(3);
  expect(diff.delta).toMatchObject({
    total: 3600,
    parts: 600,
    charge: 3000,
    landed: 300,
    minutes: 15,
    units: 3,
  });
  const bolt = b.selection.decisions!["injectors.bolt@C2"];
  bolt.choice = "replace";
  expect(calc(b)).toMatchObject({
    units: 22,
    landed: 2800,
    parts: 4400,
    total: 28400,
  });
  bolt.choice = "reuse";
  expect(calc(exampleWithC5Rate(b))).toMatchObject({
    total: 28950,
    charge: 24750,
    minutes: 120,
  });
  expect(calc(b).total).toBe(28200);
  expect(calc(restoreVisit(pin, b, date))).toEqual(pin.summary);
  expect(calc({ ...b, work: { ...base, holders: [5, 2, 5, 2] } })).toEqual(s);
  expect(compareVisit(pinVisit(b, 2, date), calc(a), date).delta.total).toBe(
    -3600,
  );
  expect(calc({ ...b, work: base })).toEqual(pin.summary);
});
it("deep pins and rechecks context, expiry, rate, evidence and price changes without mutating demand", () => {
  const v = fixture(),
    p = pinVisit(v, 3, date),
    s = calc(v);
  expect(Object.isFrozen(p.input.pricing.prices)).toBe(true);
  sale(v).price = "3";
  expect(calc(v).units).toEqual(s.units);
  expect(calc(v).total).toBe(24700);
  expect(p.summary.total).toBe(24600);
  expect(compareVisit(p, calc(v), date).delta.total).toBeNull();
  expect(() => restoreVisit(p, v, date)).toThrow();
  expect(() =>
    compareVisit(p, calc(fixture(base, "different")), date),
  ).toThrow();
  const w = fixture();
  w.book.rates[0].hourlyMinor = 10000;
  expect(compareVisit(p, calc(w), date).valid).toBe(false);
  const changed = fixture();
  changed.packet.applications[0].source = "Revised";
  expect(calc(changed).total).toBeNull();
  expect(customerDraft(s, "A", 1, "2026-02-01").prices).toBeNull();
  expect(compareVisit(p, s, "2026-02-01").valid).toBe(false);
});
it("holds unresolved demand, price, inspection, overlap, currency, rate and date without inventing amounts", () => {
  const a = fixture();
  sale(a).price = "";
  expect(calc(a)).toMatchObject({ landed: 2400, known: 3400, total: null });
  const b = both();
  b.book.reviews = [];
  expect(calc(b).total).toBeNull();
  const c = fixture();
  c.book.rates = [];
  expect(calc(c)).toMatchObject({ minutes: 105, charge: null, total: null });
  const d = fixture();
  delete d.selection.decisions!["injectors.bolt@C2"];
  expect(calc(d).total).toBeNull();
  const e = fixture();
  sale(e).currency = "EUR";
  expect(calc(e).total).toBeNull();
  const f = fixture();
  f.packet.offers[0].validThrough = "2026-01-13";
  expect(calc(f).total).toBeNull();
  const g = fixture();
  g.book.times[0].equipped = false;
  g.book.times[1].qualified = false;
  expect(calc(g)).toMatchObject({
    total: 24600,
    qualified: false,
    equipped: false,
  });
  const h = fixture();
  h.packet.offers[0].available = 0;
  match(h);
  expect(calc(h)).toMatchObject({ total: 24600, available: false });
  const i = fixture();
  i.synthetic = false;
  expect(calc(i).total).toBeNull();
});
it("reconciles whole packs, extras, customer freight, fee, discount, waiver and half-up tax", () => {
  const v = fixture();
  Object.assign(v.pricing.policy, {
    freight: "pass",
    fee: "0.02",
    discount: "0.01",
    taxBps: "5000",
  });
  expect(calc(v)).toMatchObject({ freight: 600, tax: 12601, total: 37802 });
  v.pricing.policy.discount = "300";
  expect(calc(v).total).toBeNull();
  const a = fixture();
  a.packet.offers.find((o) => o.part === calc(a).lines[0].part.id)!.pack = 4;
  match(a);
  expect(calc(a).total).toBeNull();
  Object.assign(sale(a), { extras: "bill", reason: "Entire pack requested" });
  expect(calc(a).total).toBe(25200);
  sale(a).unit = "pack";
  expect(calc(a).total).toBe(24600);
  Object.assign(sale(a), {
    unit: "each",
    mode: "waived",
    extras: "retain",
    price: "",
    reason: "Shop covers",
  });
  expect(calc(a).total).toBe(24400);
  sale(a).reason = "";
  expect(calc(a).total).toBeNull();
});
it("does not sell a kit component twice", () => {
  const a = fixture(),
    part = calc(a).lines[0].part.id,
    kit = sealExercise().packet.kits[0];
  a.packet.parts.push({
    ...a.packet.parts[0],
    id: "kit",
    number: "TRAINING-KIT",
  });
  a.packet.kits.push({
    ...kit,
    part: "kit",
    contents: [{ part, quantity: 2 }],
  });
  a.packet.offers.push({
    ...a.packet.offers[0],
    part: "kit",
    id: "kit",
    sku: "kit",
  });
  a.selection.kits = { kit: 1 };
  a.selection.offers!.kit = "kit";
  match(a);
  const s = calc(a);
  expect(s.total).toBeNull();
  expect(s.lines.some((l) => l.part.id === part)).toBe(false);
  const line = s.lines.find((l) => l.kit)!;
  Object.assign(a.pricing.prices[line.scope], {
    extras: "retain",
    reason: "One spare retained",
  });
  expect(calc(a).total).toBe(24600);
});
it("projects only safe fields. Every family can be reviewed and unsupported work stays held", () => {
  const a = fixture(),
    marker = "PRIVATE-DO-NOT-PRINT";
  a.pricing.policy.reviewer = marker;
  a.book.times[0].reason = marker;
  const dto = customerDraft(calc(a), "B", 1, date);
  expect(dto.prices?.total).toBe(24600);
  for (const value of [
    marker,
    "demo3",
    "TRAINING",
    "Example supplier",
    "exercise",
    "injectors.holder",
    "supplier",
    "landed",
    "hourlyMinor",
  ])
    expect(JSON.stringify(dto)).not.toContain(value);
  for (const work of [
    {},
    { radiator: true },
    { intercooler: true },
    { pump: "inspect" as const },
    { pump: "replace" as const },
    { pump: "both" as const },
  ]) {
    const s = calc(fixture(work));
    expect(s.total).toBeNull();
    expect(customerDraft(s, "B", 2, date).prices).toBeNull();
  }
});
it("requires a signed exclusion and a distinct policy for genuine labor-only pump inspection", () => {
  const a = fixture({ pump: "inspect", acsd: "no" });
  const { graph, draft } = estimateVisit(a, date),
    r = draft.sites.find((s) => s.review?.mode === "opened")!;
  const seed = fixture();
  a.selection.decisions![r.id] = {
    ...seed.selection.decisions!["injectors.bolt@C2"],
    scope: r.review!.scope,
    revision: r.review!.revision,
    basis: "fact",
    choice: "no",
  };
  a.book.times = graph.rows.map(({ task: { id } }) => ({
    ...seed.book.times[0],
    covers: [id],
    scope: graph.scopeFor([id]),
    minutes: 10,
  }));
  expect(calc(a).total).toBeNull();
  a.pricing.policy.laborOnly = true;
  expect(calc(a)).toMatchObject({ laborOnly: true, parts: 0, total: 6000 });
});

it("protects a withdrawn line against evidence changes and distinguishes configuration from identity", () => {
  const pin = pinVisit(both(), 1, date),
    b = fixture();
  expect(compareVisit(pin, calc(b), date, b).valid).toBe(true);
  const withdrawn = pin.summary.lines.find(
    (l) => l.title === "Holder set" && l.places.includes("C5"),
  )!;
  b.packet.offers.find((o) => o.part === withdrawn.part.id)!.unitMinor = 350;
  expect(calc(b).total).toBe(24600);
  expect(compareVisit(pin, calc(b), date, b).valid).toBe(false);
  expect(() => restoreVisit(pin, b, date)).toThrow();
  const other = fixture();
  other.context.mismatch = true;
  expect(compareVisit(pin, calc(other), date, other).valid).toBe(false);
});

it("revalidates policy, dates and amounts, and isolates customer tax from supplier tax", () => {
  const v = fixture();
  for (const offer of v.packet.offers) offer.tax = 450;
  match(v);
  expect(calc(v)).toMatchObject({ total: 24600, landed: 2850, tax: 0 });
  const p = v.pricing.policy;
  p.taxMode = "excluded";
  expect(calc(v).total).toBeNull();
  p.taxBps = "";
  expect(calc(v).total).toBe(24600);
  p.basis = "";
  expect(calc(v).total).toBeNull();
  p.basis = "Fictional basis";
  p.freight = "";
  expect(calc(v).total).toBeNull();
  p.freight = "absorb";
  p.expires = "2026-01-12";
  expect(calc(v).expired).toBe(true);
  p.expires = "2026-01-31";
  const price = sale(v);
  for (const n of [
    "-1",
    "0.0001",
    "2.566",
    "Infinity",
    "0",
    "1e4",
    "99999999999",
  ]) {
    price.price = n;
    expect(calc(v).total).toBeNull();
  }
  price.price = "2";
  price.expires = "2026-01-12";
  expect(calc(v).total).toBeNull();
});

it("retains task, component, configuration and position provenance and private locks", () => {
  const v = both(),
    s = calc(v);
  for (const id of [2, 5]) {
    const op = s.operations.find((o) => o.task === "injectors.holder@" + id)!;
    expect(op.targets).toContain("injectors.holder");
    expect(op.configuration.intakePipe).toBe("original");
    expect(op.positions.length).toBeGreaterThan(0);
    expect(op.jobs).toEqual([op.task]);
  }
  expect(
    compareVisit(
      pinVisit(fixture(), 1, date),
      calc(exampleWithC5Rate(v)),
      date,
      v,
    ).valid,
  ).toBe(false);
});

it("can restore pinned work after deselecting every job without treating clear-plan as deselection", () => {
  const a = fixture(),
    pin = pinVisit(a, 1, date),
    empty = fixture({});
  expect(calc(empty).total).toBeNull();
  expect(calc(restoreVisit(pin, empty, date))).toEqual(pin.summary);
  expect(() => pinVisit(empty, 1, date)).toThrow();
});

it("cannot restore a withdrawn C5 line over a retained selling price or evidence edit", () => {
  const v = both();
  const pin = pinVisit(v, 1, date);
  const holder = pin.summary.lines.find(
    (l) => l.title === "Holder set" && l.places.includes("C5"),
  )!;
  const original = v.pricing.prices[holder.scope];
  v.work = base;
  for (const change of [{ price: "3" }, { price: "" }, { revision: "D2" }]) {
    v.pricing.prices[holder.scope] = { ...original, ...change };
    const b = calc(v);
    expect(b.total).toBe(24600);
    const diff = compareVisit(pin, b, date, v);
    expect(diff.delta.total).toBeNull();
    expect(diff.conflicts.length).toBeGreaterThan(0);
    expect(() => restoreVisit(pin, v, date)).toThrow();
  }
  expect(pin.summary.total).toBe(28200);
  v.pricing.prices[holder.scope] = original;
  expect(compareVisit(pin, calc(v), date, v).delta.total).toBe(-3600);
  expect(calc(restoreVisit(pin, v, date))).toEqual(pin.summary);
});

it("does not compare a cached B after a live price edit or B-only expiry", () => {
  const a = fixture(),
    b = both();
  a.book.rates[0].expires = b.book.rates[0].expires = "2026-01-31";
  const pin = pinVisit(a, 1, date);
  const line = calc(b).lines.find(
    (l) => l.title === "Holder set" && l.places.includes("C5"),
  )!;
  const price = b.pricing.prices[line.scope];
  price.expires = date;
  const cached = calc(b);
  expect(compareVisit(pin, cached, date, b).delta.total).toBe(3600);
  expect(compareVisit(pin, cached, "2026-01-15").delta.total).toBeNull();
  expect(compareVisit(pin, cached, "2026-01-15", b).valid).toBe(false);
  price.price = "3";
  expect(compareVisit(pin, cached, date, b).valid).toBe(false);
  expect(compareVisit(pin, calc(b), date, b).delta.total).toBe(3700);
});

it("withholds stale charges at issue time while retaining valid effort and independent subtotals", () => {
  const v = fixture();
  const tomorrow = "2026-01-15";
  const expiredRate = estimateVisit(v, tomorrow);
  expect(expiredRate.summary).toMatchObject({
    expired: true,
    total: null,
    minutes: 105,
    charge: null,
    parts: 3600,
  });
  expect(expiredRate.labor.separate.charge).toBeNull();
  v.book.rates[0].expires = "2026-01-31";
  const part = calc(v).lines[0].part.id;
  v.packet.offers.find((o) => o.part === part)!.validThrough = date;
  match(v);
  expect(calc(v).total).toBe(24600);
  const expiredOffer = estimateVisit(v, tomorrow);
  expect(expiredOffer.draft.landed).toBeNull();
  expect(expiredOffer.summary).toMatchObject({
    expired: true,
    total: null,
    known: 3400,
    parts: null,
    landed: null,
    charge: 21000,
    minutes: 105,
    available: false,
  });
});

it("rechecks a changed offer selection for removed work even if the old offer still exists", () => {
  const v = both();
  const holder = calc(v).lines.find(
    (l) => l.title === "Holder set" && l.places.includes("C5"),
  )!;
  const offer = v.packet.offers.find((o) => o.part === holder.part.id)!;
  v.packet.offers.push({ ...offer, id: "alternate", supplier: "Another shop" });
  const pin = pinVisit(v, 1, date);
  expect(pin.summary.total).toBe(28200);
  v.selection.offers![holder.part.id] = "alternate";
  v.work = base;
  expect(calc(v).total).toBe(24600);
  expect(compareVisit(pin, calc(v), date, v).valid).toBe(false);
  expect(() => restoreVisit(pin, v, date)).toThrow();
});

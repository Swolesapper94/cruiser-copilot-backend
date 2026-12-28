import { it, expect } from "vitest";
import { planService, type ServiceInput } from "./servicePlan";
import {
  laborGraph,
  laborExercise,
  estimateLabor,
  applicable,
  emptyLabor,
  type LaborBook,
} from "./labor";
const date = "2026-01-14",
  ctx = { vehicle: "alpha", visit: "one" };
const scope: ServiceInput = {
  holders: [2, 5],
  filter: true,
  intakePipe: "original",
  head: "standard",
  transfer: "yes",
  acsd: "no",
};
function fixture(options: ServiceInput = {}) {
  const graph = laborGraph(planService({ ...scope, ...options }), ctx);
  const book = laborExercise(graph, date);
  return { graph, book, read: (b = book) => estimateLabor(graph, b, date) };
}
it("reconciles 64 sets × filter on/off, including reverse input, duplicate and repeated visits", () => {
  for (let mask = 0; mask < 64; mask++)
    for (const filter of [false, true]) {
      const holders = [1, 2, 3, 4, 5, 6].filter((n) => mask & (1 << (n - 1)));
      const { read } = fixture({ holders, filter }),
        r = read();
      const expected =
          15 * holders.length + (mask ? 60 : 0) + (filter ? 30 : 0),
        separate = 75 * holders.length + (filter ? 30 : 0);
      expect(r.combined.minutes).toBe(expected || null);
      expect(r.combined.charge).toBe(expected ? expected * 200 : null);
      expect(r.separate).toEqual({
        minutes: separate || null,
        charge: separate ? separate * 200 : null,
      });
      expect(r.savings).toBe(expected ? (separate - expected) * 200 : null);
      expect(r).toEqual(
        fixture({ holders: [...holders, ...holders].reverse(), filter }).read(),
      );
      expect(r).toMatchObject({
        orderable: false,
        serviceReady: false,
        calibrationReady: false,
      });
      if (!expected) expect(r.combined.holds).toContain("Select work in Scope");
    }
});
it("C5 adds 15 minutes after common work, removing restores C2 and filter exactly", () => {
  const { book, graph, read } = fixture(),
    baseline = fixture({ holders: [2] });
  const before = structuredClone(book);
  const result = read();
  expect(result.combined).toMatchObject({ minutes: 120, charge: 24000 });
  expect(result.comparisons.find((c) => c.job.endsWith("@5"))).toMatchObject({
    standalone: { minutes: 75, charge: 15000 },
    increment: 3000,
    extraMinutes: 15,
    added: ["injectors.holder@5"],
    covered: ["access", "return", "holder-close", "holder-test"],
  });
  expect(baseline.read(book)).toEqual(baseline.read());
  expect(baseline.read().combined.charge).toBe(21000);
  expect(book).toEqual(before);
  const target = "task:injectors.holder@5";
  book.rates.push({
    ...book.rates[0],
    scope: graph.rateScope(target),
    target,
    hourlyMinor: 15000,
  });
  expect(read().combined).toMatchObject({ minutes: 120, charge: 24750 });
  expect(baseline.read(book)).toEqual(baseline.read());
  book.reviews[0].continuous = false;
  expect(read()).toMatchObject({
    combined: { minutes: 180, charge: 36750 },
    savings: 0,
  });
  expect(
    read()
      .combined.lines.filter((l) => l.task.id === "return")
      .map((l) => l.id),
  ).toEqual(["return#injectors.holder@2", "return#injectors.holder@5"]);
  book.reviews = [];
  expect(read()).toMatchObject({
    combined: { minutes: null, charge: null },
    savings: null,
    separate: { minutes: 180 },
  });
});
it("rejects crossed visits, changed evidence, removed positions, stale, conflicting or mixed rates", () => {
  const { book, graph, read } = fixture();
  for (const key of ["vehicle", "visit"]) {
    const changed = laborGraph(planService(scope), { ...ctx, [key]: "other" });
    expect(applicable(changed, book)).toEqual(emptyLabor());
  }
  const revised = laborGraph(planService(scope), {
    ...ctx,
    sites: { "injectors.holder@C2": { revision: "v2" } },
  });
  expect(applicable(revised, book).times.length).toBe(book.times.length - 1);
  const moved = fixture({ head: "heated" }).read(book);
  expect(moved.combined.minutes).toBeNull();
  expect(moved.combined.knownMinutes).toBe(90);
  expect(read({ ...book, rates: [] }).combined).toMatchObject({
    minutes: 120,
    charge: null,
  });
  const target = "task:injectors.holder@5",
    override = { ...book.rates[0], scope: graph.rateScope(target), target };
  for (const rates of [
    [...book.rates, ...book.rates],
    [...book.rates, { ...override, expires: "2026-01-13" }],
    [...book.rates, { ...override, currency: "JPY" }],
    [{ ...override, currency: "XXX" }],
  ]) {
    expect(read({ ...book, rates } as LaborBook).combined).toMatchObject({
      minutes: 120,
      charge: null,
    });
  }
  expect(
    read({ ...book, times: [...book.times, book.times[0]] }).combined.charge,
  ).toBeNull();
  expect(
    read({ ...book, times: book.times.slice(1) }).combined.knownMinutes,
  ).toBe(100);
});
it("counts covered work once, preserves skills, crew effort, nonbillable time, waiting and per-line half up rounding", () => {
  const { graph, book, read } = fixture({ holders: [] });
  const first = book.times[0];
  first.covers.push("drain");
  first.scope = graph.scopeFor(first.covers);
  expect(read().combined.charge).toBeNull();
  book.times.splice(1, 1);
  Object.assign(first, {
    crew: 2,
    minutes: 10,
    waiting: 7,
    equipped: false,
    qualified: false,
  });
  const r = read().combined;
  expect(r).toMatchObject({
    minutes: 42,
    billed: 42,
    waiting: 7,
    charge: 8400,
  });
  expect(r.resources.join()).toContain("Vinyl hose");
  expect(r.resources.join()).toContain("Demo technician");
  expect(r.lines[1].included).toBe("filter-review");
  first.billable = false;
  book.rates.push({
    ...book.rates[0],
    target: "skill:Demo technician",
    hourlyMinor: 30,
  });
  expect(read().combined).toMatchObject({
    minutes: 42,
    billed: 22,
    charge: 12,
  });
});
it("rejects missing, cyclic, duplicate and incompatible graph inputs", () => {
  for (const after of ["missing", "filter-test", "duplicate", "incompatible"]) {
    const plan = planService(scope);
    if (after === "duplicate") plan.tasks.push(plan.tasks[0]);
    else if (after === "incompatible") plan.configuration.head = "modified";
    else plan.tasks.find((t) => t.id === "filter-review")!.parents.push(after);
    expect(() => laborGraph(plan, ctx)).toThrow();
  }
});
it("keeps unsupported scopes incomplete even with synthetic time on every review", () => {
  for (const options of [
    { radiator: true },
    { intercooler: true },
    { transfer: "no" },
    { head: "modified" },
    { intakePipe: "changed" },
    { head: "unknown" },
  ] as ServiceInput[]) {
    const { book, graph, read } = fixture(options);
    book.times = graph.rows.map(({ task }) => ({
      ...book.times[0],
      covers: [task.id],
      scope: graph.scopeFor([task.id]),
    }));
    expect(read().combined.charge).toBeNull();
    expect(read().savings).toBeNull();
  }
});
it("shares only attributed nozzle portions with support and keeps timing, pump ends and leak checks", () => {
  const { book, graph, read } = fixture({ pump: "both" });
  for (const { task } of graph.rows.filter((r) => r.task.family === "pump"))
    book.times.push({
      ...book.times[0],
      covers: [task.id],
      scope: graph.scopeFor([task.id]),
    });
  const review = book.reviews[0];
  book.reviews.push({
    ...review,
    group: "identity",
    scope: graph.reviewScope("identity"),
  });
  expect(read().combined.charge).toBeNull();
  const nozzle = {
    ...review,
    group: "nozzles" as const,
    scope: graph.reviewScope("nozzles"),
    continuous: false,
  };
  book.reviews.push(nozzle);
  const base = read().combined;
  expect(base.charge).toBeGreaterThan(0);
  nozzle.continuous = true;
  nozzle.openMinutes = 20;
  nozzle.closeMinutes = 5;
  expect(read().combined.minutes).toBeNull();
  nozzle.openMinutes = 4;
  const r = read().combined;
  expect(r.minutes).toBe(base.minutes! - 9);
  for (const id of [
    "timing-before",
    "timing-after",
    "timing-validation",
    "pump-test",
    "holder-test",
  ])
    expect(r.lines.find((l) => l.id === id)?.minutes).toBeGreaterThan(0);
  expect(r.lines.find((l) => l.id === "reconnect")?.task.parents).toContain(
    "injectors.holder@5",
  );
});

it("finishes each reopened holder before the next and sequences separate pump identification", () => {
  const { read, book } = fixture({ pump: "both" });
  const { graph } = fixture({ pump: "both" });
  book.reviews[0].continuous = false;
  book.reviews.push({
    ...book.reviews[0],
    group: "identity",
    scope: graph.reviewScope("identity"),
  });
  const { lines } = read().combined;
  const ids = lines.map((l) => l.id);
  expect(ids.indexOf("holder-test#injectors.holder@2")).toBeLessThan(
    ids.indexOf("access#injectors.holder@5"),
  );
  expect(
    lines.find((l) => l.id === "holder-close#injectors.holder@2")?.task.parents,
  ).toEqual(["injectors.holder@2"]);
  expect(ids.indexOf("timing-validation")).toBeLessThan(
    ids.indexOf("pump-id#replace"),
  );
});

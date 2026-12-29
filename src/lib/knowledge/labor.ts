// Private, in-memory labor projection of one planService visit. No time guide or saved rates.
import { z } from "zod";
import { currencyCodes, siteKey, type Context } from "./sourcing";
import { type ServiceReview } from "./servicePlan";

type Task = ServiceReview["tasks"][number];
const ref = z.string().trim().min(1).max(240);
const stamp = z.iso.date();
const scope = z.string().min(1);
const count = z.int().min(1).max(60000);
const proof = {
  kind: z.enum(["shop", "licensed", "observed", "synthetic"]),
  source: ref,
  revision: ref,
  reviewer: ref,
  reviewed: stamp,
  reason: ref,
  scope,
};
export const timeSchema = z.strictObject({
  ...proof,
  covers: z.array(ref).min(1).max(30),
  minutes: count,
  crew: z.int().min(1).max(20),
  waiting: z.int().min(0).max(60000),
  billable: z.boolean(),
  skill: ref,
  qualified: z.boolean(),
  equipped: z.boolean(),
  resources: ref,
});
export const rateSchema = z.strictObject({
  ...proof,
  target: ref,
  currency: z.enum(currencyCodes),
  hourlyMinor: z.int().positive().max(100_000_000),
  effective: stamp,
  expires: stamp,
});
export const sharingSchema = z.strictObject({
  ...proof,
  group: z.enum(["holders", "nozzles", "identity", "intake"]),
  continuous: z.boolean(),
  openMinutes: z.int().nonnegative().max(60000),
  closeMinutes: z.int().nonnegative().max(60000),
});
export type TimeEntry = z.infer<typeof timeSchema>;
export type Rate = z.infer<typeof rateSchema>;
export type Sharing = z.infer<typeof sharingSchema>;
export type LaborBook = {
  times: TimeEntry[];
  rates: Rate[];
  reviews: Sharing[];
};
export const emptyLabor = (): LaborBook => ({
  times: [],
  rates: [],
  reviews: [],
});
const holderId = (n: number) => "injectors.holder@" + n;
const common = ["access", "return", "holder-close", "holder-test"];
const nozzleTasks = ["access", "pipes", "holder-close", "reconnect"];
const unique = <T>(a: T[]) => [...new Set(a)];
type Group = Sharing["group"];

function ordered(tasks: Task[]) {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  if (byId.size !== tasks.length) throw Error("Duplicate service step");
  const done = new Set<string>(),
    path = new Set<string>(),
    result: Task[] = [];
  function visit(id: string) {
    if (done.has(id)) return;
    if (path.has(id)) throw Error("Cyclic prerequisite at " + id);
    const task = byId.get(id);
    if (!task) throw Error("Missing prerequisite " + id);
    path.add(id);
    task.parents.forEach(visit);
    path.delete(id);
    done.add(id);
    result.push(task);
  }
  tasks.forEach((t) => visit(t.id));
  return result;
}

// Bind to the actual step, equipment branch, physical evidence and visit. Adding
// another cylinder changes the opening review but not C2's per-position time.
export function laborGraph(plan: ServiceReview, context: Context) {
  if (!context.vehicle || !context.visit)
    throw Error("Vehicle and visit required");
  const visit = JSON.stringify([
    plan.baseline,
    context.vehicle,
    context.visit,
    !!context.mismatch,
  ]);
  const tasks = ordered(plan.tasks),
    ids = new Set(tasks.map((t) => t.id));
  const holders = plan.selected.map(holderId);
  const pump = [
    ...(ids.has("timing-before") ? ["inspect"] : []),
    ...(ids.has("pump-mount") ? ["replace"] : []),
  ];
  const { intakePipe, head, transfer, acsd } = plan.configuration;
  if (
    holders.some((id) => !ids.has(id)) ||
    tasks.some(
      (t) => t.id.startsWith("injectors.holder@") && !holders.includes(t.id),
    ) ||
    (head === "modified" && ids.has("element")) ||
    (transfer === "no" && ids.has("switch")) ||
    (acsd === "no" && ids.has("cold"))
  )
    throw Error("Incompatible equipment and task list");
  const rows = tasks.map((task) => {
    const { id, family } = task;
    const jobs =
      family === "holder"
        ? common.includes(id)
          ? holders
          : [id]
        : family === "pump"
          ? id === "pump-id"
            ? pump
            : [
                ["timing-before", "timing-validation"].includes(id)
                  ? "inspect"
                  : "replace",
              ]
          : [family];
    if (!jobs.length) throw Error("No contributing job for " + id);
    const sites = plan.slots.filter((s) => s.owners.includes(id));
    const equipment = {
      holder: intakePipe,
      filter: [head, transfer],
      pump: acsd,
      radiator: plan.holds["cooler-fit"]?.reason,
      intercooler: [
        plan.holds["charge-fit"]?.reason,
        plan.chargeKit,
        intakePipe,
      ],
    }[family];
    const binding = [
      visit,
      id,
      equipment,
      task.sources,
      task.targets,
      task.tools,
      task.materials,
      sites.map((s) => [s.id, s.rule, context.sites?.[siteKey(s)]]),
    ];
    return { task, jobs, sites, binding };
  });
  const jobs = unique(rows.flatMap((r) => r.jobs));
  const groups: Group[] = [];
  if (holders.length && plan.study) groups.push("intake");
  if (holders.length > 1) groups.push("holders");
  if (holders.length && pump.includes("replace")) groups.push("nozzles");
  if (pump.length === 2) groups.push("identity");
  const scopeFor = (keys: string[]) =>
    JSON.stringify(
      [...keys].sort().map((key) => {
        const row = rows.find((r) => r.task.id === key);
        if (!row) throw Error("Unknown labor task");
        return row.binding;
      }),
    );
  const rateScope = (target: string) =>
    target.startsWith("task:") ? scopeFor([target.slice(5)]) : visit;
  const reviewScope = (group: Group) =>
    scopeFor(
      group === "intake"
        ? ["access", "holder-close", "charge-open", "charge-close", ...holders]
        : group === "identity"
          ? ["pump-id", "timing-before", "pump-mount"]
          : group === "holders"
            ? [...common, ...holders]
            : [...nozzleTasks, ...holders],
    );
  return {
    plan,
    visit,
    jobs,
    rows,
    groups,
    scopeFor,
    rateScope,
    reviewScope,
    mismatch: !!context.mismatch,
  };
}
export type LaborGraph = ReturnType<typeof laborGraph>;

// Discard withdrawn branches before they can reappear, including vehicle switches.
export function applicable(graph: LaborGraph, book: LaborBook): LaborBook {
  const known = (id: string) => graph.rows.some((r) => r.task.id === id);
  return {
    times: book.times.filter(
      (t) => t.covers.every(known) && t.scope === graph.scopeFor(t.covers),
    ),
    rates: book.rates.filter(
      (r) =>
        (!r.target.startsWith("task:") || known(r.target.slice(5))) &&
        r.scope === graph.rateScope(r.target),
    ),
    reviews: book.reviews.filter(
      (r) =>
        graph.groups.includes(r.group) &&
        r.scope === graph.reviewScope(r.group),
    ),
  };
}

export function estimateLabor(
  g: LaborGraph,
  raw: LaborBook,
  date: string,
  asOf = date,
) {
  stamp.parse(asOf);
  stamp.parse(date);
  const book = applicable(g, raw);
  const { plan } = g;
  const { head, transfer, intakePipe, acsd } = plan.configuration;
  const allowed = (entry: { reviewed: string }) => entry.reviewed <= date;
  function terms(group: Group) {
    const found = book.reviews.filter((r) => r.group === group);
    if (found.length !== 1) return;
    const parsed = sharingSchema.safeParse(found[0]);
    if (parsed.success && allowed(parsed.data)) return parsed.data;
  }
  const opening = terms("holders"),
    identity = terms("identity"),
    nozzles = terms("nozzles");
  const claims = (id: string) =>
    book.times.filter((t) => t.covers.includes(id));
  const findRate = (id: string, skill: string) => {
    for (const target of ["task:" + id, "skill:" + skill, "shop"]) {
      const rates = book.rates.filter((r) => r.target === target);
      if (!rates.length) continue;
      if (rates.length !== 1) return "Conflicting rates for " + target;
      const parsed = rateSchema.safeParse(rates[0]);
      if (!parsed.success)
        return "Invalid rate or unsupported currency for " + target;
      const r = parsed.data;
      return !allowed(r) || date < r.effective || date > r.expires
        ? "Rate outside review or effective dates for " + target
        : r;
    }
    return "Enter a current hourly rate";
  };
  const evidence = g.rows.map((row) => {
    const { task, jobs } = row,
      id = task.id;
    const entries = claims(id);
    const parsed = timeSchema.safeParse(entries[0]);
    let issue: string | undefined;
    if ((id === "proposal" && !plan.study) || id === "radiator")
      issue = plan.holds[id].reason;
    else if (!entries.length) issue = "Enter supported time";
    else if (entries.length !== 1) issue = "Conflicting time evidence";
    else if (!parsed.success || !allowed(parsed.data))
      issue = "Invalid or future time evidence";
    else {
      const covers = parsed.data.covers;
      if (
        unique(covers).length !== covers.length ||
        covers.some((key) => {
          const peer = g.rows.find((r) => r.task.id === key)!;
          return (
            claims(key).length !== 1 ||
            peer.jobs.join() !== jobs.join() ||
            key === "radiator" ||
            (key === "proposal" && !plan.study)
          );
        })
      )
        issue = "Overlapping or incompatible covered tasks";
    }
    const entry = issue ? undefined : parsed.data;
    const rate = entry?.billable
      ? findRate(entry.covers[0], entry.skill)
      : undefined;
    return { ...row, entry, issue, rate };
  });

  function run(jobs: string[]) {
    const holds: string[] = [],
      resources: string[] = [];
    const includes = (key: string) => jobs.includes(key);
    const cylinders = jobs.filter((j) => j.startsWith("injectors.holder@"));
    const overlap = cylinders.length > 0 && includes("replace");
    let union = overlap && nozzles?.continuous;
    if (!jobs.length) holds.push("Select work in Scope");
    if (g.mismatch) holds.push("Resolve vehicle applicability");
    if (cylinders.length && intakePipe !== "original")
      holds.push("Verify intake layout and refit");
    if (
      includes("filter") &&
      (!["standard", "heated"].includes(head) || transfer !== "yes")
    )
      holds.push("Resolve head and switch procedure");
    if (
      jobs.some((j) => j === "replace" || j === "inspect") &&
      acsd === "unknown"
    )
      holds.push("Resolve pump cold advance equipment");
    if (overlap && !nozzles)
      holds.push("Review six nozzle ends together or separately");
    if (union && nozzles) {
      const single = (id: string) => {
        const e = evidence.find((r) => r.task.id === id)?.entry;
        return e?.covers.length === 1 ? e.minutes : 0;
      };
      const { openMinutes: o, closeMinutes: c } = nozzles;
      if (
        (cylinders.length > 1 && !opening?.continuous) ||
        !o ||
        !c ||
        o >= Math.min(single("pipes"), single("access")) ||
        c >= Math.min(single("reconnect"), single("holder-close"))
      ) {
        union = false;
        holds.push(
          "Isolate supported opening and closing minutes within both scopes, retaining pump ends and separate checks",
        );
      }
    }
    const intake = terms("intake");
    let shareIntake = false;
    if (includes("intercooler") && plan.study) {
      if (plan.holds["intake-layout"]) holds.push(plan.holds["intake-layout"].reason);
      if (plan.holds["intake-overlap"] || plan.holds["front-overlap"])
        holds.push("Review changed intake hardware, refit and cooling access.");
      if (cylinders.length && !intake)
        holds.push("Review separate or shared intake access and closure.");
      if (cylinders.length && intake?.continuous) {
        const single = (id: string) => {
          const t = evidence.find((r) => r.task.id === id)?.entry;
          return t?.covers.length === 1 && t.crew === 1 && t.billable
            ? t.minutes
            : 0;
        };
        const { openMinutes: o, closeMinutes: c } = intake;
        if (
          (cylinders.length > 1 && !opening?.continuous) ||
          !o ||
          !c ||
          o + (union ? nozzles!.openMinutes : 0) > single("access") ||
          c + (union ? nozzles!.closeMinutes : 0) > single("holder-close") ||
          o > single("charge-open") ||
          c > single("charge-close")
        )
          holds.push(
            "Isolate attributable charge opening and closing minutes in both jobs.",
          );
        else shareIntake = true;
      }
    }
    const rows = evidence.filter((r) => r.jobs.some(includes));
    const sequence = ordered(
      rows.map((r) => {
        const { task } = r;
        const parents = task.parents.filter((id) =>
          rows.some((t) => t.task.id === id),
        );
        // When comparing replacement alone, identity replaces the prior inspection.
        if (task.parents.includes("timing-validation") && !includes("inspect"))
          parents.push("pump-id");
        if (shareIntake) {
          if (task.id === "charge-open") parents.push("access");
          if (task.id === "charge-close") parents.push(...cylinders);
          if (task.id === "holder-close") parents.push("charge-close");
        }
        if (union) {
          if (task.id === "pipes") parents.push("access");
          if (task.id === "reconnect") parents.push(...cylinders);
          if (task.id === "holder-close") parents.push("reconnect");
          if (task.id === "pump-test") parents.push("holder-close");
        }
        return { ...task, parents: unique(parents) };
      }),
    );
    const lines = sequence.flatMap((task) => {
      const row = rows.find((r) => r.task.id === task.id)!;
      const { entry, rate } = row;
      const owners = row.jobs.filter(includes);
      const review = task.id === "pump-id" ? identity : opening;
      const separate = owners.length > 1 && review?.continuous === false;
      const shared = owners.length > 1 && review?.continuous === true;
      return (separate ? owners.map((j) => [j]) : [owners]).map(
        (contributors) => {
          const issue =
            owners.length > 1 && !review
              ? "Confirm continuous work or separate openings"
              : row.issue;
          const time = issue ? undefined : entry;
          const included = time && time.covers[0] !== task.id;
          const deduction =
            shareIntake && task.id === "charge-open"
              ? intake!.openMinutes
              : shareIntake && task.id === "charge-close"
                ? intake!.closeMinutes
                : union && nozzles
                  ? task.id === "pipes"
                    ? nozzles.openMinutes
                    : task.id === "reconnect"
                      ? nozzles.closeMinutes
                      : 0
                  : 0;
          const minutes = time
            ? included
              ? 0
              : (time.minutes - deduction) * time.crew
            : null;
          const billed = time?.billable ? minutes : time ? 0 : null;
          // Retain the selected rate as evidence of expiry, never as a charge.
          const price =
            time && !included && typeof rate === "object" ? rate : undefined;
          const outsideIssueDate =
            price && (asOf < price.effective || asOf > price.expires);
          const blocking =
            issue ||
            (!included && typeof rate === "string" ? rate : undefined) ||
            (outsideIssueDate ? "Rate outside issue date" : undefined);
          if (time && !time.qualified)
            resources.push(
              task.title + " · verify " + time.crew + " × " + time.skill,
            );
          if (time && !time.equipped)
            resources.push(
              task.title +
                " · confirm " +
                [...task.tools, time.resources].join(", "),
            );
          // Round each occurrence once, half up to the currency's minor unit.
          const charge =
            billed === 0
              ? 0
              : billed === null || !price || outsideIssueDate
                ? null
                : Math.floor((price.hourlyMinor * billed + 30) / 60);
          return {
            id: task.id + (separate ? "#" + contributors[0] : ""),
            task,
            contributors,
            shared,
            entry: time,
            included: included ? time!.covers[0] : undefined,
            deduction,
            minutes,
            billed,
            waiting: included ? 0 : time?.waiting,
            rate: price,
            charge,
            blocking,
          };
        },
      );
    });
    // Independent openings each finish before the next begins. Preserve
    // dependency order within each occurrence and between unrelated families.
    if (cylinders.length > 1 && opening?.continuous === false) {
      const order = (line: (typeof lines)[number]) =>
        line.task.family === "holder"
          ? cylinders.indexOf(line.contributors[0])
          : cylinders.length;
      lines.sort((a, b) => order(a) - order(b));
      for (const line of lines)
        if (line.task.id === "holder-close")
          line.task = { ...line.task, parents: [...line.contributors] };
    }
    if (
      includes("inspect") &&
      includes("replace") &&
      identity?.continuous === false
    ) {
      const i = lines.findIndex((l) => l.id === "pump-id#replace");
      const [second] = lines.splice(i, 1);
      lines.splice(
        lines.findIndex((l) => l.id === "timing-validation") + 1,
        0,
        second,
      );
    }
    const partial: Partial<Record<Rate["currency"], number>> = {};
    for (const l of lines)
      if (l.rate && l.charge !== null)
        partial[l.rate.currency] = (partial[l.rate.currency] ?? 0) + l.charge;
    const currencies = Object.keys(partial) as Rate["currency"][];
    const timeKnown = !holds.length && lines.every((l) => l.minutes !== null);
    const knownMinutes = lines.reduce((s, l) => s + (l.minutes ?? 0), 0);
    if (currencies.length > 1)
      holds.push("Mixed currencies · compare separately");
    const complete =
      timeKnown && !holds.length && lines.every((l) => l.charge !== null);
    const sum = (field: "waiting" | "billed" | "charge") =>
      lines.reduce((s, l) => s + (l[field] ?? 0), 0);
    return {
      jobs,
      lines,
      holds,
      resources,
      partial,
      knownMinutes,
      minutes: timeKnown ? knownMinutes : null,
      waiting: timeKnown ? sum("waiting") : null,
      billed: timeKnown ? sum("billed") : null,
      currency: currencies.length === 1 ? currencies[0] : null,
      charge: complete ? sum("charge") : null,
    };
  }
  const combined = run(g.jobs);
  const comparisons = g.jobs.map((job) => {
    const standalone = run([job]),
      base = run(g.jobs.filter((j) => j !== job));
    const only = g.jobs.length === 1;
    const difference = (key: "minutes" | "charge") => {
      const n = combined[key],
        b = only ? 0 : base[key];
      return n === null || b === null ? null : n - b;
    };
    return {
      job,
      standalone,
      increment: difference("charge"),
      extraMinutes: difference("minutes"),
      added: combined.lines
        .filter((l) => l.contributors.includes(job) && !l.shared)
        .map((l) => l.id),
      covered: combined.lines
        .filter((l) => l.contributors.includes(job) && l.shared)
        .map((l) => l.id),
    };
  });
  const separate = (key: "minutes" | "charge") =>
    !g.jobs.length ||
    comparisons.some((c) => c.standalone[key] === null) ||
    (key === "charge" &&
      unique(comparisons.map((c) => c.standalone.currency).filter(Boolean))
        .length > 1)
      ? null
      : comparisons.reduce((s, c) => s + c.standalone[key]!, 0);
  const charge = separate("charge"),
    minutes = separate("minutes");
  return {
    combined,
    comparisons,
    separate: { minutes, charge },
    savings:
      charge === null || combined.charge === null
        ? null
        : charge - combined.charge,
    savedMinutes:
      minutes === null || combined.minutes === null
        ? null
        : minutes - combined.minutes,
    serviceReady: false,
    orderable: false,
    calibrationReady: false,
  } as const;
}

// Only used in the isolated teaching view and deterministic tests. No example
// evidence is merged into the private book or applied to vehicle records.
export function laborExercise(g: LaborGraph, date: string): LaborBook {
  const fixture = {
    kind: "synthetic" as const,
    source: "Fictional labor exercise",
    revision: "3C.1",
    reviewer: "Training",
    reviewed: date,
    reason: "Arithmetic example only",
  };
  const minutes: Record<string, number> = {
    access: 20,
    return: 10,
    "holder-close": 20,
    "holder-test": 10,
    "filter-review": 3,
    drain: 5,
    element: 7,
    switch: 5,
    "filter-close": 6,
    "filter-test": 4,
  };
  const times: TimeEntry[] = [];
  const { intakePipe, head, transfer } = g.plan.configuration;
  for (const {
    task: { id, family },
  } of g.rows) {
    if (
      (family === "holder" && intakePipe === "original") ||
      (family === "filter" && head === "standard" && transfer === "yes")
    ) {
      times.push({
        ...fixture,
        scope: g.scopeFor([id]),
        covers: [id],
        minutes: minutes[id] ?? (id.startsWith("injectors.holder@") ? 15 : 0),
        crew: 1,
        waiting: 0,
        billable: true,
        skill: "Demo technician",
        qualified: true,
        equipped: true,
        resources: "Simulated tools",
      });
    }
  }
  return {
    times,
    rates: [
      {
        ...fixture,
        scope: g.visit,
        target: "shop",
        effective: date,
        expires: date,
        currency: "USD",
        hourlyMinor: 12000,
      },
    ],
    reviews:
      g.groups.includes("holders") && intakePipe === "original"
        ? [
            {
              ...fixture,
              scope: g.reviewScope("holders"),
              group: "holders",
              continuous: true,
              openMinutes: 0,
              closeMinutes: 0,
            },
          ]
        : [],
  };
}

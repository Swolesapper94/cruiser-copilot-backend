// A route is a proposal. Private measurements remain outside customerDraft.
import { reviewKit, topSku, matchesStudy } from "./intercooler";
import { z } from "zod";
import { compareVisit, estimateVisit, pinVisit, type Visit } from "./estimate";
import type { ServiceInput } from "./servicePlan";

export type Route = NonNullable<ServiceInput["chargeRoute"]>;
const metrics = [
  { key: "power", label: "Power", unit: "hp" },
  { key: "torque", label: "Torque", unit: "N·m" },
  { key: "flow", label: "Air mass flow", unit: "g/s" },
] as const;
type Metric = (typeof metrics)[number]["key"];
type Basis = {
  configuration: string;
  kind: "observed" | "fictional";
  kitRevision: string;
};
export type Bench = Basis & {
  route: "baseline" | "front" | "top";
  date: string;
  through: string;
  source: string;
  method: string;
  rpm: number;
  load: string;
  conditions: string;
  readings: Partial<
    Record<Metric, { value: number; unit: string; point: string }>
  >;
};
const day = z.iso.date();

export function compareBench(
  route: Route,
  asOf: string,
  basis?: Basis,
  before?: Bench,
  after?: Bench,
) {
  function mismatch() {
    if (route === "unknown") return "Choose a mount to check for paired tests.";
    if (!basis?.configuration.trim() || !basis.kitRevision.trim())
      return "Missing configuration and kit revision for paired measurements.";
    if (
      !before ||
      !after ||
      before.route !== "baseline" ||
      after.route !== route
    )
      return "No paired baseline and " + route + "-mount test.";
    if (before.kitRevision !== "" || after.kitRevision !== basis.kitRevision)
      return "Kit revision does not match.";
    for (const b of [before, after]) {
      if (b.configuration !== basis.configuration || b.kind !== basis.kind)
        return "Configuration or evidence type differs.";
      if (
        ![asOf, b.date, b.through].every((d) => day.safeParse(d).success) ||
        b.date > asOf ||
        b.through < asOf
      )
        return "Test dates are missing, stale or outside the review window.";
      if (!Number.isFinite(b.rpm) || b.rpm <= 0) return "Missing test speed.";
    }
    for (const field of [
      "source",
      "date",
      "rpm",
      "load",
      "method",
      "conditions",
    ] as const)
      if (!String(before[field] ?? "").trim() || before[field] !== after[field])
        return "Missing or unmatched test " + field + ".";
  }
  const issue = mismatch();
  return metrics.map((metric) => {
    const a = before?.readings[metric.key],
      b = after?.readings[metric.key];
    const unknown = (reason: string) => ({ ...metric, reason, pair: null });
    if (issue) return unknown(issue);
    if (
      !a ||
      !b ||
      ![a.value, b.value].every((n) => Number.isFinite(n) && n >= 0)
    )
      return unknown("Missing paired readings.");
    if (a.unit !== metric.unit || b.unit !== metric.unit)
      return unknown("Measurement units differ.");
    if (!a.point?.trim() || a.point !== b.point)
      return unknown("Missing or unmatched measurement point.");
    return {
      ...metric,
      reason: null,
      pair: {
        before: a.value,
        after: b.value,
        change: b.value - a.value,
        point: a.point,
      },
    };
  });
}

// Use an ephemeral comparison of B with its proposed edit. Never read or
// reprice the user's A. A held proposal has no billable kit or install time.
export function previewUpgrade(live: Visit, proposed: Visit, now: string) {
  if (
    !proposed.work.intercooler ||
    live.context.vehicle !== proposed.context.vehicle ||
    live.context.visit !== proposed.context.visit ||
    live.synthetic !== proposed.synthetic
  )
    throw Error("Expected a proposal in this visit");
  const { graph, summary } = estimateVisit(proposed, now);
  const plan = graph.plan;
  const holds = Object.values(plan.holds).filter(
    (h) => h.family === "intercooler",
  );
  // Browsing before selecting any service is valid. An empty visit
  // cannot be pinned and supplies no basis for a signed difference.
  const comparison = estimateVisit(live, now).summary.jobs.length
    ? compareVisit(pinVisit(live, 1, now), summary, now, proposed)
    : null;
  const route = proposed.work.chargeRoute ?? "unknown";
  const targets =
    plan.tasks.find((s) => s.id === "charge-route")?.targets ?? [];
  const priced = !plan.holds.proposal && summary.priced && !summary.expired;
  return {
    route,
    targets,
    holds,
    conflicts: comparison?.conflicts ?? [],
    subtotal: plan.study ? summary : null,
    installed: priced ? summary : null,
    delta: priced && comparison?.valid ? comparison.delta : null,
  };
}

// Pricing, clearance and measured results are independent claims. Bind a run
// to the current, privately reviewed installation study, never to a route alone.
export function kitBench(v: Visit, now: string) {
  const study = reviewKit(v.work.chargeKit);
  if (
    !study?.measurements ||
    study.sku !== topSku ||
    v.synthetic ||
    v.context.mismatch ||
    !v.work.intercooler ||
    v.work.chargeRoute !== "top" ||
    v.work.intakePipe !== "original" ||
    study.intake !== "retain" ||
    ![v.selection.date, now].every(
      (d) =>
        day.safeParse(d).success && d >= study.reviewed && d <= study.expires,
    ) ||
    !matchesStudy(study, v.packet.chargeStudy)
  )
    return;
  return {
    basis: {
      configuration: study.configuration,
      kitRevision: study.revision,
      kind: "observed" as const,
    },
    ...study.measurements,
  };
}

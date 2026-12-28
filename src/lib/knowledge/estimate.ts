import { demoSku, matchesStudy } from "./intercooler";
// A private visit is the only input. Only customerDraft may cross the print boundary.
import { z } from "zod";
import { planService, type ServiceInput } from "./servicePlan";
import {
  sourceVisit,
  installationHold,
  minor,
  currencyCodes,
  type Packet,
  type Selection,
  type Context,
  type Draft,
} from "./sourcing";
import { laborGraph, applicable, estimateLabor, type LaborBook } from "./labor";

const ref = z.string().trim().min(1).max(200);
const day = z.iso.date();
const currency = z.enum(currencyCodes);
const evidence = {
  source: ref,
  revision: ref,
  reviewer: ref,
  effective: day,
  expires: day,
  currency,
};
const treatment = z.enum(["amount", "excluded"]);
const saleSchema = z.strictObject({
  ...evidence,
  mode: z.enum(["sell", "included", "waived"]),
  unit: z.enum(["each", "pack"]),
  extras: z.enum(["", "retain", "include", "bill"]),
  price: z.string(),
  reason: z.string().trim().max(200),
});
const policySchema = z.strictObject({
  ...evidence,
  freight: z.enum(["absorb", "pass"]),
  feeMode: treatment,
  fee: z.string(),
  discountMode: treatment,
  discount: z.string(),
  taxMode: treatment,
  taxBps: z.string(),
  basis: ref,
  laborOnly: z.boolean(),
});
type Fields<T> = { [K in keyof T]: T[K] extends boolean ? boolean : string };
export type Sale = Fields<z.infer<typeof saleSchema>>;
export type Policy = Fields<z.infer<typeof policySchema>>;
export type Pricing = { policy: Policy; prices: Record<string, Sale> };
export type Visit = {
  work: ServiceInput;
  context: Context;
  packet: Packet;
  selection: Selection;
  book: LaborBook;
  pricing: Pricing;
  synthetic: boolean;
};
const blank = {
  source: "",
  revision: "",
  reviewer: "",
  effective: "",
  expires: "",
  currency: "",
};
export const emptyPricing = (): Pricing => ({
  policy: {
    ...blank,
    freight: "",
    feeMode: "",
    fee: "",
    discountMode: "",
    discount: "",
    taxMode: "",
    taxBps: "",
    basis: "",
    laborOnly: false,
  },
  prices: {},
});
export const emptySale = (): Sale => ({
  ...blank,
  mode: "",
  unit: "",
  extras: "",
  price: "",
  reason: "",
});
type Money = z.infer<typeof currency>;
type Where = "Scope" | "Parts" | "Labor" | "Estimate";
type Gap = { section: Where; reason: string };
const key = (v: unknown) => JSON.stringify(v);
const unique = <T>(v: T[]) => [...new Set(v)];
export const jobName = (id: string) => {
  const c = /^injectors\.holder@([1-6])$/.exec(id);
  if (c) return "Injector holder C" + c[1];
  switch (id) {
    case "filter":
      return "Fuel filter service";
    case "inspect":
      return "Pump inspection and timing check";
    case "replace":
      return "Pump replacement and final timing check";
    case "radiator":
      return "Radiator replacement";
    case "intercooler":
      return "Intercooler proposal";
    default:
      throw Error("Unrecognized service operation");
  }
};
const parseMoney = (input: string, c: Money) => {
  try {
    return minor(input, c);
  } catch {
    return null;
  }
};
function lineBasis(v: Visit, d: Draft, line: Draft["lines"][number]) {
  const kit = line.bundle
    ? d.kitResults.find((k) => k.part === line.part.id)
    : undefined;
  const sites = d.sites.filter(
    (s) =>
      line.origins.includes(s.id) &&
      (kit ? s.coveredBy === kit.part : !s.coveredBy),
  );
  const jobs = unique(sites.flatMap((s) => s.slot.owners));
  const scope = key([
    v.context.vehicle,
    v.context.visit,
    !!v.context.mismatch,
    line.part,
    line.bundle,
    ...(sites.some((s) => s.slot.owners.includes("proposal"))
      ? [v.work.chargeKit]
      : []),
    line.loose,
    kit && v.packet.kits.find((k) => k.part === kit.part),
    line.selected?.offer,
    sites.map((s) => [
      s.id,
      s.equipment,
      s.slot.rule,
      s.fit.selected,
      v.packet.parts.find((p) => p.id === s.fit.selected),
      s.review?.decision,
      v.context.sites?.[s.id],
      v.packet.applications
        .filter(
          (a) => a.target === s.slot.target && a.places.includes(s.slot.place),
        )
        .map((a) => [
          a,
          [a.part, ...a.links.flatMap((l) => [l.from, l.to])].map((id) =>
            v.packet.parts.find((p) => p.id === id),
          ),
        ]),
    ]),
  ]);
  const title = unique(sites.map((s) => s.slot.title)).join(", ");
  return {
    scope,
    jobs,
    title: kit ? "Kit · " + title : title,
    places: sites.map((s) => s.slot.place),
    ids: sites.map((s) => s.id),
    covered: line.covered,
    part: line.part,
    kit: !!kit,
    required: line.loose,
    packs: line.selected?.packs,
    pack: line.selected?.offer.pack,
    spare: line.selected?.spare ?? 0,
    extras: kit?.extras ?? [],
  };
}
export function estimateVisit(input: Visit, asOf: string) {
  const { work, context, packet, selection, pricing, synthetic } = input;
  const scope = planService(work);
  const study = scope.study;
  // Withdraw dependent rows when the imported revision or dated review changes.
  const plan =
    study &&
    (!matchesStudy(study, packet.chargeStudy) ||
      (study.sku === demoSku) !== synthetic ||
      [asOf, selection.date].some(
        (d) => d < study.reviewed || d > study.expires,
      ))
      ? planService({ ...work, chargeKit: undefined })
      : scope;
  const draft = sourceVisit(plan, packet, selection, context, asOf);
  const graph = laborGraph(plan, context);
  const book = applicable(graph, input.book);
  const labor = estimateLabor(graph, book, draft.date, asOf);
  const combined = labor.combined;
  const errors: Gap[] = [];
  function hold(section: Where, reason: string) {
    errors.push({ section, reason });
  }
  const date = draft.date;
  const now = day.parse(asOf);
  if (!synthetic && date > now)
    hold("Parts", "Choose a pricing date supported by current observations.");
  const expiries: string[] = [];
  if (study) {
    expiries.push(study.expires);
    if (!plan.study)
      hold(
        "Parts",
        "Refresh the reviewed kit packet and reselect its revision.",
      );
    if ((study.sku === demoSku) !== synthetic)
      hold("Scope", "Keep exercise evidence separate from shop work.");
  }
  const code = currency.safeParse(pricing.policy.currency).data ?? null;
  const current = (start: string, end: string) =>
    start <= date && date <= end && start <= now && now <= end;
  if (
    !synthetic &&
    [...book.times, ...book.rates, ...book.reviews].some(
      (r) => r.reviewed > now,
    )
  )
    hold("Labor", "Review dates cannot be in the future.");
  if (!plan.tasks.length) hold("Scope", "Select service work first.");
  if (!context.visit || !context.vehicle || context.mismatch)
    hold("Scope", "Verify the vehicle and configuration.");
  if (
    !synthetic &&
    [...book.times, ...book.rates, ...book.reviews].some(
      (r) => r.kind === "synthetic",
    )
  )
    hold("Labor", "Remove exercise evidence from the private visit.");
  const policy = policySchema.safeParse(pricing.policy);
  const p = policy.data;
  if (!p)
    hold(
      "Estimate",
      "Complete the pricing policy, dates, reviewer, basis and all charge treatments.",
    );
  else {
    expiries.push(p.expires);
    if (!current(p.effective, p.expires))
      hold(
        "Estimate",
        "Review policy validity for both the pricing and issue dates.",
      );
  }
  // A directed substitution authorizes a sourcing choice, not equal labor.
  for (const { fit, slot } of draft.sites) {
    if (!fit.selected || !fit.match) continue;
    const missing = installationHold(
      fit.match,
      packet.parts.find((p) => p.id === fit.selected)!,
    );
    if (missing) hold("Parts", slot.place + " · " + missing);
  }
  const demand = draft.sites.filter((s) => s.kind === "required").length;
  const laborOnly = !!(
    p?.laborOnly &&
    !demand &&
    combined.jobs.length === 1 &&
    combined.jobs[0] === "inspect" &&
    draft.sites.some(
      (s) => s.review?.mode === "opened" && s.kind === "excluded",
    )
  );
  for (const reason of draft.reasons)
    if (!(laborOnly && reason === "No substantiated replacement demand."))
      hold("Parts", reason);
  if (!demand && !laborOnly && plan.tasks.length)
    hold(
      "Estimate",
      "Confirm inspection-only labor after resolving all component decisions. No parts demand has been proven.",
    );
  if (p?.laborOnly && demand)
    hold(
      "Estimate",
      "Remove the labor-only confirmation. This visit requires parts.",
    );
  if (!draft.landed && !laborOnly)
    hold(
      "Parts",
      "Finish the physical decisions, fitment, offers and shipment costs.",
    );
  if (draft.landed && code && draft.landed.currency !== code)
    hold("Parts", "Use a common currency for purchasing and selling.");
  if (combined.currency && code && combined.currency !== code)
    hold("Labor", "Use the customer currency for labor.");
  for (const h of combined.holds) hold("Labor", h);
  for (const l of combined.lines) {
    if (l.blocking) hold("Labor", l.task.title + " · " + l.blocking);
    if (l.rate) {
      expiries.push(l.rate.expires);
      if (!current(l.rate.effective, l.rate.expires))
        hold("Labor", l.task.title + " · Rate outside validity.");
    }
  }
  if (combined.charge === null)
    hold(
      "Labor",
      "Resolve missing times, rate evidence and shared work before totaling.",
    );
  const lines = draft.lines
    .filter((l) => l.loose > 0)
    .map((l) => {
      const item = lineBasis(input, draft, l);
      const raw = pricing.prices[item.scope];
      const sale = saleSchema.safeParse(raw).data;
      const q = l.selected;
      if (q?.offer.validThrough) {
        expiries.push(q.offer.validThrough);
        if (!current(q.offer.observed, q.offer.validThrough))
          hold("Parts", item.title + " · Check offer dates.");
      }
      let reason = "";
      let quantity = item.required;
      let unitMinor: number | null = null;
      if (!sale)
        reason =
          "Enter a selling price or documented inclusion, unit, currency, source, revision, reviewer and dates.";
      else {
        expiries.push(sale.expires);
        if (!current(sale.effective, sale.expires))
          reason = "Renew selling price evidence.";
        else if (sale.currency !== code) reason = "Match the policy currency.";
        else if (!q || l.hold)
          reason = "Select a valid offer in Parts to confirm the pack size.";
        else if (
          (item.spare || item.extras.length) &&
          (!sale.extras || !sale.reason)
        )
          reason = "Document who keeps or pays for surplus.";
        else if (item.extras.length && sale.extras === "bill")
          reason = "Kit contents cannot be billed separately.";
        else if (sale.unit === "pack" && item.spare && sale.extras !== "bill")
          reason =
            "Use individual units or document charging for the full packs.";
        else if (
          sale.mode !== "sell" &&
          (!sale.reason || sale.price.trim() || sale.extras === "bill")
        )
          reason = "Document inclusion or waiver without a separate price.";
        else {
          quantity =
            sale.unit === "pack"
              ? q.packs
              : sale.extras === "bill"
                ? q.supplied
                : l.loose;
          unitMinor =
            sale.mode === "sell" ? parseMoney(sale.price, sale.currency) : 0;
          if (unitMinor === null || (sale.mode === "sell" && !unitMinor))
            reason =
              "Enter a positive price in the currency precision or document a waiver.";
        }
      }
      const amount = unitMinor === null ? null : unitMinor * quantity;
      if (
        amount !== null &&
        (!Number.isSafeInteger(amount) || amount > 1_000_000_000_000)
      )
        reason = "Line exceeds the supported amount.";
      if (reason)
        hold(
          "Estimate",
          item.title + " · " + item.places.join(", ") + " · " + reason,
        );
      return {
        ...item,
        quantity,
        unit: sale?.unit,
        mode: sale?.mode,
        unitMinor,
        amount: reason ? null : amount,
        reason,
      };
    });
  const known = lines.reduce((n, l) => n + (l.amount ?? 0), 0);
  const parts =
    lines.every((l) => l.amount !== null) && (draft.landed || laborOnly) && code
      ? known
      : null;
  const freight =
    p?.freight === "pass"
      ? draft.landed || laborOnly
        ? draft.deliveries.reduce((s, d) => s + d.freight!, 0)
        : null
      : p
        ? 0
        : null;
  function adjustment(mode: string, value: string) {
    if (mode === "excluded") return value.trim() ? null : 0;
    return code ? parseMoney(value, code) : null;
  }
  const fee = p ? adjustment(p.feeMode, p.fee) : null;
  const discount = p ? adjustment(p.discountMode, p.discount) : null;
  const taxBps = !p
    ? null
    : p.taxMode === "excluded"
      ? !p.taxBps.trim()
        ? 0
        : null
      : /^\d{1,5}$/.test(p.taxBps) && +p.taxBps <= 10000
        ? +p.taxBps
        : null;
  if (fee === null || discount === null || taxBps === null)
    hold(
      "Estimate",
      "State each fee, discount and tax treatment. Enter exact amounts or explicitly exclude.",
    );
  // Supplier tax is never a customer tax. One half-up rounding of the net base.
  let tax: number | null = null,
    total: number | null = null;
  if (
    !errors.length &&
    parts !== null &&
    freight !== null &&
    fee !== null &&
    discount !== null &&
    taxBps !== null &&
    combined.charge !== null
  ) {
    const base = parts + combined.charge + freight + fee - discount;
    if (base < 0 || !Number.isSafeInteger(base))
      hold("Estimate", "Check the discount and supported amount.");
    else {
      tax = Number((BigInt(base) * BigInt(taxBps) + 5000n) / 10000n);
      if (!Number.isSafeInteger(base + tax))
        hold("Estimate", "Total exceeds the safe amount.");
      else total = base + tax;
    }
  }
  const expires = expiries.sort()[0] ?? null;
  const checks = Object.values(plan.holds).map((h) => h.reason);
  const available =
    laborOnly ||
    (!!demand &&
      lines.length > 0 &&
      !draft.sites.some((s) => s.note || s.fit.reason) &&
      draft.lines
        .filter((l) => l.loose)
        .every(
          (l) =>
            l.selected?.availability === "Available" &&
            l.selected.offer.leadDays !== null,
        ));
  const equipped =
    !!combined.lines.length && combined.lines.every((l) => l.entry?.equipped);
  const qualified =
    !!combined.lines.length && combined.lines.every((l) => l.entry?.qualified);
  return {
    draft,
    graph,
    book,
    labor,
    summary: {
      date,
      code,
      laborCode: combined.currency,
      landedCode: draft.landed?.currency,
      expires,
      expired: !!expires && (expires < now || expires < date),
      synthetic,
      jobs: combined.jobs,
      operations: graph.rows.map((r) => ({
        task: r.task.id,
        title: r.task.title,
        targets: r.task.targets,
        jobs: r.jobs,
        positions: r.sites.map((p) => p.id),
        configuration: plan.configuration,
      })),
      lines,
      units: demand,

      landed: draft.landed?.amount ?? (laborOnly ? 0 : null),
      laborOnly,
      known,
      parts,
      minutes: combined.minutes,
      knownMinutes: combined.knownMinutes,
      charge: combined.charge,
      freight,
      fee,
      discount,
      taxBps,
      tax,
      total,
      priced: total !== null,
      available,
      equipped,
      qualified,
      errors,
      checks,
      resources: combined.resources,
      serviceReady: false,
      calibrationReady: false,
      orderable: false,
      savedMinutes: labor.savedMinutes,
      savings: labor.savings,
      separate: labor.separate,
      shared: combined.lines
        .filter((l) => l.shared || l.deduction)
        .map((l) => l.task.title),
      comparisons: labor.comparisons.map((c) => ({
        job: c.job,
        alone: c.standalone.charge,
        increment: c.increment,
        minutes: c.extraMinutes,
      })),
      basis: {
        visit: key([context.vehicle, context.visit]),
        mismatch: !!context.mismatch,
        policy: key(pricing.policy),
        sites: draft.sites.map((s) => ({
          id: s.id,
          name: s.slot.title + " · " + s.slot.place,
          kind: s.kind,
          proof: key([
            s.equipment,
            context.sites?.[s.id],
            s.fit.selected,
            packet.parts.find((p) => p.id === s.fit.selected),
            s.review?.decision,
            packet.applications.filter(
              (a) =>
                a.target === s.slot.target && a.places.includes(s.slot.place),
            ),
          ]),
        })),
        rates: combined.lines.map((l) => ({
          id: l.task.id,
          rate: key(l.rate),
          time: key(l.entry),
        })),
        sharing: book.reviews.map((r) => ({ group: r.group, value: key(r) })),
        sales: lines.map((l) => ({
          id: l.part.id,
          sale: key(pricing.prices[l.scope]),
          offer: key([
            l.part,
            packet.offers.find((o) => o.id === selection.offers?.[l.part.id]),
            packet.kits.find((k) => k.part === l.part.id),
          ]),
        })),
      },
    },
  };
}
export type Estimate = ReturnType<typeof estimateVisit>["summary"];

function freeze<T>(input: T): T {
  if (input && typeof input === "object" && !Object.isFrozen(input)) {
    Object.freeze(input);
    for (const child of Object.values(input)) freeze(child);
  }
  return input;
}
export function pinVisit(v: Visit, revision: number, asOf: string) {
  const copy = structuredClone(v);
  const { summary, book } = estimateVisit(copy, asOf);
  if (!summary.jobs.length) throw Error("Select work before pinning.");
  copy.book = book;
  return freeze({
    revision: z.int().positive().parse(revision),
    input: copy,
    summary,
  });
}
export type Pinned = ReturnType<typeof pinVisit>;

// Re-evaluate the original work against the active catalog without mutating or
// repricing A. A withdrawn line can no longer hide a superseded offer.
function activeSources(pin: Pinned, current: Visit): Visit {
  const original = structuredClone(pin.input);
  return {
    ...original,
    packet: current.packet,
    // A removed job leaves no B line to compare. Recheck any retained edits
    // for the exact pinned scope, including blank or revised selling evidence.
    pricing: {
      ...original.pricing,
      prices: { ...original.pricing.prices, ...current.pricing.prices },
    },
    selection: {
      ...original.selection,
      offers: { ...original.selection.offers, ...current.selection.offers },
    },
    context: {
      ...current.context,
      sites: { ...original.context.sites, ...current.context.sites },
    },
  };
}

export function compareVisit(
  pin: Pinned,
  b: Estimate,
  now: string,
  current?: Visit,
) {
  const a = pin.summary;
  if (a.basis.visit !== b.basis.visit || a.synthetic !== b.synthetic)
    throw Error("Different visit");
  const conflicts: string[] = [],
    changes: string[] = [];
  const added = b.jobs.filter((j) => !a.jobs.includes(j)),
    removed = a.jobs.filter((j) => !b.jobs.includes(j));
  for (const j of added) changes.push("Added " + jobName(j));
  for (const j of removed) changes.push("Removed " + jobName(j));
  if (a.basis.mismatch !== b.basis.mismatch)
    conflicts.push("Vehicle configuration changed.");
  if (
    current &&
    key(estimateVisit(activeSources(pin, current), now).summary) !== key(a)
  )
    conflicts.push(
      "Pinned applicability, catalog, offer or selling evidence is no longer current.",
    );
  if (current && key(estimateVisit(current, now).summary) !== key(b))
    conflicts.push("Recalculate B with the current pricing and evidence.");
  if (a.date !== b.date) conflicts.push("Pricing dates differ.");
  if (a.code !== b.code) conflicts.push("Currencies differ.");
  if (a.basis.policy !== b.basis.policy)
    conflicts.push("Policy, charges or supporting revision changed.");
  const issueDay = day.parse(now);
  if (a.expired || (a.expires && a.expires < issueDay))
    conflicts.push("Pinned evidence expired.");
  if (b.expired || (b.expires && b.expires < issueDay))
    conflicts.push("Option B evidence expired.");
  for (const l of a.basis.sites) {
    const next = b.basis.sites.find((r) => r.id === l.id);
    if (!next) continue;
    if (next.kind !== l.kind)
      changes.push(l.name + " · " + l.kind + " to " + next.kind);
    else if (next.proof !== l.proof)
      conflicts.push("Position or inspection evidence changed · " + l.name);
  }
  for (const l of a.basis.sales) {
    const next = b.basis.sales.find((s) => s.id === l.id);
    if (!next) continue;
    if (l.offer !== next.offer)
      conflicts.push("Selected offer, kit or part revision changed.");
    if (l.sale !== next.sale)
      conflicts.push("Customer price or selling evidence changed.");
  }
  for (const l of a.basis.rates) {
    const next = b.basis.rates.find((r) => r.id === l.id);
    if (!next) continue;
    if (l.rate !== next.rate) conflicts.push("Rate or rate evidence changed.");
    if (l.time !== next.time)
      conflicts.push("Time basis or service configuration changed.");
  }
  for (const left of [a, b]) {
    const other = left === a ? b : a;
    for (const line of left.basis.rates) {
      if (
        line.rate &&
        other.basis.rates.length > 0 &&
        !other.basis.rates.some((r) => r.id === line.id || r.rate === line.rate)
      )
        conflicts.push("Added or removed work has a different rate basis.");
    }
  }
  for (const r of a.basis.sharing) {
    const next = b.basis.sharing.find((s) => s.group === r.group);
    if (next && r.value !== next.value && !added.length && !removed.length)
      conflicts.push("Shared-work evidence changed.");
  }
  const quantities = unique(
    [...a.lines, ...b.lines].map((l) => l.part.id),
  ).flatMap((id) => {
    const first = a.lines.find((l) => l.part.id === id),
      last = b.lines.find((l) => l.part.id === id);
    const after = last?.quantity ?? 0,
      before = first?.quantity ?? 0;
    if (after === before && key(first?.ids) === key(last?.ids)) return [];
    return [
      {
        name: (last ?? first)!.title,
        before,
        after,
        positions: (last ?? first)!.places,
      },
    ];
  });
  const valid = !conflicts.length && a.total !== null && b.total !== null;
  function delta(
    k:
      | "parts"
      | "charge"
      | "minutes"
      | "units"
      | "landed"
      | "total"
      | "freight"
      | "fee"
      | "tax"
      | "discount",
  ) {
    return valid && b[k] !== null && a[k] !== null ? b[k] - a[k] : null;
  }
  return {
    added,
    removed,
    changes,
    quantities,
    conflicts: unique(conflicts),
    valid,
    delta: {
      parts: delta("parts"),
      charge: delta("charge"),
      minutes: delta("minutes"),
      units: delta("units"),
      landed: delta("landed"),
      total: delta("total"),
      freight: delta("freight"),
      fee: delta("fee"),
      tax: delta("tax"),
      discount: delta("discount"),
    },
  };
}

// Explicit restore is a new evaluation. The active vehicle evidence always wins.
export function restoreVisit(pin: Pinned, current: Visit, asOf: string) {
  const live = estimateVisit(current, asOf).summary;
  const result = compareVisit(pin, live, asOf);
  if (result.conflicts.length)
    throw Error("Resolve changed evidence or pin a new revision.");
  const next = activeSources(pin, current);
  const checked = estimateVisit(next, asOf);
  if (key(checked.summary) !== key(pin.summary))
    throw Error("Recheck the original evidence before restoring.");
  return next;
}

// Never send a private object, source identifier or free text to the renderer.
export function customerDraft(
  s: Estimate,
  option: "A" | "B",
  revision: number,
  now: string,
  stale = false,
) {
  const expired = s.expired || !!(s.expires && s.expires < day.parse(now));
  const complete = !expired && !stale && s.total !== null && !!s.code;
  const checks: string[] = [];
  if (s.jobs.some((id) => id.startsWith("injectors.")))
    checks.push("Confirm injector versions, clamps, intake refit and access.");
  if (s.jobs.includes("filter"))
    checks.push("Check the filter head, warning switch and drain arrangement.");
  if (s.jobs.some((id) => ["inspect", "replace"].includes(id)))
    checks.push("Check the injection pump version and timing requirements.");
  if (s.jobs.includes("radiator"))
    checks.push(
      "Radiator procedure and cooling connections need verification.",
    );
  if (s.jobs.includes("intercooler"))
    checks.push("The proposed kit and clearance checks are outstanding.");
  if (!s.synthetic)
    checks.push(
      "Confirm the installed equipment matches the reference vehicle.",
    );
  if (!s.available && !s.laborOnly)
    checks.push("Confirm parts availability and delivery.");
  if (!s.qualified || !s.equipped)
    checks.push("Confirm technician qualifications and equipment.");
  if (!complete)
    checks.push(
      "The shop needs to review scope, prices and supporting information before issuing an estimate.",
    );
  return {
    label: "Draft estimate · Work not authorized",
    option: z.enum(["A", "B"]).parse(option),
    revision: z.int().positive().parse(revision),
    synthetic: s.synthetic,
    vehicle:
      "Toyota Land Cruiser · January 1992 · 1HD-T automatic · reference configuration",
    date: s.date,
    validThrough: s.expires,
    complete,
    status: expired
      ? "Expired"
      : stale
        ? "Stale"
        : complete
          ? "Draft"
          : "Incomplete",
    work: s.jobs.map(jobName),
    checks,
    exclusions: [
      "Only listed work is included. Vehicle fitment, parts supply and workshop approval remain subject to verification.",
    ],
    prices: complete
      ? {
          currency: s.code!,
          lines: s.lines.map((l) => ({
            title: l.title,
            positions: l.places,
            quantity: l.quantity,
            unit: l.unit!,
            mode: l.mode!,
            unitMinor: l.unitMinor!,
            pack: l.unit === "pack" ? l.pack : null,
            amount: l.amount!,
          })),
          parts: s.parts!,
          minutes: s.minutes!,
          labor: s.charge!,
          freight: s.freight!,
          fee: s.fee!,
          discount: s.discount!,
          tax: s.tax!,
          taxBps: s.taxBps!,
          total: s.total!,
        }
      : null,
  };
}
export type CustomerDraft = ReturnType<typeof customerDraft>;

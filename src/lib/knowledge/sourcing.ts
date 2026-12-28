import { studySchema, equipmentFor, itemSite, topSku } from "./intercooler";
// Exported verbatim by export-explorer. Inputs stay in memory. No owner IDs,
// default price lists, automatic supplier decisions or writes.
import { z } from "zod";
import { planService, type ServiceReview } from "./servicePlan";
type Slot = ServiceReview["slots"][number];
const label = z.string().trim().min(1).max(180);
const key = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,69}$/);
const day = z.iso.date();
const amount = z.int().min(0).max(100_000_000).nullable();
const qty = z.int().min(1).max(10000);
const evidence = z.enum(["manufacturer", "catalog", "supplier"]);
const attribution = {
  source: label,
  authority: z.enum(["manufacturer", "catalog"]),
};
const part = z.strictObject({
  id: key,
  brand: label,
  number: label,
  revision: label,
  origin: z
    .strictObject({
      ...attribution,
      kind: z.enum(["genuine", "oe", "aftermarket"]),
    })
    .optional(),
  purpose: z
    .strictObject({ ...attribution, kind: z.enum(["replacement", "upgrade"]) })
    .optional(),
  source: label,
});
const edge = z.strictObject({
  from: key,
  to: key,
  kind: z.enum(["supersedes", "alternative"]),
  source: label,
  authority: evidence,
});
const fit = z.strictObject({
  target: label,
  places: z.array(label).min(1).max(40),
  model: label,
  market: label,
  engine: label,
  transmission: label,
  catalog: label,
  from: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  to: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  equipment: label,
  part: key,
  source: label,
  authority: evidence,
  // Evidence that this exact application has been checked against the hardware,
  // never an assertion in the saved vehicle journal.
  inspection: label.nullable(),
  // One explicit installation finding per exact product on this application.
  // Same means same hardware, procedure AND time basis as the root.
  installations: z
    .array(
      z.discriminatedUnion("kind", [
        z.strictObject({ part: key, ...attribution, kind: z.literal("same") }),
        z.strictObject({
          part: key,
          ...attribution,
          kind: z.literal("proposal"),
          needs: z.array(label).min(1).max(24),
        }),
      ]),
    )
    .max(49)
    .optional(),
  links: z.array(edge).max(48).default([]),
});
export const currencyCodes = [
  "USD",
  "JPY",
  "AUD",
  "CAD",
  "EUR",
  "GBP",
  "NZD",
  "AED",
  "KWD",
] as const;
export const offerSchema = z
  .strictObject({
    id: key,
    part: key,
    supplier: label,
    sku: label,
    source: label,
    observed: day,
    validThrough: day.nullable(),
    currency: z.enum(currencyCodes),
    unitMinor: amount,
    pack: qty,
    minimumPacks: qty,
    stock: z.enum(["available", "backordered", "unknown", "unavailable"]),
    available: z.int().min(0).nullable(),
    leadDays: z.int().min(0).max(3650).nullable(),
    shipment: label,
    freight: amount,
    tax: amount,
    fees: amount,
  })
  .refine((o) => !o.validThrough || o.validThrough >= o.observed);
const kit = z.strictObject({
  part: key,
  source: label,
  authority: evidence,
  contents: z
    .array(z.strictObject({ part: key, quantity: qty }))
    .min(1)
    .max(60),
});
export const normalizeNumber = (s: string) =>
  s.toUpperCase().replace(/[\s-]/g, "");
const unique = (xs: string[]) => xs.length === new Set(xs).size;
export const packetSchema = z
  .strictObject({
    version: z.literal("cruiser.sourcing.1"),
    chargeStudy: studySchema.optional(),
    parts: z.array(part).max(400),
    applications: z.array(fit).max(400),
    kits: z.array(kit).max(80),
    offers: z.array(offerSchema).max(500),
  })
  .refine(
    (data) => {
      const ids = new Set(data.parts.map((p) => p.id)),
        bundles = new Set(data.kits.map((k) => k.part));
      const component = (id: string) => ids.has(id) && !bundles.has(id);
      return (
        ids.size === data.parts.length &&
        unique(
          data.parts.map((p) =>
            JSON.stringify([
              p.brand.toUpperCase(),
              normalizeNumber(p.number),
              p.revision.toUpperCase(),
            ]),
          ),
        ) &&
        data.parts.every((p) => !!normalizeNumber(p.number)) &&
        bundles.size === data.kits.length &&
        data.kits.every(
          (k) =>
            ids.has(k.part) &&
            unique(k.contents.map((c) => c.part)) &&
            k.contents.every((c) => component(c.part)),
        ) &&
        data.applications.every(
          (a) =>
            a.from <= a.to &&
            component(a.part) &&
            unique(a.places) &&
            unique((a.installations ?? []).map((i) => i.part)) &&
            (a.installations ?? []).every(
              (i) => i.part === a.part || a.links.some((l) => l.to === i.part),
            ) &&
            a.links.every((l) => component(l.from) && component(l.to)),
        ) &&
        unique(data.offers.map((o) => o.id)) &&
        data.offers.every((o) => ids.has(o.part))
      );
    },
    {
      message:
        "Check manufacturer identities, references, revisions, dates and duplicate kit contents.",
    },
  );
export type Packet = z.infer<typeof packetSchema>;
export type Offer = z.infer<typeof offerSchema>;
export type Part = Packet["parts"][number];
export const emptyPacket = (): Packet => ({
  version: "cruiser.sourcing.1",
  parts: [],
  applications: [],
  kits: [],
  offers: [],
});
// Deliberately outside the portable packet. These are private assertions for
// this visit only. The existing slot, never a part number, owns a decision.
const decisionSchema = z.strictObject({
  scope: z.string().min(1),
  revision: z.string().min(1),
  choice: z.enum(["inspect", "reuse", "replace", "yes", "no"]),
  basis: z.enum(["permitted", "mandatory", "fact", "conflict"]),
  criteria: label,
  inspection: label,
  reviewer: label,
  date: day,
  rationale: label,
});
export type Decision = z.infer<typeof decisionSchema>;
export type Selection = {
  decisions?: Record<string, Decision>;
  date: string;
  choices?: Record<string, string>;
  kits?: Record<string, number>;
  offers?: Record<string, string>;
};
export type SiteReview = {
  revision?: string;
  mandatory?: string;
  hold?: string;
  installed?: string;
  factory?: string;
  candidate?: string;
};
export type Context = {
  vehicle?: string;
  visit?: string;
  mismatch?: boolean;
  sites?: Record<string, SiteReview>;
};
export const siteKey = (r: Pick<Slot, "target" | "place">) =>
  r.target + "@" + r.place;
export const units = (code: Offer["currency"]) =>
  code === "JPY" ? 0 : code === "KWD" ? 3 : 2;
export function minor(text: string, currency: Offer["currency"]) {
  const d = units(currency);
  if (!text.trim()) return null;
  const m = /^(\d{1,9})(?:\.(\d+))?$/.exec(text.trim());
  if (!m || (m[2]?.length ?? 0) > d)
    throw Error("Use the currency's exact minor units");
  return amount.parse(Number(m[1] + (m[2] ?? "").padEnd(d, "0")));
}
export function costExample(cost: number, selling: number) {
  // Integer basis points rounded half up. No retail policy.
  if (
    !Number.isSafeInteger(cost) ||
    !Number.isSafeInteger(selling) ||
    cost <= 0 ||
    selling < 0
  )
    throw Error("Invalid example");
  const profit = selling - cost;
  const percent = (n: number) =>
    n
      ? Number(
          (BigInt(Math.abs(profit)) * BigInt(20000) + BigInt(n)) /
            (BigInt(2) * BigInt(n)),
        ) * Math.sign(profit)
      : null;
  return { profit, marginBps: percent(selling), markupBps: percent(cost) };
}

function classify(r: Slot) {
  if (
    r.rule === "Renew" ||
    r.rule === "One unit" ||
    r.rule === "Check revision"
  )
    return "required";
  if (
    ["If transferred", "Renew if opened", "Renew on original refit"].includes(
      r.rule,
    )
  )
    return "conditional";
  if (r.rule === "Loosen only") return "reuse";
  if (r.rule === "Reuse open") return "unresolved";
  return "inspect";
}
export function siteFamily(slot: Slot) {
  if (slot.owners.includes("proposal")) return "charge";
  if (slot.target.startsWith("filter.")) return "filter";
  if (slot.target === "turbo.intake" || slot.target === "pump.boost")
    return "intake";
  if (
    slot.owners.some((o) =>
      ["pump-mount", "timing-before", "timing-after"].includes(o),
    )
  )
    return "pump";
  return "holder";
}
function equipment(plan: ServiceReview, slot: Slot) {
  if (siteFamily(slot) === "charge")
    return plan.study ? equipmentFor(plan.study) : "unknown";
  const { head, acsd } = plan.configuration;
  if (slot.target.startsWith("filter.")) return head;
  if (siteFamily(slot) === "intake")
    return plan.configuration.intakePipe === "original"
      ? "original intake"
      : "unknown";
  if (siteFamily(slot) === "pump")
    return acsd === "yes"
      ? "with ACSD"
      : acsd === "no"
        ? "without ACSD"
        : "unknown";
  return "holder";
}
function proofNeeded(s: Slot) {
  if (siteFamily(s) === "charge")
    return "Verify the kit revision, itemized contents and the exact intake application.";
  if (s.target.startsWith("filter."))
    return "A4 · Check the head, heater, switch, drain and element contents.";
  if (siteFamily(s) === "intake")
    return "B4 · Confirm the original intake pipe, flange and boost signal routing.";
  if (siteFamily(s) === "pump")
    return "A2 · Check tag, revision, controls, routing and mounting application.";
  return "A3 · Verify holder revision, affected seals and kit contents at this site.";
}
function applications(data: Packet, s: Slot, eq: string) {
  const records = data.applications.filter(
    (a) => a.target === s.target && a.places.includes(s.place),
  );
  const valid = records.filter(
    (a) =>
      a.model === "HDJ81V-RNPEX" &&
      a.market === "JP" &&
      a.catalog === "791140" &&
      a.engine === "1HD-T" &&
      a.transmission === "automatic" &&
      a.from <= "1992-01" &&
      a.to >= "1992-01" &&
      a.equipment === eq &&
      a.authority !== "supplier",
  );
  return { records, valid };
}

function applicationIdentity(data: Packet, a: Packet["applications"][number]) {
  return [
    a,
    [a.part, ...a.links.flatMap((l) => [l.from, l.to])].map((id) =>
      data.parts.find((p) => p.id === id),
    ),
  ];
}

// Stamp each site separately so a scope change at C5 cannot invalidate C2.
// Parent revisions affect only the hardware attached to that assembly.
function assessment(
  plan: ServiceReview,
  slot: Slot,
  data: Packet,
  selection: Selection,
  context: Context,
) {
  const id = siteKey(slot),
    eq = equipment(plan, slot),
    at = context.sites?.[id];
  const mode =
    slot.rule === "Reuse open"
      ? "hardware"
      : slot.rule === "Renew on original refit"
        ? "refit"
        : slot.rule === "Renew if opened"
          ? "opened"
          : undefined;
  if (!mode) return;
  const parent = slot.target.startsWith("injectors.")
    ? "injectors.holder@" + slot.place
    : siteFamily(slot) === "pump" && !slot.owners.includes("timing-before")
      ? "pump.body@complete pump"
      : undefined;
  const related = parent && plan.slots.find((s) => siteKey(s) === parent);
  const identity = (a: Packet["applications"][number]) =>
    applicationIdentity(data, a);
  const parentEvidence =
    related && applications(data, related, eq).valid.map(identity);
  const current = applications(data, slot, eq).valid;
  const scope = JSON.stringify([
    context.vehicle,
    context.visit,
    plan.baseline,
    id,
    slot.rule,
    slot.refs,
    slot.owners,
    eq,
    at,
    context.mismatch,
    parentEvidence,
    ...(siteFamily(slot) === "intake" &&
    plan.study &&
    plan.study.intake !== "retain"
      ? [plan.study.sku, plan.study.revision, plan.study.intake]
      : []),
    parent && lookup(selection.choices, parent),
  ]);
  const revision = JSON.stringify(current.map(identity));
  const request = lookup(selection.decisions, id);
  const check = request && decisionSchema.safeParse(request);
  const decision =
    check?.success && check.data.scope === scope ? check.data : undefined;
  const hardware = mode === "hardware";
  const action = hardware
    ? "Record the renewal criteria and inspection, then choose reuse or replacement."
    : mode === "refit"
      ? "Confirm whether the original intake pipe will be refitted."
      : "Confirm whether this pump plug will be opened.";
  const review = {
    mode,
    scope,
    decision,
    action,
    revision,
    mandatory: at?.mandatory,
    // Bulk entry is opt-in even for corresponding hardware. Do not copy a
    // decision between assemblies with different applications or revisions.
    sameApplication: JSON.stringify([
      parentEvidence,
      ...(siteFamily(slot) === "intake" &&
      plan.study &&
      plan.study.intake !== "retain"
        ? [plan.study.sku, plan.study.revision, plan.study.intake]
        : []),
      parent && lookup(selection.choices, parent),
      at?.revision,
      revision,
    ]),
  };
  const wait = (note: string) => ({
    ...review,
    note,
    kind: hardware ? ("unresolved" as const) : ("conditional" as const),
  });
  if (context.mismatch) return wait("A1 · Resolve the vehicle mismatch.");
  if (at?.hold) return wait(at.hold);
  if (eq === "unknown") return wait(proofNeeded(slot));
  if (!context.vehicle?.trim() || !context.visit?.trim())
    return wait("Open the active vehicle visit. " + action);
  if (!decision) {
    if (check && !check.success) {
      const missing = check.error.issues.map((i) => i.path[0]);
      const fields = Object.entries({
        criteria: hardware
          ? "renewal criteria and source"
          : "applicability evidence",
        inspection: "inspection reference",
        reviewer: "reviewer",
        date: "valid review date",
        rationale: "rationale",
      })
        .filter(([key]) => missing.includes(key))
        .map(([, field]) => field);
      if (fields.length) return wait("Complete the " + fields.join(", ") + ".");
    }
    return wait(request ? "Position or evidence changed. " + action : action);
  }
  if (decision.revision !== revision)
    return wait("Application or revision changed. Review this site again.");
  if (current.length > 1)
    return wait("Reconcile competing application evidence for this position.");
  if (decision.choice === "inspect") return wait(action);
  if (decision.date > selection.date)
    return wait("Review date follows the pricing date. Check both dates.");
  if (decision.basis === "conflict")
    return wait("Reconcile conflicting criteria or inspection evidence.");
  if (hardware) {
    if (
      decision.basis === "fact" ||
      !["reuse", "replace"].includes(decision.choice)
    )
      return wait(action);
    if (
      (at?.mandatory || decision.basis === "mandatory") &&
      decision.choice !== "replace"
    )
      return wait(
        "Mandatory replacement. Record Replace and supply applicable fitment.",
      );
    if (decision.choice === "reuse")
      return { ...review, kind: "reuse" as const };
  } else {
    if (decision.basis !== "fact" || !["yes", "no"].includes(decision.choice))
      return wait(action);
    if (decision.choice === "no")
      return { ...review, kind: "excluded" as const };
  }
  return { ...review, kind: "required" as const };
}
type Resolution = {
  options: string[];
  reason?: string;
  match?: Packet["applications"][number];
  selected?: string;
};
export function installationHold(
  match: Packet["applications"][number],
  part: Part,
) {
  const basis = match.installations?.find((i) => i.part === part.id);
  if (basis?.kind === "proposal")
    return "Proposal only · " + basis.needs.join(" · ");
  if (!basis && (part.id !== match.part || part.purpose?.kind === "upgrade"))
    return (
      "Document equivalent hardware, procedure and labor for " +
      part.number +
      " at this application, or review the additional work as a proposal."
    );
}
function resolve(
  plan: ServiceReview,
  s: Slot,
  data: Packet,
  review: Context,
  pick?: string,
): Resolution {
  const stop = (reason: string) => ({ options: [], reason });
  const at = review.sites?.[siteKey(s)],
    eq = equipment(plan, s);
  if (review.mismatch)
    return stop(
      "A1 · Reconcile the model, market, build month, engine and transmission.",
    );
  if (at?.hold) return stop(at.hold);
  if (eq === "unknown") return stop(proofNeeded(s));
  const { records, valid } = applications(data, s, eq);
  if (!valid.length)
    return stop(
      (records.length
        ? "No applicable manufacturer or catalog evidence. "
        : "Add fitment for this site. ") + proofNeeded(s),
    );
  if (valid.length !== 1)
    return stop(
      "Competing application records. Reconcile the source revisions for " +
        s.place +
        ".",
    );
  const match = valid[0];
  if (!match.inspection)
    return stop("Add inspection evidence. " + proofNeeded(s));
  const first = data.parts.find((p) => p.id === match.part)!;
  if (
    [at?.factory, at?.candidate].some(
      (n) => n && normalizeNumber(n) !== normalizeNumber(first.number),
    )
  )
    return stop(
      "Reconcile the January factory identifier with the application evidence.",
    );
  // Only directed, site-scoped manufacturer/catalog links can advance a part.
  const links = match.links.filter((l) => l.authority !== "supplier");
  const active = new Set<string>(),
    done = new Set<string>(),
    options = new Set<string>();
  let issue = "";
  function walk(id: string) {
    if (active.has(id)) {
      issue = "Cyclic substitution. Check the manufacturer bulletin.";
      return;
    }
    if (done.has(id)) return;
    active.add(id);
    const out = links.filter((l) => l.from === id);
    const next = new Set(
      out.filter((l) => l.kind === "supersedes").map((l) => l.to),
    );
    if (next.size > 1)
      issue = "Competing supersessions. Resolve the revision break.";
    if (!next.size) options.add(id);
    for (const l of out) walk(l.to);
    active.delete(id);
    done.add(id);
  }
  walk(match.part);
  if (issue) return stop(issue);
  if (
    at?.installed &&
    !data.parts.some(
      (p) =>
        done.has(p.id) &&
        normalizeNumber(p.number) === normalizeNumber(at.installed!),
    )
  )
    return stop(
      "Installed number differs. Verify the substitution at this position. " +
        proofNeeded(s),
    );
  const selected = pick ?? (options.size === 1 ? [...options][0] : undefined);
  if (!selected || !options.has(selected))
    return {
      match,
      options: [...options],
      reason: "Choose one supported replacement for this site.",
    };
  const product = data.parts.find((p) => p.id === selected)!;
  const reason = installationHold(match, product);
  if (
    reason &&
    (product.purpose?.kind === "upgrade" ||
      match.installations?.some(
        (i) => i.part === selected && i.kind === "proposal",
      ))
  )
    return { match, options: [...options], reason };
  return { match, options: [...options], selected };
}

const lookup = <T>(map: Record<string, T> | undefined, key: string) =>
  map && Object.hasOwn(map, key) ? map[key] : undefined;
function checked(n: number) {
  if (!Number.isSafeInteger(n))
    throw Error("Quantity or cost exceeds safe range");
  return n;
}
function quote(o: Offer, required: number, date: string, asOf: string) {
  const packs = Math.max(o.minimumPacks, Math.ceil(required / o.pack));
  const supplied = checked(packs * o.pack);
  const timing =
    o.observed > date || o.observed > asOf
      ? "Future observation"
      : o.validThrough === null
        ? "Validity unknown"
        : date > o.validThrough || asOf > o.validThrough
          ? "Stale offer"
          : null;
  const priceHold = timing ?? (o.unitMinor === null ? "Price missing" : null);
  const availability =
    timing ??
    (o.stock === "unavailable" && o.available
      ? "Conflicting stock"
      : o.stock === "backordered"
        ? "Backordered"
        : o.stock === "unavailable"
          ? "Unavailable"
          : o.stock === "unknown" || o.available === null
            ? "Stock unknown"
            : o.available < supplied
              ? "Insufficient stock"
              : "Available");
  return {
    offer: o,
    packs,
    supplied,
    spare: supplied - required,
    availability,
    priceHold,
    extension: priceHold ? null : checked(packs * o.unitMinor!),
  };
}
type Quote = ReturnType<typeof quote>;
type Shipment = {
  supplier: string;
  shipment: string;
  currency: Offer["currency"];
  subtotal: number;
  freight: number | null;
  tax: number | null;
  fees: number | null;
  landed: number | null;
  hold?: string;
};
function shipments(selected: Quote[]) {
  const groups = new Map<string, Quote[]>();
  for (const q of selected) {
    const { supplier, shipment } = q.offer;
    const k = JSON.stringify([supplier, shipment]);
    const a = groups.get(k) ?? [];
    a.push(q);
    groups.set(k, a);
  }
  const result: Shipment[] = [];
  for (const group of groups.values()) {
    const { supplier, shipment, freight, tax, fees } = group[0].offer;
    const money = new Set(group.map((q) => q.offer.currency));
    const conflict =
      money.size !== 1 ||
      group.some(
        ({ offer: o }) =>
          o.tax !== tax || o.fees !== fees || o.freight !== freight,
      );
    for (const currency of money) {
      const subtotal = checked(
        group
          .filter((q) => q.offer.currency === currency)
          .reduce((v, q) => v + (q.extension ?? 0), 0),
      );
      const hold = conflict
        ? "Conflicting shipment charges or currencies"
        : group.some((q) => q.extension === null)
          ? "Incomplete price"
          : freight === null || tax === null || fees === null
            ? "Confirm freight, taxes and fees"
            : undefined;
      result.push({
        supplier,
        shipment,
        currency,
        subtotal,
        freight,
        tax,
        fees,
        hold,
        landed: hold ? null : checked(subtotal + freight! + tax! + fees!),
      });
    }
  }
  return result;
}

// A newly documented first application can fill a pending purchase. Never
// carry review over a correction, a competing root or a changed revision.
export function withFirstApplication(
  plan: ServiceReview,
  before: Packet,
  after: Packet,
  selection: Selection,
) {
  if (!selection.decisions) return selection;
  const decisions = { ...selection.decisions };
  for (const slot of plan.slots) {
    const id = siteKey(slot),
      d = decisions[id],
      eq = equipment(plan, slot);
    if (
      !d ||
      d.revision !== "[]" ||
      (d.choice !== "yes" && d.choice !== "replace")
    )
      continue;
    const existing = applications(before, slot, eq).valid;
    const next = applications(after, slot, eq).valid;
    if (
      !existing.length &&
      next.length === 1 &&
      !!next[0].inspection &&
      !next[0].links.length
    )
      decisions[id] = {
        ...d,
        revision: JSON.stringify(
          next.map((a) => applicationIdentity(after, a)),
        ),
      };
  }
  return { ...selection, decisions };
}
export function sourceVisit(
  plan: ServiceReview,
  raw: unknown,
  selection: Selection,
  context: Context = {},
  asOf = selection.date,
) {
  day.parse(asOf);
  const data = packetSchema.parse(raw);
  const date = day.parse(selection.date);
  const parts = new Map(
    data.parts.map((p) => [
      p.id,
      { ...p, normalized: normalizeNumber(p.number) },
    ]),
  );
  const sites = plan.slots.map((slot) => {
    const review = assessment(plan, slot, data, selection, context);
    const kind = review?.kind ?? classify(slot),
      id = siteKey(slot);
    const fit: Resolution =
      kind === "required"
        ? resolve(plan, slot, data, context, lookup(selection.choices, id))
        : { options: [] };
    return {
      slot,
      id,
      kind,
      fit,
      coveredBy: undefined as string | undefined,
      review,
      note: review
        ? "note" in review
          ? review.note
          : undefined
        : slot.rule === "If transferred"
          ? "A4 · Confirm switch transfer under Scope."
          : undefined,
      included: slot.target === "filter.can" ? ["Element gasket"] : [],
      equipment: equipment(plan, slot),
    };
  });
  const requirements = sites.filter((s) => s.kind === "required");
  const kitResults = [] as {
    part: string;
    quantity: number;
    allocations: string[];
    extras: { part: string; quantity: number }[];
    hold?: string;
  }[];
  for (const k of [...data.kits].sort((a, b) =>
    a.part < b.part ? -1 : a.part > b.part ? 1 : 0,
  )) {
    const count = lookup(selection.kits, k.part) ?? 0;
    if (
      !count ||
      !requirements.some((s) =>
        k.contents.some((c) => c.part === s.fit.selected),
      )
    )
      continue;
    qty.parse(count);
    const allocations: string[] = [],
      extras: { part: string; quantity: number }[] = [];
    let hold: string | undefined;
    if (k.authority === "supplier")
      hold = "Confirm contents against the manufacturer's itemized list.";
    else {
      // Allocate in stable kit order. Never let an overlapping kit claim a site twice.
      for (const c of k.contents) {
        let left = c.quantity * count;
        for (const s of requirements) {
          if (!left || s.coveredBy || s.fit.selected !== c.part) continue;
          s.coveredBy = k.part;
          allocations.push(s.id);
          left--;
        }
        if (left) extras.push({ part: c.part, quantity: left });
      }
      if (!allocations.length)
        hold = "Already covered. Remove the overlapping kit.";
    }
    kitResults.push({
      part: k.part,
      quantity: count,
      allocations,
      extras,
      hold,
    });
  }
  function line(
    id: string,
    required: number,
    covered: number,
    origins: string[],
    bundle: boolean,
  ) {
    const loose = required - covered;
    const candidates = loose
      ? data.offers
          .filter((o) => o.part === id)
          .map((o) => quote(o, loose, date, asOf))
      : [];
    const selected = candidates.find(
      (q) => q.offer.id === lookup(selection.offers, id),
    );
    const conflict =
      selected &&
      data.offers.some(
        (other) =>
          other.id !== selected.offer.id &&
          other.supplier === selected.offer.supplier &&
          other.sku === selected.offer.sku &&
          other.observed === selected.offer.observed &&
          (
            [
              "part",
              "currency",
              "pack",
              "unitMinor",
              "minimumPacks",
              "stock",
              "available",
              "leadDays",
              "validThrough",
              ...(other.shipment === selected.offer.shipment
                ? (["freight", "tax", "fees"] as const)
                : []),
            ] as const
          ).some((k) => other[k] !== selected.offer[k]),
      );
    const hold = !loose
      ? undefined
      : conflict
        ? "Conflicting supplier observations. Verify the listing."
        : !selected
          ? "Select a dated supplier offer."
          : (selected.priceHold ?? undefined);
    return {
      part: parts.get(id)!,
      required,
      covered,
      loose,
      origins,
      bundle,
      candidates,
      selected: conflict ? undefined : selected,
      hold,
    };
  }
  const matched = [
    ...new Set(
      requirements.flatMap((s) => (s.fit.selected ? [s.fit.selected] : [])),
    ),
  ].sort();
  const lines = matched.map((id) => {
    const rows = requirements.filter((s) => s.fit.selected === id);
    return line(
      id,
      rows.length,
      rows.filter((s) => s.coveredBy).length,
      rows.map((s) => s.id),
      false,
    );
  });
  for (const k of kitResults)
    if (!k.hold) lines.push(line(k.part, k.quantity, 0, k.allocations, true));
  const selected = lines.flatMap((l) => (l.selected ? [l.selected] : []));
  const deliveries = shipments(selected);
  const subtotals: {
    supplier: string;
    currency: Offer["currency"];
    amount: number;
  }[] = [];
  for (const q of selected) {
    if (q.extension === null) continue;
    const { supplier, currency } = q.offer;
    const sum = subtotals.find(
      (s) => s.supplier === supplier && s.currency === currency,
    );
    if (sum) sum.amount = checked(sum.amount + q.extension);
    else subtotals.push({ supplier, currency, amount: q.extension });
  }
  const currencies = new Set(deliveries.map((s) => s.currency));
  const holds = Object.entries(plan.holds).map(([id, h]) => ({ id, ...h }));
  const kitIssues: string[] = [];
  const study = plan.study;
  if (study) {
    if (
      JSON.stringify(study) !== JSON.stringify(data.chargeStudy) ||
      study.reviewed > date ||
      study.reviewed > asOf ||
      study.expires < date ||
      study.expires < asOf
    )
      kitIssues.push(
        "Recheck the current kit study, inspection and validity dates.",
      );
    const k = data.kits.find((k) => k.part === study.bundle);
    const bundle = parts.get(study.bundle);
    const allocation = kitResults.find((r) => r.part === study.bundle);
    if (
      !k ||
      k.authority !== "manufacturer" ||
      !bundle ||
      bundle.number !== study.sku ||
      (study.sku === topSku &&
        !/^(HPD|High Performance Diesel)$/i.test(bundle.brand)) ||
      bundle.revision !== study.revision ||
      allocation?.quantity !== 1 ||
      allocation.extras.length ||
      k.contents.length !== study.items.filter((i) => i.included).length
    )
      kitIssues.push(
        "Select one matching manufacturer kit with the reviewed revision and complete contents.",
      );
    for (const piece of study.items) {
      const sitesForItem = sites.filter(
        (r) => r.slot.target === itemSite(study.sku, piece.id),
      );
      if (
        sitesForItem.length !== piece.quantity ||
        sitesForItem.some(
          (r) =>
            r.fit.selected !== piece.part ||
            r.fit.match?.authority !== "manufacturer" ||
            r.coveredBy !== (piece.included ? study.bundle : undefined),
        ) ||
        (piece.included &&
          k?.contents.find((c) => c.part === piece.part)?.quantity !==
            piece.quantity)
      )
        kitIssues.push(
          "Reconcile kit contents, application and coverage for " +
            piece.id +
            ".",
        );
    }
  }
  const reasons = [
    ...new Set([
      ...kitIssues,
      ...sites.flatMap((s) => {
        const why = s.fit.reason ?? s.note;
        return why ? [s.slot.title + " · " + s.slot.place + " — " + why] : [];
      }),
      ...lines.flatMap((l) =>
        l.hold
          ? [l.part.number + " · " + l.origins.join(", ") + " — " + l.hold]
          : [],
      ),
      ...[...kitResults, ...deliveries].flatMap((l) => l.hold ?? []),
      ...holds
        .filter(
          (h) =>
            [
              "radiator",
              "proposal",
              "intake-layout",
              "intake-overlap",
              "front-overlap",
              "charge-collision",
              "cold",
            ].includes(h.id) ||
            (h.id === "head" && plan.configuration.head === "modified"),
        )
        .map((h) => h.reason),
      ...(currencies.size > 1
        ? ["Mixed currencies. Review each currency separately."]
        : []),
      ...(!requirements.length ? ["No substantiated replacement demand."] : []),
    ]),
  ];
  // A known selection can have a price even if fulfillment is delayed. An
  // incomplete visit has no landed total. Never convert a missing field to zero.
  const landed =
    !reasons.length &&
    currencies.size === 1 &&
    deliveries.every((d) => d.landed !== null)
      ? {
          currency: deliveries[0].currency,
          amount: checked(deliveries.reduce((n, d) => n + d.landed!, 0)),
        }
      : null;
  return {
    sites,
    kitResults,
    lines,
    subtotals,
    deliveries,
    holds,
    reasons,
    landed,
    date,
    serviceReady: false,
    calibrationReady: false,
    orderable: false,
  };
}
export type Draft = ReturnType<typeof sourceVisit>;

// Isolated arithmetic exercise. Never merge these records with an owner's draft.
// Price only the common return seals. Keep the parent visit and its locks intact.
export function sealExercise(kitCount = 1) {
  const visit = planService({ holders: [2] });
  const slots = visit.slots.filter((s) => s.target === "pipes.washers");
  const scope = {
    ...visit,
    slots,
    holds: Object.fromEntries(
      Object.entries(visit.holds).filter(([, h]) => h.needs === "mechanic"),
    ),
  };
  const source = "Fictional training example";
  const parts = ["seal", "kit"].map((id) => ({
    id,
    brand: "Training",
    number: "EXAMPLE-" + id,
    revision: "A",
    source,
  }));
  const offers = parts.map(({ id }) => ({
    id,
    part: id,
    supplier: "Example supplier",
    sku: "Exercise-" + id,
    source,
    observed: "2026-01-01",
    validThrough: "2026-01-31",
    currency: "USD",
    unitMinor: id === "kit" ? 3300 : 900,
    pack: id === "kit" ? 1 : 3,
    minimumPacks: 1,
    stock: "unknown",
    available: null,
    leadDays: null,
    shipment: "exercise",
    freight: 600,
    tax: 0,
    fees: 0,
  }));
  const packet = packetSchema.parse({
    version: "cruiser.sourcing.1",
    parts,
    offers,
    applications: [
      {
        part: "seal",
        model: "HDJ81V-RNPEX",
        engine: "1HD-T",
        market: "JP",
        transmission: "automatic",
        catalog: "791140",
        from: "1992-01",
        to: "1992-01",
        equipment: "holder",
        target: "pipes.washers",
        places: slots.map((s) => s.place),
        authority: "manufacturer",
        source,
        inspection: source,
      },
    ],
    kits: [
      {
        part: "kit",
        contents: [{ part: "seal", quantity: 4 }],
        authority: "manufacturer",
        source,
      },
    ],
  });
  const draft = sourceVisit(scope, packet, {
    date: "2026-01-14",
    kits: { kit: kitCount },
    offers: { seal: "seal", kit: "kit" },
  });
  return {
    draft,
    packet,
    comparison: draft.landed ? costExample(draft.landed.amount, 8800) : null,
  };
}

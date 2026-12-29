// Private facts only. A source review never creates a fitment or a service operation.
import { z } from "zod";
const key = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/);
const frame = /\b(?:HDJ|FZJ|HZJ|FJ)8[01][ -]?\d{5,}\b/i;
const text = z
  .string()
  .trim()
  .min(1)
  .max(180)
  .refine((v) => !frame.test(v));
export const reviewFacts = z.strictObject({
  truck: key,
  issuer: text,
  market: text,
  campaign: text.optional(),
  basis: text,
  reviewer: text,
  issued: z.iso.date(),
  finding: z.enum(["potential", "open", "negative", "remedy"]),
  // The person recording evidence must attest to all three separately.
  authoritative: z.boolean(),
  exact: z.boolean(),
  covered: z.boolean(),
  remedies: key.optional(),
  completion: text.optional(),
  supersedes: key.optional(),
});
export type Facts = z.infer<typeof reviewFacts>;
export const eventSite = z.string().regex(/^injectors\.holder@[1-6]$/);
type Event = {
  kind: string;
  id: string;
  targets: string[];
  source: string;
  date?: string;
  site?: string;
  recall?: Facts;
  part?: string;
  note?: string;
  title: string;
};
type RecordScope = { id: string; market?: string; entries: Event[] };
const normal = (s?: string) => s?.trim().toUpperCase() ?? "";
const japan = (s?: string) =>
  [
    "JP",
    "JAPAN",
    "JPN",
    "JDM",
    "日本",
    "日本国内",
    "JAPANESE DOMESTIC MARKET",
  ].includes(normal(s));
export function validEvent(e: Event) {
  if (
    e.site &&
    (!["service", "recall"].includes(e.kind) ||
      e.targets.length !== 1 ||
      e.targets[0] !== "injectors.holder" ||
      !e.date)
  )
    return false;
  const r = e.recall;
  if (e.kind !== "recall") return !r && e.targets.length > 0;
  if (
    !r ||
    !e.date ||
    r.issued > e.date ||
    e.date > new Date(Date.now() + 86400000).toISOString().slice(0, 10) ||
    e.part ||
    e.targets.length > 1 ||
    [e.title, e.note, e.source].some((t) => t && frame.test(t))
  )
    return false;
  if (r.finding === "remedy")
    return !!(
      r.campaign &&
      r.remedies &&
      r.completion &&
      r.exact &&
      r.covered &&
      !r.supersedes
    );
  if (r.completion || r.remedies) return false;
  if (r.finding === "potential") return !r.supersedes;
  return (
    r.authoritative &&
    r.exact &&
    r.covered &&
    japan(r.market) &&
    (r.finding === "negative" || !!r.campaign)
  );
}

export function reviewKey(e: Event) {
  const r = e.recall!;
  return JSON.stringify([
    r.truck,
    normal(r.issuer),
    japan(r.market) ? "JP" : normal(r.market),
    normal(r.campaign),
    e.targets,
    e.site,
    r.finding,
    r.issued,
    normal(e.source),
    r.remedies,
    r.supersedes,
  ]);
}

export function validReviews(t: RecordScope) {
  const seen = new Map<string, Event>(),
    keys = new Set<string>(),
    retired = new Set<string>();
  // The existing event list is newest first. References must point backwards.
  for (let i = t.entries.length - 1; i >= 0; i--) {
    const e = t.entries[i],
      r = e.recall;
    if (!r) continue;
    const hash = reviewKey(e);
    if (r.truck !== t.id || keys.has(hash)) return false;
    keys.add(hash);
    const link = r.remedies ?? r.supersedes;
    if (link) {
      const old = seen.get(link),
        a = old?.recall;
      if (
        !a ||
        !old ||
        retired.has(link) ||
        !r.campaign ||
        normal(a.campaign) !== normal(r.campaign) ||
        normal(a.issuer) !== normal(r.issuer) ||
        normal(a.market) !== normal(r.market) ||
        old.site !== e.site ||
        old.targets[0] !== e.targets[0] ||
        a.issued > r.issued ||
        old.date! > e.date! ||
        (r.remedies && a.finding !== "open") ||
        a.finding === "remedy"
      )
        return false;
      retired.add(link);
    }
    seen.set(e.id, e);
  }
  return true;
}

export function reviewHistory(t?: RecordScope) {
  const entries = (t?.entries ?? []).filter((e) => e.recall);
  const retired = new Set(
    entries
      .flatMap((e) => [e.recall!.supersedes, e.recall!.remedies])
      .filter(Boolean),
  );
  const outcomes = new Map<string, Set<Facts["finding"]>>();
  for (const { id, recall } of entries) {
    if (retired.has(id) || !recall?.campaign) continue;
    const key = normal(recall.campaign);
    const group = outcomes.get(key) ?? new Set<Facts["finding"]>();
    group.add(recall.finding);
    outcomes.set(key, group);
  }
  const rows = entries.map((e) => {
    const r = e.recall!;
    const peers = outcomes.get(normal(r.campaign));
    const conflict =
      peers?.has("open") && (peers.has("negative") || peers.has("remedy"));
    const state = retired.has(e.id)
      ? "Linked prior finding"
      : !japan(r.market) || !japan(t?.market)
        ? "Unresolved · check market"
        : conflict
          ? "Conflicting reports"
          : r.finding === "potential" || !r.exact || !r.covered
            ? "Potential match"
            : r.finding === "open"
              ? "Confirmed open"
              : r.finding === "remedy"
                ? "Remedy documented"
                : "Not applicable · checked scope only";
    return { event: e, facts: r, state, prior: retired.has(e.id) };
  });
  const priority = [
    "Conflicting reports",
    "Confirmed open",
    "Unresolved · check market",
    "Potential match",
    "Remedy documented",
    "Not applicable · checked scope only",
  ];
  const state =
    priority.find((s) => rows.some((r) => r.state === s)) ?? "Not checked";
  const next =
    state === "Confirmed open"
      ? "Obtain dated remedy evidence for this campaign."
      : state === "Conflicting reports"
        ? "Reconcile the conflicting results with the issuer."
        : state === "Potential match" ||
            state.startsWith("Unresolved") ||
            state === "Not checked"
          ? "Verify Japanese market coverage and exact vehicle identity with the issuer."
          : "Only the cited scope and date were reviewed. Other campaigns remain unchecked.";
  return { rows, state, next };
}

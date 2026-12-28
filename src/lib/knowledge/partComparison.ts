// A transient comparison, never a second visit, persisted quote or pin.
// A caller may supply reviewScope for one proposed job. Only the explicit
// purchasing position and (optionally) one product-level offer can change.
import { estimateVisit, compareVisit, pinVisit, type Visit } from "./estimate";
import { installationHold, type Selection } from "./sourcing";

export type Intent = { site: string; part: string; offer?: string };
export const previewRevision = (live: Visit, scoped: Visit, issueDay: string) =>
  JSON.stringify([live, scoped, issueDay]);

export function previewPart(
  live: Visit,
  scoped: Visit,
  pick: Intent,
  now: string,
) {
  const before = estimateVisit(live, now);
  const base = live === scoped ? before : estimateVisit(scoped, now);
  const row = base.draft.sites.find((s) => s.id === pick.site);
  const part = scoped.packet.parts.find((p) => p.id === pick.part);
  if (!row?.fit.match || !part || !row.fit.options.includes(part.id)) return;
  const { selection } = scoped;
  const same = (a: unknown, b: unknown) =>
    JSON.stringify(a) === JSON.stringify(b);
  const added = base.summary.jobs.filter(
    (j) => !before.summary.jobs.includes(j),
  );
  if (
    live.synthetic !== scoped.synthetic ||
    (!live.synthetic &&
      (!same(live.book, scoped.book) ||
        !same(live.pricing, scoped.pricing) ||
        !same(live.selection, scoped.selection))) ||
    !same(live.packet, scoped.packet) ||
    live.context.visit !== scoped.context.visit ||
    live.context.vehicle !== scoped.context.vehicle ||
    live.selection.date !== selection.date ||
    !same(live.pricing.policy, scoped.pricing.policy) ||
    added.length > 1 ||
    before.summary.jobs.some((j) => !base.summary.jobs.includes(j)) ||
    !same(live.selection.choices, selection.choices) ||
    !same(live.selection.offers, selection.offers) ||
    !same(live.selection.kits, selection.kits) ||
    (!added.length && !same(live, scoped)) ||
    (added.length &&
      !base.summary.operations.some(
        (o) => o.jobs.includes(added[0]) && o.positions.includes(row.slot.id),
      ))
  )
    return;
  if (
    pick.offer !== undefined &&
    !scoped.packet.offers.some((o) => o.id === pick.offer && o.part === part.id)
  )
    return;
  const current = selection.offers?.[part.id];
  const changeOffer = pick.offer !== undefined && current !== pick.offer;
  const next: Selection = {
    ...selection,
    choices:
      row.fit.selected === pick.part
        ? selection.choices
        : { ...selection.choices, [row.id]: part.id },
    offers: changeOffer
      ? { ...selection.offers, [part.id]: pick.offer! }
      : selection.offers,
  };
  const result = estimateVisit({ ...scoped, selection: next }, now);
  const site = result.draft.sites.find((s) => s.id === row.id)!;
  const line = result.draft.lines.find((l) => l.part.id === part.id);
  const offer = line?.selected;
  const changedSites = changeOffer
    ? result.draft.sites
        .filter(
          (s) => s.id !== row.id && !s.coveredBy && s.fit.selected === part.id,
        )
        .map((s) => s.id)
    : [];
  const installation = installationHold(row.fit.match, part);
  const blocked = !site.fit.selected
    ? site.fit.reason
    : pick.offer && !offer
      ? "This position is covered. Review kit allocation before changing the offer."
      : offer && line?.hold;
  // Normal A/B rules still decide whether the additional work is comparable.
  // Within that scope the candidate is constructed exclusively above. Never
  // compare a stored A to a substituted B by waiving evidence conflicts.
  const conflict =
    added.length && before.summary.jobs.length
      ? compareVisit(pinVisit(live, 1, now), base.summary, now, scoped)
          .conflicts[0]
      : undefined;
  const a = before.summary,
    b = result.summary;
  const delta =
    !blocked &&
    !conflict &&
    a.code === b.code &&
    a.total !== null &&
    b.total !== null &&
    !a.expired &&
    !b.expired &&
    a.minutes !== null &&
    b.minutes !== null &&
    a.charge !== null &&
    b.charge !== null &&
    a.parts !== null &&
    b.parts !== null
      ? {
          total: b.total - a.total,
          minutes: b.minutes - a.minutes,
          charge: b.charge - a.charge,
          parts: b.parts - a.parts,
        }
      : null;
  return {
    site,
    part,
    selection: next,
    added,
    changedSites,
    blocked,
    installation,
    conflict,
    delta,
    line,
    draft: result.draft,
    summary: b,
    changed: added.length > 0 || row.fit.selected !== part.id || changeOffer,
  };
}

export function confirmPart(
  live: Visit,
  scoped: Visit,
  pick: Intent,
  now: string,
  expected: string,
  confirmed: boolean,
) {
  if (previewRevision(live, scoped, now) !== expected) return;
  // The empty value is the existing Parts selector's explicit Unresolved.
  // Removing a choice never removes demand or changes the shared offer.
  if (!pick.part && !pick.offer && live === scoped) {
    const row = estimateVisit(live, now).draft.sites.find(
      (s) => s.id === pick.site,
    );
    if (!row?.fit.selected || row.fit.options.length < 2) return;
    return {
      ...live.selection,
      choices: { ...live.selection.choices, [pick.site]: "" },
    };
  }
  const check = previewPart(live, scoped, pick, now);
  if (
    !check ||
    check.blocked ||
    !check.changed ||
    (check.changedSites.length && !confirmed)
  )
    return;
  return check.selection;
}

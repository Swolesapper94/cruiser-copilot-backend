import { z } from "zod";
const id = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/);
const text = z.string().trim().min(1).max(180);
export const normalizePart = (v: string) =>
  v.toUpperCase().replace(/[\s-]/g, "");
export const siteSchema = z
  .string()
  .regex(/^(injectors\.holder@[1-6]|mounts\.two(Left|Right)|[AB][1-7])$/);
export const locationAssertion = z
  .strictObject({
    id,
    site: siteSchema,
    field: z.enum(["holder", "lowerMount", "inspection"]),
    scope: z.enum(["installed", "factory", "proposed", "inspection"]),
    original: text,
    normalized: text,
    source: text,
    locator: text,
    reviewer: text,
    date: z.iso
      .date()
      .refine(
        (d) => d <= new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      ),
    decision: z.enum([
      "verified",
      "removed",
      "reported",
      "purchased",
      "photographed",
      "planned",
      "conflicting",
      "partial",
      "recorded",
      "open",
    ]),
    supersedes: z.array(id).max(64),
  })
  .refine((a) => {
    if (a.normalized !== normalizePart(a.original)) return false;
    if (a.scope === "inspection")
      return (
        a.field === "inspection" &&
        /^[AB]/.test(a.site) &&
        ["partial", "recorded", "open"].includes(a.decision)
      );
    if (
      a.field !== (a.site.startsWith("injectors.") ? "holder" : "lowerMount") ||
      /^[AB]/.test(a.site)
    )
      return false;
    if (a.scope === "proposed")
      return ["planned", "purchased"].includes(a.decision);
    return (
      ["reported", "verified", "conflicting", "photographed"].includes(
        a.decision,
      ) ||
      (a.scope === "installed" && a.decision === "removed")
    );
  });
export type Assertion = z.infer<typeof locationAssertion>;
export function validJournal(t: {
  entries: { id: string }[];
  positions?: Assertion[];
}) {
  const seen = new Map<string, Assertion>();
  const entries = new Set(t.entries.map((e) => e.id));
  if (
    entries.size !== t.entries.length ||
    t.entries.length + (t.positions?.length ?? 0) > 2000
  )
    return false;
  for (const a of t.positions ?? []) {
    if (
      entries.has(a.id) ||
      seen.has(a.id) ||
      new Set(a.supersedes).size !== a.supersedes.length
    )
      return false;
    for (const id of a.supersedes) {
      const prev = seen.get(id);
      if (
        !prev ||
        prev.site !== a.site ||
        prev.scope !== a.scope ||
        prev.date > a.date ||
        !["verified", "removed", "open", "partial", "recorded"].includes(
          a.decision,
        )
      )
        return false;
    }
    seen.set(a.id, a);
  }
  return true;
}

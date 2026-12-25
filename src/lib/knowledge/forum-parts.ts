import type { EvidenceCatalog } from "@/lib/evidence/catalog";
import { vehicleGraph } from "./vehicle";

// This is an offline *review* join, never a classifier of post text. It accepts
// exact component IDs or unambiguous labels supplied in an assessed extraction.
// A shared term such as "pump", "housing" or "cover" cannot disambiguate a node.
const names = new Map<string, Set<string>>();
const key = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
function label(name: string, id: string) {
  const k = key(name);
  if (!names.has(k)) names.set(k, new Set());
  names.get(k)!.add(id);
}
for (const [group, assembly] of Object.entries(vehicleGraph.systems)) {
  label(assembly.name, group);
  for (const p of assembly.parts) {
    const id = group + "." + p.id;
    label(id, id);
    label(p.name, id);
  }
}
type RecordSnapshot = NonNullable<ReturnType<EvidenceCatalog["detail"]>>;
type ReviewInput = Pick<RecordSnapshot, "normalized" | "revision" | "state">;
export function inspectForumParts({
  normalized: doc,
  revision,
  state,
}: ReviewInput) {
  if (
    !["pending", "approved"].includes(state) ||
    doc.sourceKind !== "forum" ||
    doc.authorityTier !== 6 ||
    doc.forumThreadAssessment?.retrieval_disposition === "exclude"
  )
    return [];
  const blocks = new Map(doc.blocks.map((b) => [b.id, b]));
  const posts = new Map(doc.contentUnits.map((u) => [u.id, u]));
  return doc.forumUnitAssessments.flatMap((unit) => {
    const post = posts.get(unit.unitId);
    if (
      !post ||
      post.unitKind !== "forum_post" ||
      post.documentId !== doc.documentId ||
      unit.retrievalDisposition === "exclude" ||
      !unit.sourceBlockIds.length ||
      !unit.discourseRoles.some((r) =>
        [
          "problem_report",
          "diagnostic_hypothesis",
          "test_instruction",
          "test_result",
          "measurement",
          "repair_action",
          "outcome_report",
          "correction",
        ].includes(r),
      )
    )
      return [];
    for (const id of unit.sourceBlockIds) {
      const b = blocks.get(id);
      if (
        !b ||
        b.unitId !== unit.unitId ||
        b.documentId !== doc.documentId ||
        b.quotedDocumentId ||
        !["paragraph", "list", "table"].includes(b.blockKind)
      )
        return [];
    }
    // Never assume the original poster owns a vehicle mentioned in a reply.
    const seenEngines = new Set(
      doc.vehicleMentions
        .filter(
          (v) =>
            v.engineCode &&
            v.sourceBlockIds.some((id) => unit.sourceBlockIds.includes(id)),
        )
        .map((v) => v.engineCode!.toUpperCase().replace(/[ -]/g, "")),
    );
    if ([...seenEngines].some((code) => code !== "1HDT")) return [];
    const accepted = new Set<string>();
    for (const item of unit.components) {
      const matches = names.get(key(item));
      if (matches?.size === 1) accepted.add([...matches][0]);
    }
    return Array.from(accepted, (part) => {
      const [assembly, component] = part.split(".");
      return {
        status: "review-only",
        graphVersion: vehicleGraph.version,
        part,
        path:
          "/?assembly=" +
          assembly +
          (component ? "&component=" + component : ""),
        engineMention: seenEngines.size ? "1HD-T" : "unresolved",
        roles: unit.discourseRoles,
        disposition: unit.retrievalDisposition,
        source: {
          documentId: doc.documentId,
          revision,
          postId: post.id,
          blockIds: unit.sourceBlockIds,
        },
      };
    });
  });
}

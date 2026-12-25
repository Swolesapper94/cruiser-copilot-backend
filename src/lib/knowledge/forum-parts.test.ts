import { it, expect } from "vitest";
import { sampleExtraction } from "@/lib/evidence/fixtures";
import { normalizeExtraction } from "@/lib/evidence/normalize";
import { extractionPayloadSchema } from "@/lib/evidence/schemas";
import { inspectForumParts } from "./forum-parts";
function fixture() {
  const normalized = normalizeExtraction(
    extractionPayloadSchema.parse(sampleExtraction()),
  );
  normalized.vehicleMentions[0].engineCode = "1HD-T";
  normalized.forumUnitAssessments = [
    {
      unitId: normalized.contentUnits[0].id,
      sourceBlockIds: [normalized.blocks[0].id],
      discourseRoles: ["problem_report"],
      automotiveRelevance: 1,
      threadTopicRelevance: 1,
      constructiveness: 1,
      helpfulness: 1,
      evidenceStrength: "anecdotal",
      sentiment: "neutral",
      systems: ["fuel"],
      components: ["pump.delivery", "Delivery valves", "Cover", "pump"],
      symptoms: [],
      retrievalDisposition: "human_review",
      dispositionReasons: [],
      extractionConfidence: 1,
    },
  ];
  return { normalized, revision: "synthetic", state: "pending" as const };
}
it("maps only exact assessed references and never exports the post, author or claimed fix", () => {
  const record = fixture();
  const rows = inspectForumParts(record);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({
    part: "pump.delivery",
    status: "review-only",
    engineMention: "1HD-T",
    path: "/?assembly=pump&component=delivery",
    source: { revision: "synthetic" },
  });
  expect(JSON.stringify(rows)).not.toMatch(
    /Placeholder|owner|rootCause|score|specification|http:/,
  );
  expect(inspectForumParts({ ...record, state: "withdrawn" })).toEqual([]);
  expect(inspectForumParts({ ...record, state: "rejected" })).toEqual([]);
});
it("rejects cross-post attribution, quotations, unrelated engines and excluded posts", () => {
  const record = fixture(),
    d = record.normalized,
    a = d.forumUnitAssessments[0];
  a.sourceBlockIds = [d.blocks[1].id];
  expect(inspectForumParts(record)).toEqual([]);
  a.sourceBlockIds = [d.blocks[0].id];
  d.blocks[0].blockKind = "quote";
  expect(inspectForumParts(record)).toEqual([]);
  d.blocks[0].blockKind = "paragraph";
  d.vehicleMentions[0].engineCode = "1HD-FT";
  expect(inspectForumParts(record)).toEqual([]);
  d.vehicleMentions = [];
  expect(inspectForumParts(record)[0].engineMention).toBe("unresolved");
  a.retrievalDisposition = "exclude";
  expect(inspectForumParts(record)).toEqual([]);
});

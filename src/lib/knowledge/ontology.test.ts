import { expect, it } from "vitest";
import { EvidenceCatalog } from "@/lib/evidence/catalog";
import { sampleManualExtraction } from "@/lib/evidence/fixtures";
import { newSession } from "@/lib/store";
import {
  inspectTopics,
  interviewBranch,
  knowledgeForSession,
  topics,
} from "./ontology";
import { HYPOTHESES } from "@/lib/diagnostic-policy/rules";
import { evaluateSession } from "@/lib/diagnostic-policy/engine";

function scenario() {
  const s = newSession("test", "Fixture");
  Object.assign(s.vehicle, {
    modelCode: "HDJ80",
    engineCode: "1HD-T",
    series: "80",
    identificationConfidence: "user-confirmed",
  });
  s.answers = [
    ["complaint-category", "wont-start"],
    ["cranking-speed", "normal"],
    ["does-it-start", "never-starts"],
  ].map(([questionId, value]) => ({
    questionId,
    value,
    answeredAt: s.createdAt,
  }));
  return s;
}

function fixture(completeness = "sufficient") {
  return {
    ...sampleManualExtraction(),
    extractor_version: "workshop-topics.1",
    content_units: [
      {
        local_id: "p1",
        unit_kind: "manual_page",
        sequence_number: 7,
        external_id: "TEST-5",
        blocks: [
          { local_id: "b1", block_kind: "heading", text: "Synthetic heading" },
        ],
      },
    ],
    applicability: [
      {
        local_id: "a1",
        model_codes: ["HDJ80"],
        engine_codes: ["1HD-T"],
        series: ["80"],
        completeness,
      },
    ],
    claims: [
      {
        local_id: "c1",
        claim_kind: "diagnostic_hypothesis",
        claim_basis: "oem_published",
        subject: "normal-no-start",
        predicate: "lists_candidate",
        object_text: "timing",
        applicability_local_id: "a1",
        assertion_strength: "suggested",
        source_block_local_ids: ["b1"],
        source_quote: "Synthetic heading",
        extraction_confidence: 1,
      },
    ],
  };
}
async function reviewed(completeness = "sufficient") {
  const catalog = new EvidenceCatalog();
  const result = await catalog.ingest(fixture(completeness));
  expect(result.errors).toEqual([]);
  const id = result.normalized!.documentId;
  const revision = catalog.detail(id)!.revision;
  expect(inspectTopics(result.normalized!)).toHaveLength(1);
  expect(knowledgeForSession(scenario(), catalog)).toEqual([]);
  await catalog.review(id, {
    decision: "approved",
    revision,
    reviewer: "fixture",
    note: "Synthetic fixture only",
    checks: {
      applicability: true,
      quotations: true,
      provenance: true,
      flags: true,
    },
    rights: { basis: "owned", reference: "synthetic fixture" },
  });
  return { catalog, id, revision };
}
it("joins approved topics to test IDs without changing diagnosis and honors withdrawal", async () => {
  const { catalog, id, revision } = await reviewed();
  const session = scenario();
  const edges = knowledgeForSession(session, catalog);
  expect(edges).toMatchObject([
    {
      topic: "timing",
      revision,
      source: { pdfPage: 7, printedPage: "TEST-5" },
    },
  ]);
  expect(edges[0].testIds).toContain("measure-plunger-stroke");
  expect(edges[0].pumpComponentIds).toContain("timer");
  expect(edges[0].relatedPumpModeIds).toEqual(["mounted-timing"]);
  const otherFrame = scenario();
  otherFrame.vehicle.modelCode = "HDJ81V";
  expect(knowledgeForSession(otherFrame, catalog)).toEqual([]);
  expect(JSON.stringify(edges)).not.toContain("Synthetic heading");
  expect(catalog.store.activeChunks()).toEqual([]);
  expect(evaluateSession(session, catalog.store)).toEqual(
    evaluateSession(session, new EvidenceCatalog().store),
  );
  await catalog.review(id, {
    decision: "withdrawn",
    revision,
    reviewer: "fixture",
    note: "Removed synthetic material",
  });
  expect(knowledgeForSession(session, catalog)).toEqual([]);
});
it("rejects incomplete scope, other engines and delayed starts", async () => {
  const { catalog } = await reviewed();
  const s = scenario();
  expect(knowledgeForSession(s, (await reviewed("partial")).catalog)).toEqual(
    [],
  );
  s.vehicle.engineCode = "1HZ";
  expect(knowledgeForSession(s, catalog)).toEqual([]);
  s.vehicle.engineCode = "1HD-T";
  s.answers[2].value = "starts-after-long-crank";
  expect(knowledgeForSession(s, catalog)).toEqual([]);
  s.answers[1].value = "no-crank";
  expect(interviewBranch(s)).toBe("no-crank");
  expect(knowledgeForSession(s, catalog)).toEqual([]);
});
it("maps only existing hypotheses", () => {
  for (const t of Object.values(topics))
    if ("hypothesis" in t && t.hypothesis)
      expect(HYPOTHESES.map((h) => h.id)).toContain(t.hypothesis);
});

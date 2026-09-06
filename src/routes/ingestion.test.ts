import request from "supertest";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "@/server";
import { env } from "@/lib/config/env";
import { evidenceCatalog } from "@/lib/evidence/catalog";
import { sampleManualExtraction } from "@/lib/evidence/fixtures";
const app = createApp();
const key = "test-only-reviewer-key-at-least-24";
const original = env.INGESTION_ADMIN_TOKEN;
beforeEach(async () => {
  env.INGESTION_ADMIN_TOKEN = key;
  await evidenceCatalog.reset();
});
afterEach(async () => {
  env.INGESTION_ADMIN_TOKEN = original;
  await evidenceCatalog.reset();
});
const auth = { authorization: `Bearer ${key}` };

describe("Evidence review API", () => {
  it("protects imports, queue, details and all decisions", async () => {
    for (const route of ["/status", "/documents/missing"])
      await request(app)
        .get("/api/ingestion" + route)
        .expect(401);
    await request(app)
      .post("/api/ingestion/extractions")
      .send(sampleManualExtraction())
      .expect(401);
    await request(app)
      .post("/api/ingestion/documents/missing/review")
      .send({})
      .expect(401);
    await request(app)
      .delete("/api/ingestion/documents/missing")
      .send({ revision: "x" })
      .expect(401);
  });
  it("requires a revision and rights review, then supports withdrawal and source deletion", async () => {
    const imported = await request(app)
      .post("/api/ingestion/extractions")
      .set(auth)
      .send(sampleManualExtraction())
      .expect(201);
    expect(imported.body.held_for_review).toBe(true);
    const url = `/api/ingestion/documents/${imported.body.document_id}`;
    const detail = await request(app).get(url).set(auth).expect(200);
    expect(detail.headers["cache-control"]).toBe("no-store");
    expect(detail.body.normalized.blocks.length).toBeGreaterThan(0);
    await request(app)
      .post(url + "/approve")
      .set(auth)
      .send({ reviewer: "Admin" })
      .expect(400);
    const decision = {
      revision: detail.body.revision,
      decision: "approved",
      reviewer: "Test reviewer",
      note: "Reviewed synthetic test document.",
      rights: { basis: "owned", reference: "Repository test fixture only." },
      checks: {
        provenance: true,
        applicability: true,
        quotations: true,
        flags: true,
      },
    };
    await request(app)
      .post(url + "/review")
      .set(auth)
      .send({ ...decision, revision: "stale" })
      .expect(409);
    await request(app)
      .post(url + "/review")
      .set(auth)
      .send(decision)
      .expect(200);
    expect(evidenceCatalog.store.activeChunks().length).toBeGreaterThan(0);
    await request(app)
      .post(url + "/review")
      .set(auth)
      .send({
        revision: detail.body.revision,
        decision: "withdrawn",
        reviewer: "Test reviewer",
        note: "Test permission withdrawn.",
      })
      .expect(200);
    expect(evidenceCatalog.store.activeChunks()).toEqual([]);
    await request(app)
      .delete(url)
      .set(auth)
      .send({ revision: detail.body.revision })
      .expect(204);
    await request(app).get(url).set(auth).expect(404);
  });
});

import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { EvidenceCatalog } from "./catalog";
import { sampleExtraction, sampleManualExtraction } from "./fixtures";
import type { ReviewDecision } from "./decisions";

const temporaryDirectories: string[] = [];
afterEach(async () => {
  await Promise.all(
    temporaryDirectories
      .splice(0)
      .map((directory) => rm(directory, { recursive: true, force: true })),
  );
});
async function catalogPath() {
  const directory = await mkdtemp(
    path.join(tmpdir(), "cruiser-evidence-store-"),
  );
  temporaryDirectories.push(directory);
  return path.join(directory, "evidence.json");
}
function approval(revision: string): ReviewDecision {
  return {
    revision,
    decision: "approved",
    reviewer: "test-reviewer",
    note: "Reviewed synthetic fixture only.",
    rights: { basis: "owned", reference: "Repository synthetic test fixture." },
    checks: {
      provenance: true,
      applicability: true,
      quotations: true,
      flags: true,
    },
  };
}

describe("EvidenceCatalog review lifecycle", () => {
  it("holds unflagged manuals, records approval provenance and restores it after restart", async () => {
    const filePath = await catalogPath();
    const catalog = new EvidenceCatalog(filePath);
    const result = await catalog.ingest(sampleManualExtraction());
    const id = result.normalized!.documentId;
    expect(catalog.store.activeChunks()).toEqual([]);
    expect(catalog.detail(id)?.state).toBe("pending");
    const decision = approval(catalog.detail(id)!.revision);
    await catalog.review(id, decision);
    const restarted = new EvidenceCatalog(filePath);
    expect(restarted.store.activeChunks().length).toBeGreaterThan(0);
    expect(restarted.detail(id)?.history[0]).toMatchObject(decision);
  });

  it("preserves an exact duplicate's decision but resets changed and reverted revisions", async () => {
    const catalog = new EvidenceCatalog();
    const original = sampleExtraction();
    const result = await catalog.ingest(original);
    const id = result.normalized!.documentId;
    const revision = catalog.detail(id)!.revision;
    await catalog.review(id, approval(revision));
    expect((await catalog.ingest(original)).duplicate).toBe(true);
    expect(catalog.detail(id)?.state).toBe("approved");
    const revised = { ...original, extractor_version: "revised-extractor" };
    const changed = await catalog.ingest(revised);
    expect(catalog.detail(id)?.state).toBe("pending");
    expect(catalog.store.activeChunks()).toEqual([]);
    expect(changed.chunks.map((chunk) => chunk.id)).not.toEqual(
      result.chunks.map((chunk) => chunk.id),
    );
    await expect(catalog.review(id, approval(revision))).rejects.toThrow(
      "evidence_revision_changed",
    );
    await catalog.ingest(original);
    expect(catalog.detail(id)?.state).toBe("pending");
    expect(catalog.detail(id)?.history).toHaveLength(1);
  });

  it("rejects incomplete approval and removes withdrawn evidence from retrieval immediately", async () => {
    const filePath = await catalogPath();
    const catalog = new EvidenceCatalog(filePath);
    const { normalized } = await catalog.ingest(sampleExtraction());
    const id = normalized!.documentId;
    const revision = catalog.detail(id)!.revision;
    await expect(
      catalog.review(id, { ...approval(revision), rights: undefined }),
    ).rejects.toThrow();
    expect(catalog.store.activeChunks()).toEqual([]);
    await catalog.review(id, approval(revision));
    await catalog.review(id, {
      revision,
      decision: "withdrawn",
      reviewer: "reviewer",
      note: "Permission was withdrawn.",
    });
    expect(catalog.store.activeChunks()).toEqual([]);
    await expect(catalog.review(id, approval(revision))).rejects.toThrow(
      "withdrawn_revision_cannot_be_approved",
    );
    expect(new EvidenceCatalog(filePath).store.activeChunks()).toEqual([]);
    await catalog.remove(id, revision);
    expect(new EvidenceCatalog(filePath).summaries()).toEqual([]);
  });

  it("flags matching content at different URLs as duplicates", async () => {
    const catalog = new EvidenceCatalog();
    const original = sampleExtraction();
    const first = await catalog.ingest(original);
    const copy = structuredClone(original) as {
      snapshot: Record<string, unknown>;
      document: Record<string, unknown>;
    };
    copy.snapshot.canonical_url = "https://forum.example.test/threads/mirror.2";
    copy.snapshot.retrieved_url = copy.snapshot.canonical_url;
    copy.document.canonical_url = copy.snapshot.canonical_url;
    await catalog.ingest(copy);
    expect(catalog.summaries()).toHaveLength(2);
    expect(catalog.summaries()[1].duplicateDocumentIds).toEqual([
      first.normalized!.documentId,
    ]);
    expect(catalog.store.activeChunks()).toEqual([]);
  });

  it("migrates old approvals to pending without inventing reviewer or reuse rights", async () => {
    const filePath = await catalogPath();
    const old = sampleExtraction();
    await writeFile(
      filePath,
      JSON.stringify({
        version: 1,
        extractions: [old],
        approvedDocumentIds: ["ignored"],
      }),
    );
    const catalog = new EvidenceCatalog(filePath);
    expect(catalog.summaries()[0].state).toBe("pending");
    expect(catalog.store.activeChunks()).toEqual([]);
  });

  it("does not publish a mutation when its disk write fails, and recovers for later writes", async () => {
    const filePath = await catalogPath();
    const catalog = new EvidenceCatalog(filePath);
    await catalog.ingest(sampleExtraction());
    const id = catalog.summaries()[0].documentId;
    // Occupy the temporary file path with a directory to force a write failure.
    const { mkdir } = await import("node:fs/promises");
    await mkdir(filePath + ".tmp");
    await expect(
      catalog.review(id, approval(catalog.detail(id)!.revision)),
    ).rejects.toThrow();
    expect(catalog.store.activeChunks()).toEqual([]);
    await rm(filePath + ".tmp", { recursive: true });
    await catalog.review(id, approval(catalog.detail(id)!.revision));
    expect(catalog.store.activeChunks().length).toBeGreaterThan(0);
  });
});

import { mkdir, rename, writeFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { z } from "zod";

import { env } from "@/lib/config/env";
import { contentHash } from "./normalize";
import { EvidenceStore, type IngestionResult } from "./store";
import { extractionPayloadSchema, type ExtractionPayload } from "./schemas";
import {
  EvidenceReviewError,
  reviewDecisionSchema,
  type ReviewDecision,
  type ReviewEvent,
  type ReviewState,
} from "./decisions";

interface CatalogRecord {
  documentId: string;
  revision: string;
  textHash: string;
  importedAt: string;
  payload: ExtractionPayload;
  history: ReviewEvent[];
  reviewEventId?: string;
}
interface CatalogFile {
  version: 2;
  records: CatalogRecord[];
}

const recordSchema = z.object({
  documentId: z.string(),
  revision: z.string(),
  textHash: z.string(),
  importedAt: z.string().datetime(),
  payload: extractionPayloadSchema,
  reviewEventId: z.string().optional(),
  history: z.array(
    z
      .object({
        id: z.string(),
        at: z.string().datetime(),
        revision: z.string(),
        decision: z.enum(["approved", "rejected", "withdrawn"]),
        reviewer: z.string(),
        note: z.string(),
        rights: z
          .object({
            basis: z.enum([
              "licensed",
              "written_permission",
              "owned",
              "public_domain",
            ]),
            reference: z.string(),
          })
          .optional(),
        checks: z
          .object({
            provenance: z.literal(true),
            applicability: z.literal(true),
            quotations: z.literal(true),
            flags: z.literal(true),
          })
          .optional(),
      })
      .superRefine((event, ctx) => {
        if (event.decision === "approved" && (!event.rights || !event.checks)) {
          ctx.addIssue({
            code: "custom",
            message: "Incomplete persisted approval.",
          });
        }
      }),
  ),
});

function stateFor(record: CatalogRecord): ReviewState {
  return (
    record.history.find(
      (event) =>
        event.id === record.reviewEventId && event.revision === record.revision,
    )?.decision ?? "pending"
  );
}

/** Single-process catalog: persist each candidate before exposing it to retrieval. */
export class EvidenceCatalog {
  private index = new EvidenceStore();
  private state: CatalogFile = { version: 2, records: [] };
  private writeChain: Promise<unknown> = Promise.resolve();

  get store(): EvidenceStore {
    return this.index;
  }
  get persistent(): boolean {
    return Boolean(this.filePath);
  }

  constructor(private readonly filePath?: string) {
    if (filePath) this.loadFromDisk();
  }

  private makeRecord(
    payload: ExtractionPayload,
    documentId: string,
    history: ReviewEvent[] = [],
  ): CatalogRecord {
    return {
      documentId,
      revision: contentHash(JSON.stringify(payload)),
      textHash: contentHash(
        payload.content_units
          .flatMap((unit) =>
            unit.blocks.map((block) => block.text.replace(/\s+/g, " ").trim()),
          )
          .join("\n"),
      ),
      importedAt: new Date().toISOString(),
      payload,
      history,
    };
  }

  private buildIndex(state: CatalogFile): EvidenceStore {
    const store = new EvidenceStore();
    for (const record of state.records) {
      const result = store.ingest(record.payload);
      if (
        !result.ok ||
        result.normalized?.documentId !== record.documentId ||
        contentHash(JSON.stringify(record.payload)) !== record.revision
      ) {
        throw new Error("invalid_evidence_catalog_record");
      }
      if (stateFor(record) === "approved")
        store.approveDocument(record.documentId, "reviewed-catalog");
    }
    return store;
  }

  private loadFromDisk(): void {
    try {
      const parsed = JSON.parse(readFileSync(this.filePath!, "utf8"));
      if (parsed.version === 1 && Array.isArray(parsed.extractions)) {
        // Legacy approvals lacked reviewer, revision and rights. Preserve their
        // material but require review again rather than invent attestations.
        for (const extraction of parsed.extractions) {
          const payload = extractionPayloadSchema.parse(extraction);
          const result = new EvidenceStore().ingest(payload);
          if (!result.ok || !result.normalized)
            throw new Error("invalid_legacy_extraction");
          this.state.records.push(
            this.makeRecord(payload, result.normalized.documentId),
          );
        }
      } else {
        this.state = z
          .object({ version: z.literal(2), records: z.array(recordSchema) })
          .parse(parsed);
      }
      this.index = this.buildIndex(this.state);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }

  private exclusive<T>(action: () => Promise<T>): Promise<T> {
    const operation = this.writeChain.then(action);
    this.writeChain = operation.catch(() => undefined);
    return operation;
  }

  private async commit(state: CatalogFile): Promise<void> {
    const index = this.buildIndex(state);
    if (this.filePath) {
      await mkdir(path.dirname(this.filePath), { recursive: true });
      const temporary = `${this.filePath}.tmp`;
      await writeFile(temporary, JSON.stringify(state, null, 2), {
        encoding: "utf8",
        mode: 0o600,
      });
      await rename(temporary, this.filePath);
    }
    this.state = state;
    this.index = index;
  }

  ingest(input: unknown): Promise<IngestionResult> {
    return this.exclusive(async () => {
      const result = new EvidenceStore().ingest(input);
      if (!result.ok || !result.normalized) return result;
      const payload = extractionPayloadSchema.parse(input);
      const documentId = result.normalized.documentId;
      const prior = this.state.records.find(
        (record) => record.documentId === documentId,
      );
      const record = this.makeRecord(payload, documentId, prior?.history);
      if (prior?.revision === record.revision) {
        return {
          ...result,
          duplicate: true,
          heldForReview: stateFor(prior) !== "approved",
        };
      }
      await this.commit({
        version: 2,
        records: [
          ...this.state.records.filter(
            (entry) => entry.documentId !== documentId,
          ),
          record,
        ],
      });
      return { ...result, duplicate: false };
    });
  }

  review(documentId: string, input: ReviewDecision): Promise<void> {
    return this.exclusive(async () => {
      const decision = reviewDecisionSchema.parse(input);
      const record = this.state.records.find(
        (entry) => entry.documentId === documentId,
      );
      if (!record)
        throw new EvidenceReviewError("evidence_document_not_found", 404);
      if (record.revision !== decision.revision)
        throw new EvidenceReviewError("evidence_revision_changed");
      if (
        record.history.some(
          (event) =>
            event.revision === record.revision &&
            event.decision === "withdrawn",
        ) &&
        decision.decision === "approved"
      ) {
        throw new EvidenceReviewError("withdrawn_revision_cannot_be_approved");
      }
      const event: ReviewEvent = {
        ...decision,
        id: randomUUID(),
        at: new Date().toISOString(),
      };
      await this.commit({
        version: 2,
        records: this.state.records.map((entry) =>
          entry.documentId === documentId
            ? {
                ...entry,
                reviewEventId: event.id,
                history: [...entry.history, event],
              }
            : entry,
        ),
      });
    });
  }

  summaries() {
    return this.store.summaries().map((summary) => {
      const record = this.state.records.find(
        (entry) => entry.documentId === summary.documentId,
      )!;
      return {
        ...summary,
        revision: record.revision,
        state: stateFor(record),
        importedAt: record.importedAt,
        sourceKind: record.payload.source.source_kind,
        duplicateDocumentIds: this.state.records
          .filter(
            (entry) =>
              entry.documentId !== record.documentId &&
              entry.textHash === record.textHash,
          )
          .map((entry) => entry.documentId),
      };
    });
  }

  detail(documentId: string) {
    const record = this.state.records.find(
      (entry) => entry.documentId === documentId,
    );
    if (!record) return undefined;
    const inspected = new EvidenceStore().ingest(record.payload);
    return structuredClone({
      ...this.summaries().find((entry) => entry.documentId === documentId)!,
      extraction: record.payload,
      normalized: inspected.normalized!,
      flags: inspected.reviewFlags,
      warnings: inspected.warnings,
      quality: inspected.quality,
      history: record.history,
    });
  }

  /** Removes stored text and its retrieval entries for source deletion requests. */
  remove(documentId: string, revision: string): Promise<void> {
    return this.exclusive(async () => {
      const record = this.state.records.find(
        (entry) => entry.documentId === documentId,
      );
      if (!record)
        throw new EvidenceReviewError("evidence_document_not_found", 404);
      if (record.revision !== revision)
        throw new EvidenceReviewError("evidence_revision_changed");
      await this.commit({
        version: 2,
        records: this.state.records.filter(
          (entry) => entry.documentId !== documentId,
        ),
      });
    });
  }

  reset(): Promise<void> {
    return this.exclusive(() => this.commit({ version: 2, records: [] }));
  }
}

export const evidenceCatalog = new EvidenceCatalog(
  env.EVIDENCE_STORE_PATH ? path.resolve(env.EVIDENCE_STORE_PATH) : undefined,
);

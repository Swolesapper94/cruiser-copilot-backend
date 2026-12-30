// Offline only. This module is never imported by the public catalog or the API.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import type { PGlite } from "@electric-sql/pglite";
import { digest, type Prepared } from "./reference";
import type { Profile } from "./configuration";

const key = z.string().trim().min(1).max(140);
const pageNo = z.number().int().positive();
export const sourceSchema = z.strictObject({
  kind: z.enum(["manual", "catalog", "photos"]),
  edition: key,
  permission: z.literal("private-review"),
  file: z.string().min(1),
  ocr: z.boolean().optional(),
  sha256: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .optional(),
});
export const manifestSchema = z.strictObject({
  configuration: key,
  sources: z.array(sourceSchema).min(1),
});
type Source = z.infer<typeof sourceSchema>;
type Observation = {
  locator: string;
  alias: string | null;
  state: "unresolved" | "conflict" | "skipped" | "candidate";
  reason: string;
  payload: unknown;
};
type Scope = {
  profile: Profile;
  reference: Prepared;
  available: Map<string, string>;
};
const page = z.object({
  page: pageNo,
  reason: z.enum(["text", "read-error", "needs-ocr", "ocr-text", "ocr-failed"]),
  blocks: z.array(
    z.object({
      text: z.string(),
      local_id: key,
      ocr_derived: z.boolean(),
      block_kind: key,
      units: z.array(z.string()),
    }),
  ),
});
const manual = z.object({ version: key, pages: z.array(page).min(1) });
const option = z.object({
  part_number: z.string(),
  period: z.string(),
  application: z.string(),
});
const call = z.object({
  code: z.string(),
  boxes: z.array(z.array(z.number())),
  candidates: z.array(option),
});
const atlas = z.object({
  version: z.literal(1),
  vehicleKey: key,
  vehicle: z.object({
    frame_prefix: key,
    engine: key,
    market: key,
    production_month: key,
    transmission: key,
  }),
  drawings: z
    .array(
      z.object({
        id: key,
        group: key,
        source_page: pageNo,
        month_in_range: z.boolean(),
        in_frame_group: z.boolean(),
        status: key,
      }),
    )
    .min(1),
  views: z.record(key, z.array(call)),
  prior: z
    .record(
      key,
      z.object({ groups: z.array(key), links: z.record(key, z.string()) }),
    )
    .default({}),
});
const photos = z.object({
  schema: z.literal(1),
  vehicle: key,
  items: z.array(
    z.object({
      id: key,
      kind: z.enum(["diagram", "photo"]),
      targets: z.array(key),
      asset: key,
    }),
  ),
});
export const sha = (bytes: Buffer | string) =>
  createHash("sha256").update(bytes).digest("hex");

function suggest(
  scope: Scope,
  locator: string,
  targets: string[],
  payload: unknown,
  conflict?: string,
): Observation {
  const unique = [...new Set(targets)];
  const alias =
    unique.length === 1 && scope.available.has(unique[0]) ? unique[0] : null;
  if (
    conflict ||
    (alias && scope.available.get(alias) === "excluded") ||
    unique.some((t) => !scope.available.has(t))
  )
    return {
      locator,
      alias,
      state: "conflict",
      reason: conflict ?? (alias ? "equipment-excluded" : "unknown-target"),
      payload,
    };
  if (!alias)
    return {
      locator,
      alias,
      state: "unresolved",
      reason: unique.length ? "multiple-targets" : "no-match",
      payload,
    };
  return {
    locator,
    alias,
    state: "candidate",
    reason:
      scope.available.get(alias) === "unknown"
        ? "equipment-unknown"
        : "reference-match",
    payload,
  };
}

export function manualRows(scope: Scope, edition: string, input: unknown) {
  const { pages } = manual.parse(input);
  const refs = scope.reference.pages.filter((p) => p.manual === edition);
  const result: Observation[] = [];
  for (const [index, p] of pages.entries()) {
    if (p.page !== index + 1) throw Error("Missing page in extraction");
    const locator = "page/" + p.page,
      matches = refs.filter((r) => r.pdf_page === p.page);
    const payload = {
      extraction: p.reason,
      blocks: p.blocks,
      anchors: matches.map((m) => ({ alias: m.alias, printed: m.printed })),
    };
    if (!p.blocks.length)
      result.push({
        locator,
        alias: null,
        reason: p.reason,
        state: "skipped",
        payload,
      });
    else if (p.reason === "ocr-text")
      result.push({
        locator,
        alias: null,
        state: "unresolved",
        reason: "ocr-review",
        payload,
      });
    else {
      // Only propose a page citation when its printed marker also agrees.
      const compact = p.blocks
        .slice(0, 5)
        .map((b) => b.text.toUpperCase())
        .join(" ")
        .replace(/[–—]/g, "-")
        .replace(/\s*-\s*/g, "-");
      const matchesPrint = matches.filter((r) =>
        compact.split(/[^A-Z0-9-]+/).includes(r.printed.toUpperCase()),
      );
      result.push(
        suggest(
          scope,
          locator,
          matchesPrint.map((r) => r.alias),
          payload,
          matches.length && !matchesPrint.length ? "check-edition" : undefined,
        ),
      );
    }
  }
  for (const n of new Set(
    refs.map((r) => r.pdf_page).filter((n) => n > pages.length),
  ))
    result.push({
      locator: "missing/" + n,
      alias: null,
      state: "skipped",
      reason: "missing-page",
      payload: { page: n },
    });
  return result;
}

export function drawingRows(scope: Scope, input: unknown) {
  const d = atlas.parse(input),
    c = scope.profile,
    v = d.vehicle;
  const transmission = /\bautomatic\b/i.test(v.transmission)
    ? 1
    : /\bmanual\b/i.test(v.transmission)
      ? 0
      : undefined;
  if (
    v.frame_prefix !== c.model ||
    v.engine !== c.engine ||
    v.market !== c.market ||
    v.production_month !== c.month ||
    transmission === undefined ||
    transmission !== c.options.transmission
  )
    throw Error("Reference scope mismatch");
  const ids = new Set(d.drawings.map((x) => x.id));
  if (
    ids.size !== d.drawings.length ||
    Object.keys(d.views).length !== ids.size
  )
    throw Error("Incomplete catalog");
  const result: Observation[] = [];
  for (const plate of d.drawings) {
    if (!Object.hasOwn(d.views, plate.id)) throw Error("Missing drawing");
    const prefix = "view/" + plate.id,
      prior = d.prior[plate.id];
    const conflict =
      !plate.in_frame_group ||
      !plate.month_in_range ||
      plate.status !== "candidate"
        ? "application-conflict"
        : prior && !prior.groups.includes(plate.group)
          ? "group-conflict"
          : undefined;
    // Original drawing and box coordinates remain local. A diagram code, an
    // orderable part number and a viewer alias have different meanings.
    result.push(suggest(scope, prefix, [], plate, conflict));
    for (const [i, row] of d.views[plate.id].entries()) {
      const old =
        prior && Object.hasOwn(prior.links, row.code)
          ? prior.links[row.code]
          : undefined;
      const current: string[] = scope.reference.services
        .filter((s) => s.drawing === plate.id && s.callout === row.code)
        .map((s) => s.target);
      if (old) current.push(old);
      result.push(
        suggest(
          scope,
          prefix + "/call/" + i,
          current,
          { ...row, page: plate.source_page, targets: current },
          conflict ??
            (new Set(current).size > 1 ? "disputed-target" : undefined),
        ),
      );
    }
  }
  return result;
}

function photoRows(scope: Scope, input: unknown) {
  const d = photos.parse(input);
  return d.items
    .filter((x) => x.kind === "photo")
    .map((x) =>
      suggest(scope, "photo/" + x.id, x.targets, {
        targets: x.targets,
        asset: x.asset,
      }),
    );
}
type Input = { source: Source; bytes: Buffer };
const readJson = (bytes: Buffer): unknown => JSON.parse(bytes.toString("utf8"));
function extractPdf(bytes: Buffer, ocr = false) {
  const script = fileURLToPath(
    new URL("../../../services/ingestion/catalog_pages.py", import.meta.url),
  );
  return readJson(
    execFileSync("python3", ["-B", script, ...(ocr ? ["--ocr"] : [])], {
      input: bytes,
      maxBuffer: 96 * 1024 * 1024,
      stdio: ["pipe", "pipe", "pipe"],
      timeout: 600000,
    }),
  );
}

// Parse only local operator-selected files. Validate every input before
// committing anything. Hash scope + release + bytes + parser revision for retries.
export async function stage(
  db: PGlite,
  p: Prepared,
  profile: Profile,
  inputs: Input[],
) {
  if (!inputs.length) throw Error("Empty intake");
  const { rows } = await db.query<{ alias: string; status: string }>(
    "SELECT alias,status FROM catalog.applicability WHERE release_id=$1 AND configuration=$2",
    [p.release, profile.id],
  );
  if (rows.length !== p.nodes.length) throw Error("Unknown profile");
  const scope: Scope = {
    profile,
    reference: p,
    available: new Map(rows.map((r) => [r.alias, r.status])),
  };
  const owners = new Set<string>();
  const jobs: {
    id: string;
    key: string[];
    source: Source;
    observations: Observation[];
  }[] = [];
  for (const input of inputs) {
    const source = sourceSchema.parse(input.source),
      { bytes } = input;
    const hash = sha(bytes);
    if (source.sha256 && source.sha256 !== hash)
      throw Error("Source digest mismatch");
    const ocr = source.ocr
      ? execFileSync("tesseract", ["--version"], { encoding: "utf8" }).split(
          "\n",
        )[0]
      : "";
    const parser =
      "catalog.v2" +
      ocr +
      (source.kind === "manual"
        ? "-pypdf-" +
          execFileSync(
            "python3",
            ["-c", "import pypdf;print(pypdf.__version__)"],
            { encoding: "utf8" },
          ).trim()
        : "");
    const key = [
      p.release,
      profile.id,
      source.kind,
      source.edition,
      hash,
      parser,
    ];
    const id = digest(key);
    const doc = source.kind === "manual" ? null : readJson(bytes);
    if (source.kind === "catalog")
      owners.add(
        atlas.shape.vehicleKey.parse(
          (doc as { vehicleKey: string }).vehicleKey,
        ),
      );
    if (source.kind === "photos")
      owners.add(
        sha(
          "scope:" +
            photos.shape.vehicle.parse((doc as { vehicle: string }).vehicle),
        ),
      );
    if (jobs.some((j) => j.id === id)) continue;
    const exists = (
      await db.query("SELECT id FROM catalog_intake.job WHERE id=$1", [id])
    ).rows.length;
    const observations = exists
      ? []
      : source.kind === "manual"
        ? manualRows(scope, source.edition, extractPdf(bytes, source.ocr))
        : source.kind === "catalog"
          ? drawingRows(scope, doc)
          : photoRows(scope, doc);
    jobs.push({ id, key, source, observations });
  }
  if (
    owners.size > 1 ||
    (inputs.some((i) => i.source.kind === "photos") &&
      !inputs.some((i) => i.source.kind === "catalog"))
  )
    throw Error("Photographs require a matching owner catalog");
  return db.transaction(async (tx) => {
    const results = [];
    for (const job of jobs) {
      const { rows } = await tx.query(
        `INSERT INTO catalog_intake.job
    (id,release_id,configuration,source_kind,edition,source_digest,extractor,permission)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT DO NOTHING RETURNING id`,
        [job.id, ...job.key, job.source.permission],
      );
      if (rows.length) {
        if (!job.observations.length) throw Error("Empty source");
        for (let start = 0; start < job.observations.length; start += 250) {
          const slice = job.observations
            .slice(start, start + 250)
            .map((o) => ({ ...o, job: job.id, release_id: p.release }));
          await tx.query(
            `INSERT INTO catalog_intake.observation
       SELECT * FROM jsonb_populate_recordset(NULL::catalog_intake.observation,$1::jsonb)`,
            [JSON.stringify(slice)],
          );
        }
      }
      const counts = await tx.query<{ state: string; n: number }>(
        "SELECT state,count(*)::int n FROM catalog_intake.observation WHERE job=$1 GROUP BY state",
        [job.id],
      );
      results.push({
        job: job.id,
        kind: job.source.kind,
        inserted: !!rows.length,
        counts: Object.fromEntries(counts.rows.map((s) => [s.state, s.n])),
      });
    }
    return results;
  });
}

// Only return the review coordinates and decision basis. Keep raw source
// payloads out of command output, even when an operator redirects the queue.
export async function reviewQueue(db: PGlite, job: string) {
  if (!/^[a-f0-9]{64}$/.test(job)) throw Error("Invalid job ID");
  const { rows } = await db.query(
    `SELECT locator,alias,state,reason FROM catalog_intake.queue
     WHERE id=$1 ORDER BY state,locator`,
    [job],
  );
  return rows;
}

export async function reviewLink(db: PGlite, input: unknown) {
  const r = z
    .strictObject({
      job: key,
      locator: key,
      reviewer: key,
      verdict: z.enum(["link", "reject"]),
    })
    .parse(input);
  const { rows } = await db.query(
    `INSERT INTO catalog_intake.review(job,locator,reviewer,verdict)
    SELECT job,locator,$3,$4 FROM catalog_intake.observation WHERE job=$1 AND locator=$2
    AND ($4='reject' OR (state='candidate' AND reason='reference-match'))
    ON CONFLICT DO NOTHING RETURNING job`,
    [r.job, r.locator, r.reviewer, r.verdict],
  );
  if (!rows.length)
    throw Error("Unknown, blocked or previously reviewed observation");
}

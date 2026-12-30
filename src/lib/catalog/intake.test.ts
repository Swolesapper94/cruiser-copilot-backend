import { afterAll, beforeAll, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { importRelease, migrate } from "./database";
import { prepare } from "./reference";
import { importFleet, presets, readCoverage } from "./configuration";
import {
  drawingRows,
  manualRows,
  reviewLink,
  reviewQueue,
  sha,
  stage,
} from "./intake";
import { readRelease } from "./project";
import { renderKit } from "./renderer";

const p = prepare(),
  profiles = presets(p),
  profile = profiles.find((c) => c.id === "hdj81-jp-199201-vx-at")!,
  manualProfile = profiles.find((c) => c.id === "hdj80-1hdt-manual")!,
  db = new PGlite();
const doc = {
  version: 1,
  vehicleKey: sha("scope:fixture"),
  vehicle: {
    engine: "1HD-T",
    production_month: "1992-01",
    frame_prefix: "HDJ81",
    market: "JP",
    transmission: "Automatic",
  },
  drawings: [
    {
      id: "2201-0002",
      group: "2201",
      source_page: 3,
      month_in_range: true,
      in_frame_group: true,
      status: "candidate",
    },
  ],
  views: {
    "2201-0002": [
      {
        code: "23600",
        boxes: [[1, 2, 8, 9]],
        candidates: [
          { part_number: "PRIVATE-ONLY", period: "", application: "" },
        ],
      },
    ],
  },
};
const data = (d: unknown = doc) => ({
  source: {
    kind: "catalog" as const,
    edition: "example",
    file: "private",
    permission: "private-review" as const,
  },
  bytes: Buffer.from(JSON.stringify(d)),
});
const scope = { profile, reference: p, available: new Map<string, string>() };
beforeAll(async () => {
  await migrate(db);
  await importRelease(db, p);
  await importFleet(db, p, { configurations: profiles });
  const coverage = await readCoverage(db, p.release, profiles);
  for (const [alias, result] of Object.entries(coverage))
    scope.available.set(alias, result[profile.id]);
}, 60000);
afterAll(async () => {
  await db.close();
}, 20000);
it("deduplicates scoped jobs, isolates decisions on revision, and keeps the public graph clean", async () => {
  const [one] = await stage(db, p, profile, [data(), data()]);
  expect(one.inserted).toBe(true);
  expect(one.counts.candidate).toBe(1);
  const queue = await reviewQueue(db, one.job);
  expect(queue).toHaveLength(2);
  expect(JSON.stringify(queue)).not.toContain("PRIVATE-ONLY");
  const decision = {
    job: one.job,
    locator: "view/2201-0002/call/0",
    verdict: "link",
    reviewer: "fixture",
  };
  await reviewLink(db, decision);
  const [retry] = await stage(db, p, profile, [data()]);
  expect(retry).toMatchObject({ inserted: false, job: one.job });
  await expect(
    reviewLink(db, { ...decision, verdict: "reject" }),
  ).rejects.toThrow();
  const [next] = await stage(db, p, profile, [data({ ...doc, revision: 2 })]);
  expect(next.job).not.toBe(one.job);
  const r = await db.query(
    "SELECT id FROM catalog_intake.queue WHERE locator=$1",
    [decision.locator],
  );
  expect(r.rows).toEqual([{ id: next.job }]);
  expect(await reviewQueue(db, one.job)).toHaveLength(1);
  expect(JSON.stringify(await readRelease(db, p.release))).not.toContain(
    "PRIVATE-ONLY",
  );
}, 30000);
it("rejects mismatched digests, rights, private identities, and configuration boundaries", async () => {
  for (const source of [
    { ...data().source, permission: "unknown" as never },
    { ...data().source, sha256: "0".repeat(64) },
  ])
    await expect(
      stage(db, p, profile, [{ ...data(), source }]),
    ).rejects.toThrow();
  await expect(stage(db, p, manualProfile, [data()])).rejects.toThrow("scope");
  const photo = {
    source: { ...data().source, kind: "photos" as const },
    bytes: Buffer.from(
      JSON.stringify({ schema: 1, vehicle: "other", items: [] }),
    ),
  };
  await expect(stage(db, p, profile, [data(), photo])).rejects.toThrow(
    "matching owner",
  );
  expect(
    (
      await db.query(
        "SELECT * FROM catalog_intake.job WHERE source_kind='photos'",
      )
    ).rows,
  ).toEqual([]);
});
it("retains exclusions and competing alias suggestions as conflicts", () => {
  expect(
    drawingRows(scope, {
      ...doc,
      drawings: [{ ...doc.drawings[0], month_in_range: false }],
    })[1].state,
  ).toBe("conflict");
  const prior = {
    "2201-0002": { groups: ["2201"], links: { "23600": "pump.body" } },
  };
  expect(drawingRows(scope, { ...doc, prior })[1].reason).toBe(
    "disputed-target",
  );
  expect(() => drawingRows(scope, { ...doc, views: {} })).toThrow();
});
it("records page gaps and OCR uncertainty without silently linking a specification", () => {
  const block = {
    local_id: "p2",
    block_kind: "heading",
    text: "TEST",
    ocr_derived: true,
    units: [],
  };
  const rows = manualRows(scope, "fixture", {
    version: "1",
    pages: [
      { page: 1, blocks: [], reason: "needs-ocr" },
      { page: 2, blocks: [block], reason: "ocr-text" },
    ],
  });
  expect(rows.map((x) => x.state)).toEqual(["skipped", "unresolved"]);
  expect(() =>
    manualRows(scope, "fixture", {
      version: "1",
      pages: [{ page: 3, blocks: [], reason: "needs-ocr" }],
    }),
  ).toThrow();
});
it("rejects an ambiguous path or broken cycle before publication", async () => {
  const { index, vehicle } = await readRelease(db, p.release);
  const rig = renderKit(index, vehicle.motion);
  expect(rig.stations.map((s) => s.phase).sort()).toEqual([0, 1, 2, 3, 4, 5]);
  expect(rig.basis).toBe("illustrative");
  const motion = structuredClone(vehicle.motion);
  motion.fuel.order[1] = motion.fuel.order[0];
  expect(() => renderKit(index, motion)).toThrow();
  index.connections.push(index.connections[0]);
  expect(() => renderKit(index, vehicle.motion)).toThrow();
});

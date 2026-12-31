import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import request from "supertest";
import { createApp } from "@/server";
import { prepare, reference } from "./reference";
import { readRelease, publicIndex } from "./project";
import { importRelease, migrate } from "./database";
import {
  presets,
  importFleet,
  truckPosition,
  authoringCoverage,
  readCoverage,
} from "./configuration";
import {
  compareVariants,
  indexRequirements,
  reviewEquipment,
} from "../knowledge/variantComparison";
import { classify } from "./vocabulary";

const p = prepare();
const { release } = p;
const current = presets(p).find((c) => c.id === "hdj81-jp-199201-vx-at")!;
const db = new PGlite();
async function scalar(sql: string, args: unknown[] = []) {
  return (await db.query<{ v: number }>(sql, args)).rows[0].v;
}
beforeAll(async () => {
  await migrate(db);
  await migrate(db);
  expect(await importRelease(db, p)).toBe(true);
  await importFleet(db, p, { configurations: presets(p) });
}, 60000);
afterAll(async () => {
  await db.close();
}, 20000);

describe("catalog release", () => {
  it("compares every public pair against SQL, including parent gates and unselected options", async () => {
    const profiles = presets(p);
    const coverage = await readCoverage(db, release, profiles);
    const lookup = indexRequirements(reference.fuel.optionalParts);
    const compare = (a: typeof current, b: typeof current) =>
      compareVariants(reference.vehicle.systems, lookup, a, b);
    for (const a of profiles)
      for (const b of profiles) {
        if (a.id === b.id) continue;
        const { rows } = compare(a, b);
        expect(
          Object.fromEntries(rows.map((r) => [r.alias, [r.a, r.b]])),
        ).toEqual(
          Object.fromEntries(
            Object.entries(coverage).map(([alias, values]) => [
              alias,
              [values[a.id], values[b.id]],
            ]),
          ),
        );
      }
    const manual = profiles.find((c) => c.id === "hdj80-1hdt-manual")!;
    const { rows, counts } = compare(manual, current);
    expect(counts).toEqual({
      different: 88,
      shared: 1039,
      unresolved: 376,
      excluded: 0,
    });
    expect(rows.find((r) => r.alias === "manual.case")).toMatchObject({
      a: "reference",
      b: "excluded",
      rules: ["transmission:0"],
    });
    expect(rows.find((r) => r.alias === "automatic.converter")).toMatchObject({
      a: "excluded",
      b: "reference",
    });
    expect(rows.find((r) => r.alias === "injectors.holder")?.category).toBe(
      "shared",
    );
    expect(rows.find((r) => r.alias === "pump.acsd")?.category).toBe(
      "unresolved",
    );
    expect(() => compare(current, current)).toThrow("different references");
  });
  it("holds missing evidence and gives exclusions priority even with multiple inherited rules", () => {
    const systems = {
      box: { name: "Box", parts: [{ id: "shaft", name: "Shaft" }] },
    };
    const lookup = indexRequirements({
      "build:0,2": ["box"],
      "gear:1": ["box.shaft"],
    });
    const a = { id: "a", options: { gear: 0 } };
    const b = { id: "b", options: { build: 2 } };
    expect(compareVariants(systems, lookup, a, b).rows[1]).toMatchObject({
      a: "excluded",
      b: "unknown",
      category: "unresolved",
    });
    expect(
      compareVariants(systems, lookup, a, { ...b, options: { gear: 0 } }).counts
        .excluded,
    ).toBe(1);
  });
  it("traces unresolved drawings to equipment without changing either reference", async () => {
    const manual = presets(p).find((c) => c.id === "hdj80-1hdt-manual")!;
    const base = compareVariants(
      reference.vehicle.systems,
      indexRequirements(reference.fuel.optionalParts),
      manual,
      current,
    );
    const before = JSON.stringify([base, manual, current]);
    const review = (left = {}, right = {}) =>
      reviewEquipment(
        base,
        reference.fuel.options,
        manual,
        current,
        left,
        right,
      );
    const blank = review();
    expect(blank.questions).toHaveLength(45);
    expect(review({ rearbrake: 0 }, { rearbrake: 1 }).counts.unresolved).toBe(
      330,
    );
    expect(
      review({ rearbrake: 0, rearend: 0 }, { rearbrake: 1, rearend: 1 }).counts
        .unresolved,
    ).toBe(278);
    expect(
      review({ heater: 0 }, { heater: 0 }).rows.find(
        (r) => r.alias === "filter.relay",
      ),
    ).toMatchObject({
      a: "reference",
      b: "unknown",
      missingB: ["chassis"],
    });
    expect(blank.counts).toEqual(base.counts);
    expect(blank.questions[0]).toMatchObject({ key: "rearbrake", count: 65 });
    expect(blank.questions.find((q) => q.key === "acsd")).toMatchObject({
      count: 1,
    });
    expect(blank.rows).toHaveLength(376);
    expect(
      blank.rows.every(
        (r) => r.keys.length && r.missingA.length && r.missingB.length,
      ),
    ).toBe(true);
    const half = review({ acsd: 0 });
    expect(half.counts).toEqual(base.counts);
    expect(half.rows.find((r) => r.alias === "pump.acsd")).toMatchObject({
      a: "reference",
      b: "unknown",
      missingA: [],
      missingB: ["acsd"],
    });
    const left = { acsd: 0, rearend: 0, rearbrake: 0 };
    const right = { acsd: 1, rearend: 1, rearbrake: 1 };
    const both = review(left, right);
    expect(both.rows.find((r) => r.alias === "pump.acsd")).toMatchObject({
      a: "reference",
      b: "excluded",
      category: "different",
    });
    expect(review({ acsd: 0 }, { acsd: 1 }).counts).toEqual({
      ...base.counts,
      different: 89,
      unresolved: 375,
    });
    expect(review({ acsd: 1 }, { acsd: 1 }).counts.excluded).toBe(1);
    expect(review({ acsd: 0 }, { acsd: 0 }).counts.shared).toBe(1040);
    // Compare the temporary choices to independent catalog decisions in SQL.
    const fixtures = [manual, current].map((profile, i) => ({
      ...profile,
      id: "trial-" + i,
      options: { ...profile.options, ...(i ? right : left) },
    }));
    await importFleet(db, p, { configurations: fixtures });
    const sql = await readCoverage(db, release, fixtures);
    for (const row of both.rows) {
      expect([row.a, row.b]).toEqual([
        sql[row.alias]["trial-0"],
        sql[row.alias]["trial-1"],
      ]);
    }
    expect(() => review({ transmission: 1 })).toThrow();
    expect(() => review({}, { chassis: 0 })).toThrow();
    expect(() => review({ acsd: 2 })).toThrow();
    expect(() => review({ acsd: -1 })).toThrow();
    expect(() => review({ acsd: 0.5 })).toThrow();
    expect(() => review({ unknownField: 0 })).toThrow();
    expect(JSON.stringify([base, manual, current])).toEqual(before);
  });
  it("prioritizes actual missing choices by side and forecasts each answer without double counting", () => {
    const manual = presets(p).find((c) => c.id === "hdj80-1hdt-manual")!;
    const lookup = indexRequirements(reference.fuel.optionalParts);
    const base = compareVariants(
      reference.vehicle.systems,
      lookup,
      manual,
      current,
    );
    const review = (l = {}, r = {}) =>
      reviewEquipment(base, reference.fuel.options, manual, current, l, r);
    const original = review();
    const { left, right } = original.inspection;
    expect(left.unresolved).toBe(376);
    expect(left.checks).toHaveLength(44);
    expect(right.checks).toHaveLength(45);
    const brake = right.checks.find((item) => item.key === "rearbrake")!;
    expect(brake).toMatchObject({
      affected: 65,
      minimum: 46,
      dependsOn: ["rearend"],
    });
    expect(brake.outcomes[0].pending).toBe(0);
    expect(brake.outcomes[1].pending).toBe(19);
    const drum = review({}, { rearbrake: 1 });
    expect(drum.inspection.left).toEqual(left);
    expect(drum.inspection.right.unresolved).toBe(330);
    expect(drum.counts.unresolved).toBe(376);
    expect(drum.inspection.right.checks[0]).toMatchObject({
      key: "rearend",
      minimum: 52,
    });
    expect(review({}, { rearbrake: 0 }).inspection.right.unresolved).toBe(311);
    expect(
      review({}, { rearbrake: 1, rearend: 1 }).inspection.right.unresolved,
    ).toBe(278);
    expect(review().inspection).toEqual(original.inspection);
    const swapped = reviewEquipment(
      compareVariants(reference.vehicle.systems, lookup, current, manual),
      reference.fuel.options,
      current,
      manual,
      { rearbrake: 1 },
    );
    expect(swapped.inspection.left).toEqual(drum.inspection.right);
    expect(swapped.inspection.right).toEqual(left);
  });
  it("reconciles every proposed answer with a fresh full comparison for each published pair", () => {
    const profiles = presets(p);
    const lookup = indexRequirements(reference.fuel.optionalParts);
    const compare = (a: typeof current, b: typeof current) =>
      compareVariants(reference.vehicle.systems, lookup, a, b);
    for (const [i, a] of profiles.entries()) {
      for (const b of profiles.slice(i + 1)) {
        const base = compare(a, b);
        const { inspection } = reviewEquipment(
          base,
          reference.fuel.options,
          a,
          b,
        );
        for (const side of ["left", "right"] as const) {
          const field = side === "left" ? "a" : "b";
          const { checks, unresolved } = inspection[side];
          expect(unresolved).toBe(
            base.rows.filter((r) => r[field] === "unknown").length,
          );
          let last = Infinity;
          for (const item of checks) {
            expect(item.minimum).toBeLessThanOrEqual(last);
            last = item.minimum;
            for (const answer of item.outcomes) {
              const profile = field === "a" ? a : b;
              const trial = {
                ...profile,
                options: { ...profile.options, [item.key]: answer.value },
              };
              const after =
                field === "a" ? compare(trial, b) : compare(a, trial);
              const changes = after.rows.filter(
                (row, j) => row[field] !== base.rows[j][field],
              );
              expect(answer.shown).toBe(
                changes.filter((r) => r[field] === "reference").length,
              );
              expect(answer.excluded).toBe(
                changes.filter((r) => r[field] === "excluded").length,
              );
              expect(answer.pending).toBe(item.affected - changes.length);
            }
          }
        }
      }
    }
  }, 30000);
  it("asks only for actionable unknowns and counts each affected drawing once", () => {
    const systems = {
      box: { name: "Box", parts: [{ id: "shaft", name: "Shaft" }] },
    };
    const lookup = indexRequirements({
      "type:0,1": ["box"],
      "type:0": ["box.shaft"],
      "gear:1": ["box.shaft"],
    });
    const a = { id: "a", options: { gear: 0 } };
    const b = { id: "b", options: {} };
    const base = compareVariants(systems, lookup, a, b);
    const dictionary = {
      type: ["first", "second", "other"],
      gear: ["one", "two"],
    };
    const result = reviewEquipment(base, dictionary, a, b);
    expect(result.rows[1]).toMatchObject({
      a: "excluded",
      missingA: [],
      missingB: ["type", "gear"],
    });
    expect(result.inspection.left.checks.map((c) => c.key)).toEqual(["type"]);
    expect(result.inspection.right.checks[0].affected).toBe(2);
    const incomplete = reviewEquipment(base, {}, a, b);
    expect(incomplete.inspection.right.unresolved).toBe(2);
    expect(
      incomplete.inspection.right.checks.every(
        (c) => !c.outcomes.length && c.minimum === 0,
      ),
    ).toBe(true);
    const excluded = reviewEquipment(base, dictionary, a, b, {}, { type: 2 });
    expect(excluded.inspection.right).toEqual({ unresolved: 0, checks: [] });
    expect(excluded.inspection.left).toEqual(result.inspection.left);
    expect(result.questions).toMatchObject([
      { key: "type", count: 2 },
      { key: "gear", count: 1 },
    ]);
    expect(
      reviewEquipment(base, dictionary, a, b, {}, { type: 1 }).rows[1],
    ).toMatchObject({
      a: "excluded",
      b: "excluded",
      missingB: [],
    });
    expect(() =>
      reviewEquipment(base, dictionary, a, b, { gear: 1 }),
    ).toThrow();
  });
  it("reconstructs every field and ordered viewer link, including motion, page mappings and option gates", async () => {
    expect(await importRelease(db, p)).toBe(false);
    const projection = await readRelease(db, release);
    expect(JSON.stringify(projection.vehicle)).toBe(
      JSON.stringify(reference.vehicle),
    );
    expect(JSON.stringify(projection.fuel)).toBe(
      JSON.stringify(reference.fuel),
    );
    expect(projection.index).toEqual(publicIndex(p));
    expect(projection.vehicle.pumpDetails).toHaveLength(69);
    expect(projection.vehicle.pumpInterfaces).toHaveLength(69);
    expect(projection.vehicle.motion.routes).toHaveLength(63);
    expect(projection.index.manifest.motionSteps).toBe(649);
    expect(projection.index.byAlias["grille.bumper"].buildSites).toContain(
      "front",
    );
    expect(
      projection.index.byAlias["injectors.holder"].serviceOperations,
    ).toContain("holder");
    expect(
      await scalar(
        "SELECT sum(visible)::int v FROM catalog.review_queue WHERE release_id=$1",
        [release],
      ),
    ).toBe(projection.index.manifest.unresolved);
    expect(Object.keys(projection.vehicle.systems)).toHaveLength(89);
    expect(
      Object.values(projection.vehicle.systems).flatMap((s) => s.parts),
    ).toHaveLength(1414);
    expect(Object.values(projection.vehicle.links).flat()).toHaveLength(5056);
    expect(
      await scalar("SELECT count(*)::int v FROM catalog.source_page"),
    ).toBe(608);
    expect(
      await scalar(
        "SELECT count(*)::int v FROM catalog.navigation WHERE ordinal IS NULL",
      ),
    ).toBe(320);
    expect(
      await scalar(
        "SELECT count(*)::int v FROM catalog.relation_candidate WHERE relation='overview' AND ordinal IS NOT NULL",
      ),
    ).toBe(544);
    expect(projection.index.byAlias["pump.feed"].additional).toContainEqual({
      target: "pump.body",
      relation: "Regulated in",
    });
  }, 30000);
  it("preserves a group's display text separately from standardized, directional terms", () => {
    expect(classify("Mounted to")).toEqual(classify("Mounts on"));
    expect(classify("  Sealed  by ")).toEqual({
      relation: "seals",
      direction: "reverse",
    });
    expect(classify("Same cylinder as")).toEqual({
      relation: "same_cylinder",
      direction: "symmetric",
    });
    expect(classify("unknown designer wording").direction).toBe("unresolved");
  });
  it("isolates six pump paths with distinct endpoints without asserting real port order", async () => {
    const { index } = await readRelease(db, release);
    expect(index.connections).toHaveLength(18);
    expect(
      new Set(index.connections.map((c) => c.source_slot + "." + c.source_port))
        .size,
    ).toBe(18);
    expect(
      new Set(index.connections.map((c) => c.target_slot + "." + c.target_port))
        .size,
    ).toBe(18);
    for (let i = 1; i <= 6; i++) {
      const path = [
        "pump.delivery@" + i,
        "pipes.line" + i,
        "injectors.holder@" + i,
        "injectors.nozzle@" + i,
      ];
      for (const [offset, from] of path.slice(0, -1).entries())
        expect(
          index.connections.find((c) => c.source_slot === from),
        ).toMatchObject({
          target_slot: path[offset + 1],
          basis: "illustrative",
          relation: "feeds",
        });
    }
  });
  it("keeps legacy stations accessible and rejects unknown IDs over HTTP", async () => {
    const app = createApp();
    const manifest = await request(app).get("/api/catalog/v1").expect(200);
    expect(manifest.body).toMatchObject({
      release,
      nodes: 1503,
      slots: 1434,
      status: "reference-only",
    });
    const response = await request(app)
      .get("/api/catalog/v1/components/pump.delivery")
      .expect(200);
    expect(response.body.positions).toHaveLength(6);
    expect(response.body.features).toEqual([
      "outletSeal",
      "valve",
      "valveSpring",
      "springSeat",
      "holder",
    ]);
    expect(response.body.routes).toContain("meter");
    const manual = await request(app)
      .get("/api/catalog/v1/components/manual.case")
      .expect(200);
    expect(manual.body.applicability).toMatchObject({
      [current.id]: "excluded",
      "hdj80-1hdt": "unknown",
      "hdj80-1hdt-manual": "reference",
    });
    expect(response.body.connections).toHaveLength(6);
    expect(
      response.body.navigation.map((r: { label: string }) => r.label),
    ).toEqual(reference.vehicle.links["pump.delivery"].map((t) => t.relation));
    await request(app)
      .get("/api/catalog/v1/components/constructor")
      .expect(404);
    await request(app).get("/api/catalog/v1/components/invalid").expect(404);
  });
  it("reuses the same rig for the manual and automatic reference drawings", async () => {
    const app = createApp();
    const registry = await request(app)
      .get("/api/catalog/v1/registry")
      .expect(200);
    expect(registry.body.profiles.map((c: { id: string }) => c.id)).toEqual(
      presets(p).map((c) => c.id),
    );
    const kit = await request(app)
      .get("/api/catalog/v1/templates/" + registry.body.template)
      .expect(200);
    expect(kit.body.stations).toHaveLength(6);
    for (const [id, expected] of [
      [current.id, "excluded"],
      ["hdj80-1hdt-manual", "reference"],
    ]) {
      const { body } = await request(app)
        .get("/api/catalog/v1/configurations/" + id)
        .expect(200);
      expect(body.assemblies).toHaveLength(89);
      expect(body.assemblies).toContainEqual(
        expect.objectContaining({ alias: "manual", status: expected }),
      );
      expect(body.template).toBe(kit.body.template);
    }
    const component = await request(app)
      .get("/api/catalog/v1/components/pump.delivery")
      .expect(200);
    expect(component.body.positions[1].href).toBe(
      "/?assembly=pump&component=delivery&cylinder=2",
    );
    await request(app)
      .get("/api/catalog/v1/configurations/constructor")
      .expect(404);
    await request(app).get("/api/catalog/v1/templates/unknown").expect(404);
  });
  it("rejects an animation referencing a missing component", async () => {
    const bad = {
      ...p,
      release: "bad-path",
      steps: [{ ...p.steps[0], alias: "missing" }],
    };
    await expect(importRelease(db, bad)).rejects.toThrow();
    expect(
      await scalar(
        "SELECT count(*)::int v FROM catalog.release WHERE id='bad-path'",
      ),
    ).toBe(0);
  });
  it("rolls back partial data and dangling references", async () => {
    const bad = {
      ...p,
      release: "bad-input",
      navigation: [
        ...p.navigation,
        {
          origin: "pump",
          destination: "missing",
          wording: "Feeds",
          ordinal: null,
        },
      ],
    };
    await expect(importRelease(db, bad)).rejects.toThrow();
    expect(
      await scalar(
        "SELECT count(*)::int v FROM catalog.release WHERE id='bad-input'",
      ),
    ).toBe(0);
  });
  it("reuses unchanged designs and pins prior aliases when a release changes", async () => {
    const vehicle = structuredClone(reference.vehicle);
    vehicle.systems.pump.name += " (fixture)";
    const next = prepare({ ...reference, vehicle });
    expect(next.release).not.toEqual(release);
    expect(await importRelease(db, next)).toBe(true);
    expect(
      await scalar("SELECT count(*)::int v FROM catalog.design_revision"),
    ).toBe(1504);
    const old = await readRelease(db, release),
      now = await readRelease(db, next.release);
    expect(old.vehicle.systems.pump.name).toBe(
      reference.vehicle.systems.pump.name,
    );
    expect(old.index.byAlias["pump.delivery"]).toEqual(
      now.index.byAlias["pump.delivery"],
    );
    expect(old.index.byAlias.pump.revision).not.toBe(
      now.index.byAlias.pump.revision,
    );
  }, 30000);
});

describe("factory and owner isolation", () => {
  it("composes 100 repeatable data-only variants with inherited equipment gates", async () => {
    const configurations = Array.from({ length: 100 }, (_, i) => ({
      ...current,
      id: "fixture-" + i,
      // Deliberately synthetic combinations exercise independent equipment gates.
      options: {
        transmission: i % 2,
        rearend: i % 2,
        foglamp: (i >> 1) & 1,
        rearCool: (i >> 2) & 1,
        rearHeat: (i >> 3) & 1,
        windows: (i >> 4) & 1,
        doorLocks: (i >> 5) & 1,
        roofType: (i >> 6) & 1,
      },
    }));
    await importFleet(db, p, { configurations });
    await importFleet(db, p, { configurations });
    expect(
      await scalar(
        `SELECT count(DISTINCT choices)::int v FROM (
          SELECT configuration,jsonb_object_agg(feature,value) AS choices FROM catalog.selection
          WHERE configuration LIKE 'fixture-%' GROUP BY configuration
        ) s`,
      ),
    ).toBe(100);
    expect(
      await scalar(
        "SELECT count(*)::int v FROM catalog.node WHERE release_id=$1",
        [release],
      ),
    ).toBe(1503);
    const child = "rearFull." + reference.vehicle.systems.rearFull.parts[0].id;
    const { rows } = await db.query<{
      configuration: string;
      alias: string;
      status: string;
    }>(
      "SELECT configuration,alias,status FROM catalog.applicability WHERE release_id=$1 AND configuration IN ('fixture-0','fixture-1',$2) AND alias IN ('automatic','manual','pump.acsd','rearFull',$3)",
      [release, current.id, child],
    );
    const state = (c: string, a: string) =>
      rows.find((r) => r.configuration === c && r.alias === a)?.status;
    expect(state("fixture-0", child)).toBe("reference");
    expect(state("fixture-1", child)).toBe("excluded");
    expect(state("fixture-1", "manual")).toBe("excluded");
    expect(state("fixture-0", "automatic")).toBe("excluded");
    expect(state(current.id, child)).toBe("unknown");
    expect(state(current.id, "pump.acsd")).toBe("unknown");
  }, 30000);
  it("matches every published equipment decision and never exports local configurations", async () => {
    const profiles = presets(p);
    const coverage = await readCoverage(db, release, profiles);
    expect(coverage).toEqual(authoringCoverage(p, profiles));
    expect(Object.keys(coverage)).toHaveLength(1503);
    expect(coverage["manual.case"]).not.toHaveProperty("fixture-0");
  });
  it("rolls back the entire private batch on a conflicting factory record", async () => {
    const factory = {
      id: "original",
      slot: "manual.case",
      action: "factory",
      part: "test",
      date: "2025-01-01",
      evidence: "fixture",
    };
    const truck = {
      id: "incorrect",
      owner: "owner",
      configuration: current.id,
      events: [factory],
    };
    await expect(importFleet(db, p, { trucks: [truck] })).rejects.toThrow(
      "Factory record conflicts",
    );
    expect(
      await truckPosition(db, "owner", "incorrect", "manual.case"),
    ).toBeNull();
  });
  it("rejects mismatched engines, invalid options, and mutation of a pinned configuration", async () => {
    for (const c of [
      { ...current, engine: "different" },
      { ...current, options: { engine: 1 } },
      { ...current, market: "test" },
      { ...current, id: "unknown", options: { transmission: 22 } },
    ]) {
      await expect(
        importFleet(db, p, { configurations: [c] }),
      ).rejects.toThrow();
    }
    expect(
      await scalar(
        "SELECT count(*)::int v FROM catalog.configuration WHERE id='unknown'",
      ),
    ).toBe(0);
  });
  it("keeps private work, proposals and actual changes apart without changing the reference", async () => {
    const base = await readRelease(db, release);
    const slot = "injectors.holder@2";
    const fact = {
      id: "a",
      action: "factory",
      date: "2020-01-02",
      evidence: "private-fixture",
      slot,
      part: "old",
    };
    const fit = {
      ...fact,
      id: "b",
      action: "fitted",
      date: "2022-08-10",
      part: "new",
    };
    const truck = {
      id: "shared",
      owner: "first",
      configuration: current.id,
      events: [
        fact,
        fit,
        { ...fact, id: "c", part: "maybe", action: "proposed" },
      ],
    };
    const input = {
      trucks: [truck, { ...truck, owner: "second", events: [fact] }],
    };
    await importFleet(db, p, input);
    await importFleet(db, p, input);
    const newer = { ...p, release: "different-release" };
    await expect(importFleet(db, newer, input)).rejects.toThrow();
    await importFleet(db, newer, { trucks: [{ ...truck, release }] });
    const item = await truckPosition(db, "first", "shared", slot);
    expect(item?.factory).toEqual({ state: "factory", part: "old" });
    expect(item?.installed).toEqual({ state: "fitted", part: "new" });
    expect(item?.proposals).toHaveLength(1);
    expect(item?.journal).toHaveLength(3);
    expect(
      (await truckPosition(db, "second", "shared", slot))?.installed.state,
    ).toBe("unknown");
    expect(
      (await truckPosition(db, "first", "shared", "injectors.holder@1"))
        ?.installed.state,
    ).toBe("unknown");
    expect(await truckPosition(db, "other", "shared", slot)).toBeNull();
    await expect(
      importFleet(db, p, {
        trucks: [{ ...truck, events: [{ ...fact, part: "changed" }] }],
      }),
    ).rejects.toThrow();
    await importFleet(db, p, {
      trucks: [{ ...truck, events: [{ ...fit, id: "d", part: "different" }] }],
    });
    expect(
      (await truckPosition(db, "first", "shared", slot))?.installed.state,
    ).toBe("conflict");
    await importFleet(db, p, {
      trucks: [
        {
          ...truck,
          events: [{ ...fit, id: "e", action: "removed", date: "2023-02-01" }],
        },
      ],
    });
    expect(
      (await truckPosition(db, "first", "shared", slot))?.installed.state,
    ).toBe("removed");
    expect(JSON.stringify(await readRelease(db, release))).toBe(
      JSON.stringify(base),
    );
  }, 30000);
});

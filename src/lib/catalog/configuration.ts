import { z } from "zod";
import { isDeepStrictEqual } from "node:util";
import type { PGlite, Transaction } from "@electric-sql/pglite";
import type { Reader } from "./database";
import type { Prepared } from "./reference";
import configurations from "./configurations.json";

const id = z.string().regex(/^[A-Za-z0-9_-]{1,90}$/);
const label = z.string().trim().min(1).max(180);
const profile = z.strictObject({
  id,
  model: label,
  market: label.optional(),
  trim: label.optional(),
  month: z
    .string()
    .regex(/^[12]\d{3}-(0[1-9]|1[0-2])$/)
    .optional(),
  engine: label,
  options: z.record(id, z.number().int().nonnegative()),
});
const event = z.strictObject({
  id,
  slot: label,
  action: z.enum(["factory", "reported", "fitted", "removed", "proposed"]),
  part: label,
  date: z.iso.date(),
  evidence: label,
});
const intake = z.strictObject({
  configurations: z.array(profile).default([]),
  trucks: z
    .array(
      z.strictObject({
        owner: id,
        id,
        configuration: id,
        release: id.optional(),
        events: z.array(event),
      }),
    )
    .default([]),
});

export type Profile = z.infer<typeof profile>;
export type PartEvent = z.infer<typeof event>;

function normalize(p: Prepared, config: Profile) {
  const families = p.vehicle_header.recordModel.families;
  const chassis = families.findIndex((f) => config.model === f.prefix);
  if (config.engine !== p.engine || chassis < 0)
    throw Error("Configuration outside this release");
  // Keep the engine gate explicit. Only a known model / option label can set
  // a chassis gate. A frame prefix alone does not establish its model suffix.
  const options = { ...config.options };
  const engine = p.choices.find(
    (c) => c.feature === "engine" && c.label.split(" ")[0] === config.engine,
  );
  if (
    !engine ||
    (options.engine !== undefined && options.engine !== engine.value)
  )
    throw Error("Conflicting engine");
  options.engine = engine.value;
  if (options.chassis !== undefined) {
    const choice = p.choices.find(
      (c) => c.feature === "chassis" && c.value === options.chassis,
    );
    if (!choice?.label.startsWith(config.model))
      throw Error("Conflicting chassis");
  }
  return { ...config, options };
}

export function presets(p: Prepared) {
  return configurations.map((c) => normalize(p, profile.parse(c)));
}

async function addConfiguration(tx: Transaction, p: Prepared, raw: Profile) {
  const c = normalize(p, raw);
  const values = [
    p.release,
    c.id,
    c.model,
    c.market ?? null,
    c.trim ?? null,
    c.month ?? null,
  ];
  const { rows } = await tx.query(
    `INSERT INTO catalog.configuration VALUES($1,$2,$3,$4,$5,$6)
   ON CONFLICT DO NOTHING RETURNING id`,
    values,
  );
  if (rows.length) {
    await tx.query(
      `INSERT INTO catalog.selection
       SELECT $1,$2,key,value::integer FROM json_each_text($3::json)`,
      [p.release, c.id, JSON.stringify(c.options)],
    );
    return;
  }
  const {
    rows: [existing],
  } = await tx.query<{
    model: string;
    market: string | null;
    trim_level: string | null;
    production_month: string | null;
    opts: Profile["options"];
  }>(
    `
 SELECT c.model,c.market,c.trim_level,c.production_month,
   (SELECT json_object_agg(feature,value) FROM catalog.selection
    WHERE release_id=c.release_id AND configuration=c.id) opts
 FROM catalog.configuration c WHERE c.release_id=$1 AND c.id=$2`,
    values.slice(0, 2),
  );
  if (
    existing.model !== c.model ||
    existing.market !== values[3] ||
    existing.trim_level !== values[4] ||
    existing.production_month !== values[5] ||
    !isDeepStrictEqual(existing.opts, c.options)
  )
    throw Error("Configuration ID already pins a different factory spec");
}

// The only importer for individual trucks is local and explicit. No HTTP
// caller can choose an owner. The application still guards its private store.
export async function importFleet(db: PGlite, p: Prepared, input: unknown) {
  const batch = intake.parse(input);
  await db.transaction(async (tx) => {
    for (const c of batch.configurations) await addConfiguration(tx, p, c);
    for (const truck of batch.trucks) {
      const key = [truck.owner, truck.id, truck.release ?? p.release];
      const { rows } = await tx.query(
        `
        INSERT INTO garage_catalog.truck VALUES($1,$2,$3,$4)
        ON CONFLICT (owner_id,id) DO UPDATE SET id=excluded.id
        WHERE truck.configuration=excluded.configuration AND truck.release_id=excluded.release_id
        RETURNING id`,
        [...key, truck.configuration],
      );
      if (!rows.length)
        throw Error("Truck already has a different factory baseline");
      for (const e of truck.events) {
        if (e.action === "factory") {
          const {
            rows: [valid],
          } = await tx.query<{ status: Status }>(
            `
           SELECT a.status FROM catalog.occurrence o JOIN catalog.applicability a USING(release_id,alias)
           WHERE o.release_id=$1 AND o.slot=$2 AND a.configuration=$3`,
            [key[2], e.slot, truck.configuration],
          );
          if (!valid || valid.status === "excluded")
            throw Error("Factory record conflicts with equipment");
        }
        const inserted = await tx.query(
          `
         INSERT INTO garage_catalog.part_event VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT(owner_id,truck_id,id) DO UPDATE SET id=excluded.id
         WHERE (part_event.slot,part_event.action,part_event.part,part_event.occurred,part_event.evidence)
           =(excluded.slot,excluded.action,excluded.part,excluded.occurred,excluded.evidence)
         RETURNING id`,
          [...key, e.id, e.slot, e.action, e.part, e.date, e.evidence],
        );
        if (!inserted.rows.length) throw Error("Conflicting journal event");
      }
    }
  });
}

export async function truckPosition(
  db: Reader,
  owner: string,
  truck: string,
  slot: string,
) {
  const {
    rows: [base],
  } = await db.query<{
    configuration: string;
    alias: string;
    status: string;
    design: string;
    revision: string;
  }>(
    `
   SELECT t.configuration,n.alias,n.design,n.revision,
     (SELECT status FROM catalog.applicability a
       WHERE a.release_id=t.release_id AND a.configuration=t.configuration AND a.alias=n.alias) status
   FROM garage_catalog.truck t JOIN catalog.occurrence o USING(release_id)
   JOIN catalog.node n USING(release_id,alias)
   WHERE t.owner_id=$1 AND t.id=$2 AND o.slot=$3`,
    [owner, truck, slot],
  );
  if (!base) return null;
  const { rows: journal } = await db.query<PartEvent>(
    `
   SELECT id,slot,action,part,to_char(occurred,'YYYY-MM-DD') AS date,evidence
   FROM garage_catalog.part_event WHERE owner_id=$1 AND truck_id=$2 AND slot=$3 ORDER BY occurred DESC,id`,
    [owner, truck, slot],
  );
  function resolve(actions: PartEvent["action"][]) {
    const events = journal.filter((e) => actions.includes(e.action));
    if (!events.length) return { state: "unknown" };
    const [first] = events;
    if (
      events.some(
        (e) =>
          e.date === first.date &&
          (e.part !== first.part || e.action !== first.action),
      )
    )
      return { state: "conflict" };
    return { state: first.action, part: first.part };
  }
  return {
    ...base,
    factory: resolve(["factory"]),
    installed: resolve(["fitted", "removed"]),
    proposals: journal.filter((e) => e.action === "proposed"),
    journal,
  };
}

type Status = "excluded" | "unknown" | "reference";
type Coverage = Record<string, Record<string, Status>>;

// Production can only project the named public profiles. Never enumerate
// configurations, which may include profiles imported by the local operator.
export async function readCoverage(
  db: Reader,
  release: string,
  profiles: Profile[],
): Promise<Coverage> {
  const ids = profiles.map((c) => c.id);
  const { rows } = await db.query<{
    alias: string;
    configuration: string;
    status: Status;
  }>(
    `
   SELECT alias,configuration,status FROM catalog.applicability
   WHERE release_id=$1 AND configuration=ANY($2::text[]) ORDER BY alias,configuration`,
    [release, ids],
  );
  const results: Coverage = {};
  for (const row of rows)
    (results[row.alias] ??= {})[row.configuration] = row.status;
  return results;
}

// Dev runs directly from the authoring data. The build verifies every result
// against PostgreSQL before emitting the static API bundle.
export function authoringCoverage(p: Prepared, profiles: Profile[]): Coverage {
  type Gate = { feature: string; allowed: number[] };
  const gates = new Map<string, Map<number, Gate>>();
  for (const r of p.requirements) {
    const rules = gates.get(r.alias) ?? new Map<number, Gate>();
    const rule = rules.get(r.gate) ?? {
      feature: r.feature,
      allowed: [] as number[],
    };
    rules.set(r.gate, rule);
    rule.allowed.push(r.value);
    gates.set(r.alias, rules);
  }
  function status(alias: string, parent: string | null, c: Profile): Status {
    let result: Status = "reference";
    for (const name of [alias, parent]) {
      if (!name) continue;
      for (const rule of gates.get(name)?.values() ?? []) {
        const value = c.options[rule.feature];
        if (value === undefined) result = "unknown";
        else if (!rule.allowed.includes(value)) return "excluded";
      }
    }
    return result;
  }
  return Object.fromEntries(
    p.nodes.map((n) => [
      n.alias,
      Object.fromEntries(
        profiles.map((c) => [c.id, status(n.alias, n.parent, c)]),
      ),
    ]),
  );
}

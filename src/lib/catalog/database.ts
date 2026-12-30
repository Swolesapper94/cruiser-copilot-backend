import { readFile } from "node:fs/promises";
import type { PGlite, Transaction } from "@electric-sql/pglite";
import { digest, type Prepared } from "./reference";
import { types } from "./vocabulary";

export type Reader = Pick<Transaction, "query">;

export async function migrate(db: PGlite) {
  const files = ["001_catalog.sql", "002_intake.sql"];
  await db.transaction(async (tx) => {
    await tx.exec(
      "CREATE TABLE IF NOT EXISTS cruiser_catalog_migration (version integer PRIMARY KEY, checksum text NOT NULL)",
    );
    const { rows } = await tx.query<{ version: number; checksum: string }>(
      "SELECT version, checksum FROM cruiser_catalog_migration ORDER BY version",
    );
    if (rows.length > files.length)
      throw Error("Newer catalog schema installed");
    for (const [index, file] of files.entries()) {
      const version = index + 1;
      const sql = await readFile(
        new URL("../../../packages/database/catalog/" + file, import.meta.url),
        "utf8",
      );
      if (rows[index]) {
        if (
          rows[index].version !== version ||
          rows[index].checksum !== digest(sql)
        )
          throw Error("Catalog migration changed. Supply a new migration.");
        continue;
      }
      await tx.exec(sql);
      await tx.query("INSERT INTO cruiser_catalog_migration VALUES ($1,$2)", [
        version,
        digest(sql),
      ]);
    }
  });
}
// Table names come exclusively from this fixed loader. Bind every value as
// data. PostgreSQL checks the whole batch before committing a release.
export async function importRelease(db: PGlite, p: Prepared) {
  return db.transaction(async (tx) => {
    const result = await tx.query(
      "INSERT INTO catalog.release VALUES ($1,$2,$3,$4,$5) ON CONFLICT (id) DO NOTHING RETURNING id",
      [
        p.release,
        p.platform,
        p.engine,
        JSON.stringify(p.vehicle_header),
        JSON.stringify(p.fuel_header),
      ],
    );
    if (!result.rows.length) return false;
    await tx.query(
      "INSERT INTO catalog.relation_type SELECT * FROM json_populate_recordset(NULL::catalog.relation_type, $1) ON CONFLICT DO NOTHING",
      [JSON.stringify(types)],
    );
    await tx.query(
      "INSERT INTO catalog.design_revision SELECT * FROM json_populate_recordset(NULL::catalog.design_revision, $1) ON CONFLICT DO NOTHING",
      [JSON.stringify(p.designs)],
    );
    const batches = {
      node: p.nodes,
      source_page: p.pages,
      term: p.vocabulary,
      navigation: p.navigation,
      occurrence: p.positions,
      port: p.ports,
      connection: p.connections,
      choice: p.choices,
      requirement: p.requirements,
      inspection_feature: p.features,
      feature_link: p.interfaces,
      motion_route: p.routes,
      motion_step: p.steps,
      build_site: p.sites,
      build_target: p.targets,
      service_operation: p.services,
    };
    for (const [table, rows] of Object.entries(batches)) {
      const values = rows.map((row) => ({ ...row, release_id: p.release }));
      await tx.query(
        "INSERT INTO catalog." +
          table +
          " SELECT * FROM json_populate_recordset(NULL::catalog." +
          table +
          ", $1)",
        [JSON.stringify(values)],
      );
    }
    // Fresh embedded databases have no planner statistics after the bulk load.
    await tx.exec(
      "ANALYZE catalog.node, catalog.navigation, catalog.term, catalog.requirement",
    );
    return true;
  });
}

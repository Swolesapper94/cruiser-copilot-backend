import { renderKit, registry } from "./renderer";
import { isDeepStrictEqual } from "node:util";
import { PGlite } from "@electric-sql/pglite";
import { migrate, importRelease } from "./database";
import {
  importFleet,
  presets,
  readCoverage,
  authoringCoverage,
} from "./configuration";
import { prepare, reference } from "./reference";
import { publicIndex, readRelease } from "./project";

// The production exporter uses an empty in-memory cluster. Only an explicit
// local run opens the persistent working catalog and accepts a private batch.
export async function compile(directory?: string, batch?: unknown) {
  const db = new PGlite(directory);
  try {
    await migrate(db);
    const p = prepare();
    await importRelease(db, p);
    const configurations = presets(p);
    await importFleet(db, p, { configurations });
    const projection = await readRelease(db, p.release);
    for (const key of ["vehicle", "fuel"] as const) {
      if (JSON.stringify(projection[key]) !== JSON.stringify(reference[key]))
        throw Error("Catalog round-trip changed " + key + "; release blocked");
    }
    if (!isDeepStrictEqual(projection.index, publicIndex(p)))
      throw Error("Catalog index differs from the authoring data");
    const coverage = await readCoverage(db, p.release, configurations);
    if (!isDeepStrictEqual(coverage, authoringCoverage(p, configurations)))
      throw Error("Factory equipment projection changed");
    if (batch !== undefined) {
      if (!directory)
        throw Error("Private input requires a local working catalog");
      await importFleet(db, p, batch);
    }
    const rig = renderKit(projection.index, projection.vehicle.motion);
    return {
      ...projection,
      configurations,
      coverage,
      rig,
      registry: registry(projection.index, configurations, rig),
    };
  } finally {
    await db.close();
  }
}

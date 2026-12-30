import { PGlite } from "@electric-sql/pglite";
import { readFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { prepare } from "../lib/catalog/reference";
import { presets, importFleet } from "../lib/catalog/configuration";
import { migrate, importRelease } from "../lib/catalog/database";
import {
  manifestSchema,
  reviewLink,
  reviewQueue,
  stage,
} from "../lib/catalog/intake";

async function run() {
  const [mode, file, ...extra] = process.argv.slice(2);
  if (!file || extra.length || !["stage", "review", "queue"].includes(mode))
    throw Error("Expected a file");
  const input: unknown =
    mode === "queue" ? null : JSON.parse(await readFile(file, "utf8"));
  await mkdir("data/runtime", { recursive: true, mode: 0o700 });
  const db = new PGlite("data/runtime/catalog");
  try {
    await migrate(db);
    if (mode === "queue") {
      console.log(JSON.stringify(await reviewQueue(db, file), null, 2));
      return;
    }
    if (mode === "review") {
      await reviewLink(db, input);
      console.log("Local decision recorded");
      return;
    }
    const manifest = manifestSchema.parse(input);
    const p = prepare(),
      profiles = presets(p);
    const profile = profiles.find((c) => c.id === manifest.configuration);
    if (!profile) throw Error("Unknown configuration");
    const sources = await Promise.all(
      manifest.sources.map(async (source) => ({
        source,
        bytes: await readFile(resolve(dirname(file), source.file)),
      })),
    );
    await importRelease(db, p);
    await importFleet(db, p, { configurations: profiles });
    console.log(JSON.stringify(await stage(db, p, profile, sources), null, 2));
  } finally {
    await db.close();
  }
}
// Never log source content, file paths or SQL bound values.
run().catch(() => {
  console.error(
    "Local catalog intake failed. Check source files, digests, permission, scope and review state.",
  );
  process.exitCode = 1;
});

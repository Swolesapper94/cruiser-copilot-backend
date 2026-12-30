import { mkdir, readFile, writeFile } from "node:fs/promises";
import { compile } from "../lib/catalog/compile";

const [mode, filename, ...rest] = process.argv.slice(2);
if (
  !["build", "local", "check"].includes(mode) ||
  rest.length ||
  (mode !== "local" && filename)
)
  throw Error("Expected build, check or local [private-batch.json]");
const local = mode === "local";
const root = "data/runtime/catalog";
if (local) await mkdir("data/runtime", { recursive: true, mode: 0o700 });
async function loadCatalog() {
  if (!filename) return compile(local ? root : undefined);
  // Parser and SQL exceptions can include rows or owner-supplied values.
  try {
    const input: unknown = JSON.parse(await readFile(filename, "utf8"));
    return await compile(root, input);
  } catch {
    throw Error(
      "Local batch failed. Check the file, equipment selections, station IDs and pinned release.",
    );
  }
}
const catalog = await loadCatalog();
if (mode === "build") {
  await mkdir("dist", { recursive: true });
  await writeFile("dist/catalog.json", JSON.stringify(catalog));
}
console.log(
  local ? "Local catalog ready in " + root : "Public catalog checked",
  catalog.index.manifest,
);

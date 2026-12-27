// Run offline. Output goes to an ignored private directory, never public/.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { pumpEvidence } from "@/lib/knowledge/pump-evidence";
const input = readFileSync(process.argv[2]);
const hash = (v: Buffer | string) =>
  createHash("sha256").update(v).digest("hex");
if (
  hash(input) !==
  "b8eeb2f269f4dd471487821c98e56eb9d8b7029ef8666cdc9d6edbec32ad9be6"
)
  throw Error(
    "Expected the reviewed reference edition. Review revised input separately.",
  );
const doc = JSON.parse(input.toString());
const { engine, observations, catalogue, stand_context, held_out } = doc;
if (
  doc.vehicle_matched !== false ||
  doc.installed_pump ||
  doc.selected_plan ||
  engine !== "Toyota 1HD-T" ||
  observations.some(
    (row: { test: string }) => !Object.hasOwn(pumpEvidence.tests, row.test),
  )
)
  throw Error("Unexpected pump reference");
const pack = JSON.stringify({
  version: 1,
  engine: pumpEvidence.engine,
  matched: false,
  observations,
  catalogue,
  stand_context,
  held_out,
});
mkdirSync("data/manuals", { recursive: true, mode: 0o700 });
writeFileSync("data/manuals/pump-reference.json", pack, { mode: 0o600 });
console.log(hash(pack), observations.length, catalogue.length);

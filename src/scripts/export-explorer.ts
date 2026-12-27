// Export both public reference graphs. No local manual, vehicle or case files.
import { copyFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { vehicleGraph } from "@/lib/knowledge/vehicle";
import { fuelGraph } from "@/lib/knowledge/fuel";
const directory = process.argv[2];
if (!directory) throw Error("Pass the frontend explorer directory.");
for (const [file, graph] of [
  ["vehicle", vehicleGraph],
  ["fuel", fuelGraph],
] as const)
  writeFileSync(
    join(directory, file + ".json"),
    JSON.stringify(graph, null, 2) + "\n",
  );

// Keep the exact same resolver offline. Its only inputs are comparison choices.
copyFileSync(
  new URL("../lib/knowledge/servicePlan.ts", import.meta.url),
  join(directory, "servicePlan.ts"),
);

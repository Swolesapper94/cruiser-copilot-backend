// Export both public reference graphs. No local manual, vehicle or case files.
import { copyFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { compile } from "@/lib/catalog/compile";
const directory = process.argv[2];
if (!directory) throw Error("Pass the frontend explorer directory.");
const { vehicle: vehicleGraph, fuel: fuelGraph, rig, registry } = await compile();
for (const [file, graph] of [
  ["vehicle", vehicleGraph],
  ["fuel", fuelGraph],
  ["deliveryRig", rig],
  ["configurationRegistry", registry],
] as const)
  writeFileSync(
    join(directory, file + ".json"),
    JSON.stringify(graph, null, 2) + "\n",
  );

// The same visit and sourcing rules run in the private offline workspace.
for (const file of ["servicePlan.ts", "sourcing.ts", "labor.ts", "estimate.ts", "estimateExample.ts", "partComparison.ts", "upgradeComparison.ts", "intercooler.ts", "recalls.ts", "shopQuote.ts", "variantComparison.ts"])
  copyFileSync(new URL("../lib/knowledge/" + file, import.meta.url), join(directory, file));

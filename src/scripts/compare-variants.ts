// Compare only published profiles, in a fresh in-memory catalog. No fleet input.
import { compile } from "../lib/catalog/compile";
import {
  compareVariants,
  indexRequirements,
  reviewEquipment,
} from "../lib/knowledge/variantComparison";

const ids = process.argv.slice(2);
if (ids.length !== 2) throw Error("Expected two public reference IDs");
const { registry, coverage, vehicle, fuel } = await compile();
const [left, right] = ids.map((id) =>
  registry.profiles.find((p) => p.id === id),
);
if (!left || !right) throw Error("Unknown public reference");
const report = compareVariants(
  vehicle.systems,
  indexRequirements(fuel.optionalParts),
  left,
  right,
);
for (const { alias, a, b } of report.rows) {
  if (coverage[alias]?.[left.id] !== a || coverage[alias]?.[right.id] !== b)
    throw Error("Drawing rules disagree with catalog at " + alias);
}
const { questions, inspection } = reviewEquipment(report, fuel.options, left, right);
console.log(
  JSON.stringify(
    {
      release: registry.release,
      engine: registry.engine,
      a: left,
      b: right,
      ...report,
      equipmentChecks: questions,
      inspection,
    },
    null,
    2,
  ),
);

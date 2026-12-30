// Dev and test use the same source as the release compiler. The production
// build replaces this module with the checked static PostgreSQL projection.
// No WASM database, migrations or private fleet files ship in the function.
import { prepare, reference } from "./reference";
import { publicIndex } from "./project";
import { authoringCoverage, presets } from "./configuration";

const p = prepare();
const configurations = presets(p);
export default {
  vehicle: reference.vehicle,
  fuel: reference.fuel,
  index: publicIndex(p),
  configurations,
  coverage: authoringCoverage(p, configurations),
};

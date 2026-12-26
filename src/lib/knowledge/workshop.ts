import { createHash } from "node:crypto";
import { inflateSync } from "node:zlib";
import chassisIndex from "./rm184-locations.json";
import engineIndex from "./rm172-locations.json";
import { fuelGraph } from "./fuel";

// Index into the authenticated owner's existing RM172E or RM184E PDF, never a public
// table. Page + zero-based numeric tokens in this exact Flate stream only.
// A different scan, even one with the same page count, must fail closed.
type Page =
  | keyof typeof engineIndex
  | keyof typeof chassisIndex extends `${infer N extends number}`
  ? N
  : never;
type Kind =
  | "tolerance"
  | "below"
  | "range"
  | "maximum"
  | "minimum"
  | "nominal"
  | "approx";
type Field = [
  quantity: string,
  page: Page,
  kind: Kind,
  positions: number[],
  unit?: string,
  condition?: string,
  conditionPosition?: number,
];
const table = {
  stripFit: [
    [
      "Application window",
      768,
      "maximum",
      [1],
      "min",
      "Only for the specified side moulding adhesive",
    ],
    [
      "Wait before washing",
      768,
      "minimum",
      [8],
      "h",
      "After installation in BO-53",
    ],
  ],
  screenLeak: [
    [
      "Approximate sealer hardening time",
      775,
      "approx",
      [6],
      "h",
      "BO-60 sealer only. Not a safe drive-away time.",
    ],
  ],
  roofTravel: [
    [
      "Sliding panel operation",
      785,
      "approx",
      [1],
      "s",
      "Factory sliding roof, BO-70",
    ],
  ],
  pickupSignal: [
    [
      "Diesel pickup resistance",
      609,
      "approx",
      [10],
      "Ω",
      "With tachometer only",
    ],
  ],
  oilDial: [
    [
      "Receiver resistance",
      615,
      "range",
      [3, 4],
      "Ω",
      "Gauge only, distinct from warning switch",
    ],
  ],
  gridTime: [
    ["Timer interval", 625, "range", [12, 13], "min", "Timed control in BE-72"],
  ],
  rearDelay: [
    [
      "Intermittent transition",
      596,
      "range",
      [7, 8],
      "s",
      "Lift-up door relay test only",
    ],
  ],
  glassLift: [
    [
      "Normal descent current",
      632,
      "approx",
      [2],
      "A",
      "Moving down, before end stop",
    ],
  ],
  roomSense: [
    ["Room sensor resistance", 946, "range", [2, 3], "kΩ", "At {n} °C", 4],
  ],
  outsideSense: [
    ["Ambient sensor resistance", 947, "range", [1, 2], "kΩ", "At {n} °C", 4],
  ],
  cellStd: [
    [
      "Cell specific gravity",
      303,
      "range",
      [4, 5],
      "SG",
      "Fully charged at {n} °C, excluding 95D31R/L",
      2,
    ],
  ],
  cellD: [
    [
      "Cell specific gravity",
      303,
      "range",
      [10, 11],
      "SG",
      "Fully charged at {n} °C, 95D31R/L only",
      2,
    ],
  ],
  motor12: [
    [
      "No-load current",
      293,
      "maximum",
      [8],
      "A",
      "Only at {n} V in the guarded ST-25 test",
      9,
    ],
  ],
  motor24: [
    [
      "No-load current",
      293,
      "maximum",
      [11],
      "A",
      "Only at {n} V in the guarded ST-25 test",
      12,
    ],
  ],
  armTest: [
    ["Commutator runout", 285, "maximum", [6]],
    ["Commutator diameter", 285, "minimum", [11]],
    ["Undercut depth", 286, "minimum", [6]],
  ],
  brushTest: [
    ["Starter brush length", 286, "minimum", [14]],
    ["Brush spring load", 286, "range", [20, 21], "N", "At separation"],
  ],
  beltTest: [
    [
      "New belt deflection",
      303,
      "range",
      [21, 22],
      "mm",
      "At {n} N on the specified span",
      20,
    ],
    [
      "Used belt deflection",
      303,
      "range",
      [25, 26],
      "mm",
      "At {n} N on the specified span",
      20,
    ],
  ],
  charge12: [
    ["Regulated voltage", 305, "range", [5, 6], "V", "No load at {n} °C", 7],
    ["Regulated voltage", 305, "range", [9, 10], "V", "No load at {n} °C", 11],
  ],
  charge24: [
    ["Regulated voltage", 305, "range", [14, 15], "V", "No load at {n} °C", 16],
    ["Regulated voltage", 305, "range", [18, 19], "V", "No load at {n} °C", 20],
  ],
  loadStd: [
    [
      "Loaded output",
      305,
      "minimum",
      [30],
      "A",
      "Lighting and blower load at the CH-7 speed",
    ],
  ],
  loadHigh: [
    [
      "Loaded output",
      305,
      "minimum",
      [33],
      "A",
      "Lighting and blower load at the CH-7 speed",
    ],
  ],
  rotor12: [
    ["Cold field resistance", 310, "range", [3, 4], "Ω"],
    ["Slip ring diameter", 310, "minimum", [14]],
  ],
  rotor24: [
    ["Cold field resistance", 310, "range", [6, 7], "Ω"],
    ["Slip ring diameter", 310, "minimum", [14]],
  ],
  altBrush: [["Exposed brush length", 311, "minimum", [4]]],
  fixedTime: [
    ["Glow indicator duration", 277, "approx", [4], "s"],
    ["Preheat duration", 277, "approx", [7], "s", "Timer supply interval"],
  ],
  rideDatum: [
    ["Wheel lateral runout", 253, "maximum", [8]],
    ["Side slip", 255, "maximum", [7], "mm/m", "Reference only"],
  ],
  casterTyres: [
    ["Caster", 254, "tolerance", [19, 22], "°", "Grouped tyres in SA-4 only"],
  ],
  casterOther: [
    [
      "Caster",
      254,
      "tolerance",
      [30, 33],
      "°",
      "Other factory tyre row in SA-4",
    ],
  ],
  steerFluid: [
    [
      "Fluid level rise",
      515,
      "maximum",
      [2],
      "mm",
      "Running to stopped, after bleeding",
    ],
  ],
  steerSupply: [
    [
      "Pump pressure",
      515,
      "minimum",
      [23],
      "kgf/cm²",
      "HDJ or HZJ idle pressure from the SR-35 workshop test",
    ],
    [
      "Pressure difference",
      516,
      "maximum",
      [12],
      "kPa",
      "Open valve at the two SR-36 speeds",
    ],
  ],
  flowSpool: [
    [
      "Flow valve spring",
      530,
      "range",
      [6, 8],
      "mm",
      "Unloaded, HDJ or HZJ pump only",
    ],
  ],
  boxPlay: [
    ["Ball clearance", 539, "maximum", [3]],
    ["Adjuster thrust clearance", 539, "range", [6, 8]],
  ],
  steerLink: [
    [
      "Steering wheel free play",
      483,
      "maximum",
      [3],
      "mm",
      "Straight ahead, at steering wheel rim",
    ],
  ],
  stdEffort: [
    [
      "Standard steering effort",
      517,
      "maximum",
      [4],
      "N",
      "At idle, both directions",
    ],
  ],
  ppsEffort: [
    [
      "PPS steering effort",
      517,
      "maximum",
      [7],
      "N",
      "At idle, normal circuit condition",
    ],
  ],
  ppsCircuit: [
    [
      "Solenoid resistance",
      549,
      "range",
      [6, 8],
      "Ω",
      "With connector disconnected",
    ],
  ],
  pedalFit: [
    ["Pedal height", 414, "range", [2, 3], "mm", "From asphalt sheet"],
    [
      "Pedal free play",
      414,
      "range",
      [11, 12],
      "mm",
      "Vacuum depleted, to second resistance",
    ],
  ],
  vacBlade: [
    ["Blade height", 439, "minimum", [3]],
    ["Blade width", 439, "minimum", [5]],
    ["Blade length", 439, "minimum", [7]],
  ],
  frontRotor: [
    ["Disc thickness", 446, "minimum", [9]],
    [
      "Runout",
      446,
      "maximum",
      [16],
      "mm",
      "Measure {n} mm in from outer edge after checking hub play",
      14,
    ],
  ],
  padAus: [["Front pad lining", 446, "minimum", [2], "mm", "Australia only"]],
  padOther: [
    ["Front pad lining", 446, "minimum", [4], "mm", "Except Australia"],
  ],
  rearRotor: [
    ["Rear pad lining", 462, "minimum", [2]],
    ["Rear disc thickness", 462, "minimum", [7]],
    [
      "Rear disc runout",
      462,
      "maximum",
      [14],
      "mm",
      "Measure {n} mm in from outer edge",
      12,
    ],
  ],
  parkShoes: [
    ["Parking lining", 468, "minimum", [3]],
    ["Parking drum inside diameter", 468, "maximum", [8]],
    ["Parking shoe lever clearance", 468, "below", [14]],
  ],
  drumWear: [
    ["Service shoe lining", 452, "minimum", [2]],
    ["Drum inside diameter", 452, "maximum", [7]],
    [
      "Shoe clearance",
      457,
      "nominal",
      [1],
      "mm",
      "Difference in diameters, BR-49",
    ],
  ],

  syncFit: [
    [
      "First and second ring gap",
      77,
      "range",
      [26, 28],
      "mm",
      "H151F only, back of ring to spline end",
    ],
    ["Third ring gap", 77, "range", [32, 34], "mm", "H151F only"],
    ["Fork to sleeve gap", 77, "maximum", [45]],
  ],
  autoLag: [
    [
      "N to D delay",
      115,
      "below",
      [20],
      "s",
      "Mean at specified idle and fluid temperature per AT-15",
    ],
    [
      "N to R delay",
      115,
      "below",
      [22],
      "s",
      "Mean under the same AT-15 conditions",
    ],
  ],
  fullIdler: [
    ["Idler low gear thrust", 165, "range", [3, 5]],
    ["Idler low gear oil clearance", 165, "range", [10, 12]],
  ],
  fullHigh: [
    ["High gear thrust", 169, "range", [3, 5]],
    ["High gear oil clearance", 169, "range", [10, 12]],
  ],
  partGears: [
    ["High gear thrust", 214, "range", [3, 5]],
    ["Low gear thrust", 214, "range", [10, 12]],
    ["Gear oil clearance", 214, "range", [18, 19]],
  ],
  centreMotor: [
    [
      "Motor winding",
      240,
      "range",
      [9, 11],
      "Ω",
      "Isolated motor connector, terminals 2 and 3",
    ],
  ],
  rearMesh: [
    ["Vertical flange runout", 352, "maximum", [2]],
    ["Lateral flange runout", 352, "maximum", [4]],
    ["Crown wheel runout", 352, "maximum", [7]],
    [
      "Crown wheel backlash",
      352,
      "range",
      [10, 11],
      "mm",
      "Check at three or more positions",
    ],
  ],
  rearPreload: [
    [
      "Pinion starting torque",
      352,
      "range",
      [20, 21],
      "N·m",
      "Inspection within backlash only",
    ],
  ],
  rearOpen: [
    [
      "Added case drag",
      353,
      "range",
      [6, 7],
      "N·m",
      "Add to pinion starting torque for inspection",
    ],
    [
      "Side gear backlash",
      353,
      "range",
      [15, 17],
      "mm",
      "Hold one pinion against case",
    ],
  ],
  rearLocked: [
    [
      "Added case drag",
      353,
      "range",
      [12, 13],
      "N·m",
      "Add to pinion starting torque for inspection",
    ],
  ],
  rearLsd: [
    [
      "Added case drag",
      353,
      "range",
      [6, 7],
      "N·m",
      "Add to pinion starting torque for inspection",
    ],
    ["Thrust washer thickness", 380, "range", [19, 20], "mm", "Reference only"],
    ["Clutch plate thickness", 381, "range", [1, 2], "mm", "Reference only"],
    ["Spring free length", 381, "range", [6, 7], "mm", "Reference only"],
  ],

  rodFit: [
    ["Rod side clearance", 97, "range", [4, 5]],
    ["Rod side limit", 97, "maximum", [8]],
    [
      "Big-end oil clearance",
      98,
      "range",
      [9, 10],
      "mm",
      "Standard crankpin only",
    ],
    ["Big-end limit", 98, "maximum", [19]],
    [
      "Rod bolt diameter",
      111,
      "minimum",
      [5],
      "mm",
      "At the illustrated measuring point",
    ],
  ],
  mainFit: [
    ["Main oil clearance", 102, "range", [1, 2], "mm", "Standard journal only"],
    ["Main bearing limit", 102, "maximum", [11]],
  ],
  endFloat: [
    ["Crank end float", 100, "range", [2, 3]],
    ["End float limit", 100, "maximum", [6]],
  ],
  smallEnd: [
    ["Bush bore", 111, "range", [13, 14]],
    ["Pin diameter", 111, "range", [24, 25]],
    ["Pin oil clearance", 111, "range", [28, 29]],
    ["Pin clearance limit", 111, "maximum", [32]],
  ],
  runout: [
    ["Centre journal runout", 115, "maximum", [2]],
    ["Main journal", 115, "range", [5, 6], "mm", "Standard size"],
    ["Crankpin", 115, "range", [19, 20], "mm", "Standard size"],
  ],
  mesh: [
    ["Gear backlash", 58, "range", [3, 4]],
    ["Backlash limit", 58, "maximum", [7]],
  ],
  idlerFit: [
    ["Idler oil clearance", 57, "range", [10, 11]],
    ["Running clearance limit", 57, "maximum", [14]],
    ["Axial clearance", 55, "range", [15, 16]],
    ["Axial limit", 55, "maximum", [19]],
  ],
  oilPressure: [
    [
      "Idle pressure",
      252,
      "minimum",
      [10],
      "kPa",
      "Normal operating temperature, verified supply",
    ],
    [
      "Raised speed pressure",
      252,
      "minimum",
      [16],
      "kPa",
      "Warm at {n},{m} rpm. Workshop only.",
      11,
    ],
  ],
  rotorFit: [
    ["Body clearance", 258, "range", [3, 4]],
    ["Body limit", 258, "maximum", [7]],
    ["Side clearance", 258, "range", [9, 10]],
    ["Side limit", 258, "maximum", [13]],
    ["Tip clearance", 258, "range", [15, 16]],
    ["Tip limit", 258, "maximum", [19]],
  ],
  pivotDrag: [
    [
      "Knuckle starting force",
      280,
      "range",
      [23, 24],
      "N",
      "At arm, before seal retainer and steering connection. SA-30 setup only.",
    ],
  ],
  hubDrag: [
    [
      "Starting force increment",
      270,
      "range",
      [22, 23],
      "N",
      "ADD to measured frictional force at hub stud",
    ],
    [
      "After locking",
      271,
      "range",
      [11, 12],
      "N",
      "Increment above frictional force, repeat after locknut",
    ],
  ],
  ringMesh: [
    ["Ring gear runout", 292, "maximum", [2]],
    [
      "Ring gear backlash",
      292,
      "range",
      [5, 6],
      "mm",
      "At three or more positions",
    ],
  ],
  pinionDrag: [
    [
      "Pinion starting torque",
      292,
      "range",
      [15, 16],
      "N·m",
      "Inspection within gear backlash, not new bearing setup",
    ],
    [
      "Total preload increment",
      293,
      "range",
      [7, 8],
      "N·m",
      "ADD to pinion starting torque for this inspection",
    ],
  ],

  lash: [
    ["Intake gap", 30, "range", [18, 19], "mm", "Cold, lobe on base circle"],
    ["Exhaust gap", 30, "range", [22, 23], "mm", "Cold, lobe on base circle"],
    [
      "Adjusting shim sizes",
      31,
      "range",
      [9, 11],
      "mm",
      "Listed increment {n} mm. Check actual thickness.",
      7,
    ],
  ],
  stem: [
    ["Valve guide inside diameter", 75, "range", [7, 8]],
    ["Intake stem diameter", 76, "range", [1, 2]],
    ["Exhaust stem diameter", 76, "range", [5, 6]],
    ["Intake guide clearance", 76, "range", [9, 10]],
    ["Intake service limit", 76, "maximum", [17]],
    ["Exhaust guide clearance", 76, "range", [13, 14]],
    ["Exhaust service limit", 76, "maximum", [19]],
  ],
  headFace: [
    [
      "Head flatness deviation",
      75,
      "maximum",
      [2],
      "mm",
      "Block and manifold mating surfaces",
    ],
  ],
  headClamp: [
    [
      "Bolt thread outside diameter",
      82,
      "range",
      [15, 16],
      "mm",
      "At the compressed thread measuring point",
    ],
    ["Bolt diameter limit", 82, "minimum", [19]],
  ],
  manifoldSeal: [
    [
      "Manifold face deviation",
      82,
      "maximum",
      [12],
      "mm",
      "Surface contacting the head",
    ],
  ],
  buckets: [
    ["Lifter outside diameter", 82, "range", [1, 2]],
    ["Lifter oil clearance", 82, "range", [5, 6]],
    ["Lifter clearance limit", 82, "maximum", [9]],
  ],
  springLoad: [
    ["Out of square", 79, "maximum", [7]],
    ["Free length", 79, "nominal", [9], "mm", "Yellow paint mark only"],
    ["Free length", 79, "nominal", [11], "mm", "Blue paint mark only"],
    [
      "Installed force",
      79,
      "range",
      [17, 18],
      "N",
      "At {n} mm installed length",
      19,
    ],
  ],
  camWear: [
    ["Centre journal runout", 80, "maximum", [2]],
    ["Intake lobe height", 80, "range", [11, 12], "mm", "1HD-T profile"],
    ["Exhaust lobe height", 80, "range", [15, 16]],
    ["Exhaust lobe limit", 80, "minimum", [25]],
  ],
  camFit: [
    ["No. 1 journal oil clearance", 81, "range", [11, 12]],
    ["Other journals", 81, "range", [15, 16]],
    ["Oil clearance limit", 81, "maximum", [19]],
    ["Camshaft thrust clearance", 81, "range", [23, 24]],
    ["Thrust limit", 81, "maximum", [27]],
  ],
  turboPlay: [
    [
      "Axial movement",
      136,
      "maximum",
      [4],
      "mm",
      "Dial indicator at the turbine end",
    ],
    [
      "Radial movement",
      136,
      "maximum",
      [7],
      "mm",
      "Dial indicator at shaft centre through oil outlet",
    ],
  ],
  boostPressure: [
    [
      "Boost pressure",
      132,
      "range",
      [14, 15],
      "kPa",
      "TC-8 warm manual gearbox test only at {n},{m} rpm. Do not use as a road target.",
      7,
    ],
  ],
  gateTravel: [
    [
      "Actuator check",
      137,
      "approx",
      [4],
      "kPa",
      "Regulated test for rod movement only",
    ],
    [
      "Absolute test ceiling",
      137,
      "maximum",
      [10],
      "kPa",
      "Never exceed during actuator testing",
    ],
  ],
  thermostatBench: [
    [
      "Initial opening",
      245,
      "range",
      [5, 6],
      "°C",
      "Compare the marked thermostat type",
    ],
    ["Valve lift", 245, "minimum", [9], "mm", "At {n} °C", 11],
  ],
  capRelief: [
    ["Opening pressure", 247, "range", [20, 21], "kPa", "Detached cap test"],
    ["Service minimum", 247, "minimum", [25], "kPa", "Cap only"],
  ],
  coolantLoss: [
    [
      "System test pressure",
      247,
      "nominal",
      [30],
      "kPa",
      "Workshop leak check with tester fitted cold, per CO-12. Separate from cap relief.",
    ],
  ],
} satisfies Record<(typeof fuelGraph.referenceChecks)[number], Field[]>;
export type WorkshopCheck = keyof typeof table;
export function indexedCheck(key: string): key is WorkshopCheck {
  return Object.hasOwn(table, key);
}
type ReadRange = (start: number, size: number) => Promise<Buffer>;
export function referenceFile(check: WorkshopCheck) {
  const source = fuelGraph.checks[check].sources[0];
  return source.manual === "RM184E" ? "chassis" : "engine";
}
async function readTokens(
  page: Page,
  read: ReadRange,
  file: "engine" | "chassis",
) {
  const index: Record<string, { start: number; size: number; sha256: string }> =
    file === "chassis" ? chassisIndex : engineIndex;
  const { start, size, sha256 } = index[page];
  const bytes = await read(start, size);
  if (
    bytes.length !== size ||
    createHash("sha256").update(bytes).digest("hex") !== sha256
  )
    throw Error("Unmatched manual stream");
  const commands = inflateSync(bytes, { maxOutputLength: 131072 }).toString(
    "latin1",
  );
  // Join adjacent text fragments. Skip PDF coordinates and graphics commands.
  const printed = Array.from(
    commands.matchAll(/\(((?:\\.|[^\\)])*)\)\s*Tj/g),
    (m) => m[1],
  ).join("");
  return printed.match(/[0-9]+(?:\.[0-9]+)?/g) ?? [];
}
export async function referenceRows(check: WorkshopCheck, read: ReadRange) {
  const sources = fuelGraph.checks[check].sources;
  const file = referenceFile(check);
  const fields: Field[] = table[check];
  const tokens = new Map<Page, string[]>();
  for (const page of new Set(fields.map((field) => field[1])))
    tokens.set(page, await readTokens(page, read, file));
  return fields.map(
    ([quantity, page, kind, positions, unit = "mm", note = "", at], i) => {
      const source = sources.find(
        (s) =>
          s.pdfPage === Number(page) &&
          s.manual === (file === "engine" ? "RM172E" : "RM184E"),
      );
      if (!source) throw Error("Missing page reference");
      const numberAt = (position: number) => {
        const token = tokens.get(page)?.[position];
        if (!token || !Number.isFinite(Number(token)))
          throw Error("Missing reference field");
        return token;
      };
      const condition =
        at === undefined
          ? note
          : note
              .replace("{n}", numberAt(at))
              .replace("{m}", () => numberAt(at + 1));
      const values = positions.map((position) => Number(numberAt(position)));
      if (kind === "range" && values[0] > values[1])
        throw Error("Invalid range");
      return {
        id: (file === "engine" ? "rm172." : "rm184.") + check + "." + i,
        check,
        quantity,
        kind,
        values,
        unit,
        condition,
        sources: [source.printedPage],
        requires: fuelGraph.checks[check].requires,
      };
    },
  );
}

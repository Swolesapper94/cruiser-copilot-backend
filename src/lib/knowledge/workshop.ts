import { createHash } from "node:crypto";
import { inflateSync } from "node:zlib";
import index from "./rm172-locations.json";
import { fuelGraph } from "./fuel";

// Index into the authenticated owner's existing RM172E PDF, never a public
// table. Page + zero-based numeric tokens in this exact Flate stream only.
// A different scan, even one with the same page count, must fail closed.
type Page = keyof typeof index extends `${infer N extends number}` ? N : never;
type Kind = "range" | "maximum" | "minimum" | "nominal" | "approx";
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
async function readTokens(page: Page, read: ReadRange) {
  const { start, size, sha256 } = index[String(page) as keyof typeof index];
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
  const fields: Field[] = table[check];
  const tokens = new Map<Page, string[]>();
  for (const page of new Set(fields.map((field) => field[1])))
    tokens.set(page, await readTokens(page, read));
  return fields.map(
    ([quantity, page, kind, positions, unit = "mm", note = "", at], i) => {
      const source = sources.find(
        (s) => s.pdfPage === Number(page) && s.manual === "RM172E",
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
          : note.replace("{n}", numberAt(at)).replace("{m}", numberAt(at + 1));
      const values = positions.map((position) => Number(numberAt(position)));
      if (kind === "range" && values[0] > values[1])
        throw Error("Invalid range");
      return {
        id: "rm172." + check + "." + i,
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

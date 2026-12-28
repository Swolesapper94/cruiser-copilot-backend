// Source dimensions describe individual envelopes, never placement or fit.
// Evidence is private visit input. Neither the study nor its measurements
// are copied to the customer document or the installed equipment journal.
import { z } from "zod";

export const topSku = "IK-801HZ-T";
export const frontSku = "IK-801HZ-S2F";
export const demoSku = "EXERCISE-TM";
export const catalog = {
  [topSku]: {
    url: "https://hpdiesel.com.au/product/toyota-landcruiser-80-series-intercooler-1hz-1hd-t-top-mount/",
    checked: "2026-12-28",
    variant: "80 Series · 1HD-T",
    revision: null,
    core: [280, 300, 76],
    scoop: [450, 470, 60],
    fanInches: 9,
    hotDiameter: 51,
  },
  [frontSku]: {
    url: "https://hpdiesel.com.au/product/toyota-landcruiser-80-series-intercooler-1hz-1hd-t-series-2-front-mount/",
    checked: "2026-12-28",
    variant: "80 Series · 1HD-T",
    revision: null,
    core: [450, 300, 76],
  },
} as const;

export const items = [
  [
    "core",
    "Charge cooler",
    "Above engine",
    "Cool compressed intake air",
    "Bar and plate · 280 × 300 × 76 mm",
    "bracket",
  ],
  [
    "tanks",
    "End tanks",
    "Core sides",
    "Distribute the charge across the core",
    "Welded adaptor mentioned · tank profiles unknown",
    "core",
  ],
  [
    "fan",
    "Thermo fan",
    "Core face",
    "Move air at low road speeds",
    "9 in nominal · shroud and wiring unknown",
    "core, wiring",
  ],
  [
    "pipe",
    "Hot pipe",
    "Turbo outlet",
    "Route charge to the inlet tank",
    "51 mm nominal · bends unknown",
    "turbo.compressor, hoses",
  ],
  [
    "adaptor",
    "Inlet adaptor",
    "End tank",
    "Connect to the intake",
    "Integrated machined adaptor · profile unknown",
    "tanks, turbo.intake",
  ],
  [
    "hoses",
    "Silicone hoses",
    "Pipe joints",
    "Allow relative movement",
    "Hose lengths and sizes unknown",
    "pipe, adaptor",
  ],
  [
    "clamps",
    "Clamps",
    "Hose ends",
    "Retain the connections",
    "Load rated · sizes unknown",
    "hoses",
  ],
  [
    "bracket",
    "Mounting bracket",
    "Engine supports",
    "Carry the cooler",
    "Powder coated · coordinates unknown",
    "hardware",
  ],
  [
    "scoop",
    "Bonnet scoop",
    "Bonnet panel",
    "Duct outside air",
    "450 × 470 × 60 mm · hood opening unknown",
    "bonnet.panel, core",
  ],
  [
    "hardware",
    "Mount hardware",
    "Support joints",
    "Secure mounts",
    "Count, thread and tightening criteria unknown",
    "bracket",
  ],
  [
    "wiring",
    "Fan supply",
    "Electrical feed",
    "Power and protect the fan",
    "Fuse, relay and circuit evidence required",
    "fan",
  ],
] as const;
export type ItemId = (typeof items)[number][0];
export const warnings = [
  [
    "core",
    "bonnet.panel",
    "Hood & movement",
    "Closed hood inner brace to highest assembly surface through engine movement.",
  ],
  [
    "bracket",
    "engine.head",
    "Supports",
    "Support holes to mounting faces and moving engine envelope.",
  ],
  [
    "adaptor",
    "turbo.intake",
    "Intake & access",
    "Original flange to new joint, including gasket, bolt and service tool access.",
  ],
  [
    "pipe",
    "pump.boost",
    "Boost signal",
    "Signal hose and take-off to the nearest hot pipe through engine movement.",
  ],
  [
    "fan",
    "engine.head",
    "Fan & supply",
    "Shroud and harness to moving parts. Verify current, protection and control.",
  ],
  [
    "scoop",
    "bonnet.panel",
    "Scoop & duct",
    "Scoop perimeter to bonnet ribs and duct seal to cooler face.",
  ],
] as const;
export const frontWarnings = [
  [
    "core",
    "grille.frame",
    "Grille",
    "Grille inner face to cooler and mounting envelope.",
  ],
  [
    "core",
    "cooler.condenser",
    "Condenser",
    "Condenser face to rear of proposed core.",
  ],
  [
    "core",
    "radiator.core",
    "Cooling stack",
    "Radiator and pipe crossings to cooler mounts. Review airflow.",
  ],
  [
    "core",
    "radiator.core",
    "Automatic cooler option",
    "Trace transmission lines and measure the cooler stack and pipe path before selecting the automatic option.",
  ],
] as const;
const ref = z.string().trim().min(1).max(160);
const reading = z.strictObject({
  value: z.number().nonnegative(),
  unit: ref,
  point: ref,
});
const run = z.strictObject({
  configuration: ref,
  kind: z.literal("observed"),
  route: z.enum(["baseline", "top"]),
  kitRevision: z.string().max(160),
  date: z.iso.date(),
  through: z.iso.date(),
  source: ref,
  method: ref,
  rpm: z.number().positive(),
  load: ref,
  conditions: ref,
  readings: z.strictObject({
    power: reading.optional(),
    torque: reading.optional(),
    flow: reading.optional(),
  }),
});
const gapSchema = z.strictObject({
  datum: ref,
  mm: z.number().min(0).max(10000),
  source: ref,
});
export const studySchema = z
  .strictObject({
    version: z.literal("cruiser.intercooler.1"),
    sku: z.enum([topSku, demoSku]),
    revision: ref,
    route: z.literal("top"),
    configuration: ref,
    engine: z.literal("1HD-T"),
    application: z.literal("HDJ81V-RNPEX"),
    bundle: ref,
    instructions: ref,
    inspection: ref,
    reviewer: ref,
    reviewed: z.iso.date(),
    expires: z.iso.date(),
    routing: ref,
    supports: ref,
    hardware: ref,
    signal: ref,
    electrical: ref,
    intake: z.enum(["retain", "changed", "unknown"]),
    cooling: z.enum(["independent", "unknown"]),
    items: z
      .array(
        z.strictObject({
          id: z.enum(items.map((i) => i[0])),
          part: ref,
          quantity: z.int().min(1).max(24),
          included: z.boolean(),
        }),
      )
      .length(items.length),
    gaps: z
      .array(
        z.strictObject({
          item: z.enum(warnings.map((w) => w[0])),
          space: gapSchema,
          envelope: gapSchema,
          reserve: gapSchema,
        }),
      )
      .max(warnings.length)
      .refine((xs) => new Set(xs.map((x) => x.item)).size === xs.length)
      .optional(),
    measurements: z.strictObject({ before: run, after: run }).optional(),
  })
  .refine(
    (s) =>
      new Set(s.items.map((x) => x.id)).size === items.length &&
      new Set(s.items.map((x) => x.part)).size === items.length &&
      s.reviewed <= s.expires &&
      s.items.some((x) => x.id === "core" && x.included && x.quantity === 1),
  );
export type Study = z.infer<typeof studySchema>;
export type KitChoice = {
  sku: typeof topSku | typeof frontSku | typeof demoSku;
  revision: string | null;
  study?: Study;
  exercise?: "shared" | "separate" | "unknown";
};
export const itemSite = (sku: string, id: ItemId) =>
  "turbo.intake." + sku + "." + id;
export const position = (id: ItemId, n: number) =>
  items.find((i) => i[0] === id)![2] + " · " + n;
export const equipmentFor = (s: Study) => s.sku + " · " + s.revision;

export function reviewKit(kit?: KitChoice) {
  const parsed = studySchema.safeParse(kit?.study);
  if (!kit || !parsed.success) return;
  const s = parsed.data;
  if (s.sku === kit.sku && s.revision === kit.revision) return s;
}

// A gap on the training mesh supplies neither measured datum nor a limit.
type Gap = z.infer<typeof gapSchema>;
export function clearance(space?: Gap, envelope?: Gap, reserve?: Gap) {
  if (
    !space ||
    !envelope ||
    !reserve ||
    !space.datum.trim() ||
    ![space, envelope, reserve].every(
      (g) =>
        g.datum === space.datum &&
        g.source.trim() &&
        Number.isFinite(g.mm) &&
        g.mm >= 0,
    )
  )
    return { state: "unverified", mm: null };
  const mm = space.mm - envelope.mm - reserve.mm;
  return { state: mm < 0 ? "interference" : "within documented limit", mm };
}

export function checkGap(s: Study | undefined, item: ItemId) {
  const line = s?.gaps?.find((row) => row.item === item);
  return clearance(line?.space, line?.envelope, line?.reserve);
}

// Parse both sides before comparing. JSON property order carries no evidence.
export function matchesStudy(active: Study, packet?: Study) {
  const canonical = studySchema.safeParse(packet);
  return canonical.success && JSON.stringify(active) === JSON.stringify(canonical.data);
}

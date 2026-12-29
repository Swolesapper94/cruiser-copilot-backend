import {
  demoSku,
  type KitChoice,
  studySchema,
  equipmentFor,
  items,
  itemSite,
  position,
} from "./intercooler";
// One isolated fictional visit. No truck, packet, price book or rate argument.
import type { Bench } from "./upgradeComparison";
import { planService, type ServiceInput } from "./servicePlan";
import {
  sealExercise,
  emptyPacket,
  sourceVisit,
  type Selection,
} from "./sourcing";
import { laborGraph, laborExercise } from "./labor";
import { estimateVisit, type Visit, type Sale } from "./estimate";

export const exampleDay = "2026-01-14";
export const exampleWork: ServiceInput = {
  holders: [2],
  filter: true,
  head: "standard",
  transfer: "yes",
  intakePipe: "original",
};
export function estimateExample(
  work: ServiceInput = exampleWork,
  visit = "example",
  compareParts = false,
) {
  const plan = planService(work),
    context = { vehicle: "synthetic", visit };
  const packet = emptyPacket(),
    template = sealExercise().packet;
  const selection: Selection = { date: exampleDay, decisions: {}, offers: {} };
  const proof = {
    source: "Fictional price sheet",
    revision: "D1",
    reviewer: "Training",
    currency: "USD",
    effective: exampleDay,
    expires: "2026-01-31",
  };
  // Preload only the demonstration positions, including the alternative bolt.
  const allowed = planService({ ...exampleWork, holders: [2, 5] });
  const sites = sourceVisit(allowed, packet, selection, context).sites;
  for (const [i, r] of sites.entries()) {
    if (
      r.kind !== "required" &&
      r.review?.mode !== "refit" &&
      r.id !== "injectors.bolt@C2"
    )
      continue;
    const id = "demo" + i;
    packet.parts.push({
      id,
      brand: "Fictional",
      number: "TRAINING-" + i,
      source: proof.source,
      revision: proof.revision,
    });
    packet.applications.push({
      ...template.applications[0],
      // Alternatives are appended below. Never mutate the shared template array.
      links: [],
      part: id,
      target: r.slot.target,
      places: [r.slot.place],
      equipment: r.equipment,
    });
    packet.offers.push({
      ...template.offers[0],
      id,
      part: id,
      sku: id,
      unitMinor: 100,
      pack: 1,
      stock: "available",
      available: 99,
      leadDays: 1,
    });
    selection.offers![id] = id;
  }
  if (compareParts) {
    const proof = {
      source: "Fictional application bulletin D1",
      authority: "manufacturer" as const,
    };
    selection.choices = {};
    for (const row of sites.filter(
      (s) =>
        s.slot.target === "filter.can" || s.slot.target === "injectors.holder",
    )) {
      const filter = row.slot.target === "filter.can";
      const app = packet.applications.find(
        (a) =>
          a.target === row.slot.target && a.places.includes(row.slot.place),
      )!;
      const root = packet.parts.find((p) => p.id === app.part)!;
      root.origin = { ...proof, kind: "aftermarket" };
      root.purpose = { ...proof, kind: "replacement" };
      selection.choices[row.id] = app.part;
      const offer = packet.offers.find((o) => o.part === app.part)!;
      const alternatives = filter
        ? ["oem", "drop-in", "proposal"]
        : ["oe-holder"];
      app.installations = [];
      for (const id of alternatives) {
        if (!packet.parts.some((p) => p.id === id)) {
          packet.parts.push({
            ...root,
            id,
            brand: "Fictional",
            number: "DEMO-" + id.toUpperCase(),
            origin: {
              ...proof,
              kind: id === "oem" ? "genuine" : filter ? "aftermarket" : "oe",
            },
            purpose: {
              ...proof,
              kind: id === "oem" || !filter ? "replacement" : "upgrade",
            },
          });
          if (id !== "proposal") {
            packet.offers.push({
              ...offer,
              id,
              part: id,
              sku: id,
              leadDays: id === "oem" ? 2 : 4,
            });
            selection.offers![id] = id;
          }
          if (id === "oem")
            packet.offers.push({
              ...offer,
              id: "oem-backorder",
              part: id,
              sku: "oem-B",
              supplier: "Second example supplier",
              stock: "backordered",
              available: 0,
              leadDays: 12,
            });
        }
        app.links.push({
          ...proof,
          from: app.part,
          to: id,
          kind: "alternative",
        });
        app.installations.push(
          id === "proposal"
            ? {
                ...proof,
                part: id,
                kind: "proposal",
                needs: [
                  "Adapter contents",
                  "Head clearance",
                  "Revised installation time",
                ],
              }
            : { ...proof, part: id, kind: "same" },
        );
      }
    }
  }
  for (const r of sourceVisit(plan, packet, selection, context).sites) {
    if (
      !r.review ||
      !sites.some((s) => s.id === r.id && s.equipment === r.equipment)
    )
      continue;
    const refit = r.review.mode === "refit";
    selection.decisions![r.id] = {
      scope: r.review.scope,
      revision: r.review.revision,
      choice: refit ? "yes" : "reuse",
      basis: refit ? "fact" : "permitted",
      criteria: "Fictional renewal criteria",
      inspection: "Fictional inspection",
      reviewer: "Training",
      date: exampleDay,
      rationale: refit
        ? "Simulated original refit"
        : "Simulated permitted reuse",
    };
  }
  const book = laborExercise(laborGraph(plan, context), exampleDay);
  const result: Visit = {
    synthetic: true,
    work,
    context,
    packet,
    selection,
    book,
    pricing: {
      prices: {},
      policy: {
        ...proof,
        freight: "absorb",
        feeMode: "amount",
        fee: "0",
        discountMode: "amount",
        discount: "0",
        taxMode: "amount",
        taxBps: "0",
        basis: "Fictional zero customer taxes, fees and discounts",
        laborOnly: false,
      },
    },
  };
  const sale: Sale = {
    ...proof,
    price: "2",
    mode: "sell",
    unit: "each",
    reason: "",
    extras: "",
  };
  for (const l of estimateVisit(result, exampleDay).summary.lines)
    result.pricing.prices[l.scope] = { ...sale };
  if (compareParts && work.filter) {
    const filter = sites.find((r) => r.slot.target === "filter.can")!;
    for (const id of ["oem", "drop-in", "oem-backorder"]) {
      const product = id === "oem-backorder" ? "oem" : id;
      const variant = {
        ...result,
        selection: {
          ...selection,
          choices: { ...selection.choices, [filter.id]: product },
          offers: { ...selection.offers, [product]: id },
        },
      };
      for (const l of estimateVisit(variant, exampleDay).summary.lines)
        if (l.part.id === product)
          result.pricing.prices[l.scope] = {
            ...sale,
            price: product === "oem" ? "8" : "14",
          };
    }
  }
  if (compareParts) {
    // Only the fictional selling line is available. A changed holder still
    // reopens its individual clamp, bolt and washer decisions.
    for (const r of sites.filter((r) => r.slot.target === "injectors.holder")) {
      const variant = {
        ...result,
        selection: {
          ...selection,
          choices: { ...selection.choices, [r.id]: "oe-holder" },
        },
      };
      for (const l of estimateVisit(variant, exampleDay).summary.lines)
        if (l.part.id === "oe-holder")
          result.pricing.prices[l.scope] = { ...sale };
    }
  }
  const bolt = selection.decisions!["injectors.bolt@C2"];
  if (bolt) {
    const alternate = {
      ...result,
      selection: {
        ...selection,
        decisions: {
          ...selection.decisions,
          "injectors.bolt@C2": { ...bolt, choice: "replace" as const },
        },
      },
    };
    for (const l of estimateVisit(alternate, exampleDay).summary.lines)
      result.pricing.prices[l.scope] = { ...sale };
  }
  if (compareParts && plan.study?.sku === demoSku && work.chargeKit?.exercise) {
    const study = plan.study;
    packet.chargeStudy = study;
    const source = "Fictional 4D pack";
    const product = (id: string, number = id) =>
      packet.parts.push({
        id,
        number,
        brand: "Training",
        revision: study.revision,
        source,
      });
    product(study.bundle, study.sku);
    const contents = study.items
      .filter((i) => i.included)
      .map(({ part, quantity }) => ({ part, quantity }));
    packet.kits.push({
      part: study.bundle,
      contents,
      source,
      authority: "manufacturer",
    });
    selection.kits = { [study.bundle]: 1 };
    for (const piece of study.items) {
      product(piece.part);
      packet.applications.push({
        ...template.applications[0],
        part: piece.part,
        source,
        target: itemSite(study.sku, piece.id),
        equipment: equipmentFor(study),
        authority: "manufacturer",
        inspection: study.inspection,
        places: Array.from({ length: piece.quantity }, (_, i) =>
          position(piece.id, i + 1),
        ),
      });
    }
    for (const id of [
      study.bundle,
      ...study.items.filter((i) => !i.included).map((i) => i.part),
    ]) {
      packet.offers.push({
        ...packet.offers[0],
        id,
        part: id,
        sku: id,
        source,
        unitMinor: id === study.bundle ? 61000 : 500,
      });
      selection.offers![id] = id;
    }
    const g = laborGraph(plan, context);
    const proof = {
      kind: "synthetic" as const,
      source,
      revision: study.revision,
      reviewer: "Training",
      reviewed: exampleDay,
      reason: "Simulated independent work and intake access",
    };
    for (const [id, minutes] of Object.entries({
      "air-baseline": 10,
      "charge-measure": 15,
      "charge-route": 15,
      "charge-open": 25,
      proposal: 85,
      "charge-close": 30,
    })) {
      book.times.push({
        ...proof,
        covers: [id],
        scope: g.scopeFor([id]),
        minutes,
        crew: 1,
        waiting: 0,
        billable: true,
        skill: "Demo technician",
        qualified: true,
        equipped: true,
        resources: "Exercise tools",
      });
    }
    if (g.groups.includes("intake") && work.chargeKit.exercise !== "unknown") {
      const continuous = work.chargeKit.exercise === "shared";
      book.reviews.push({
        ...proof,
        group: "intake",
        continuous,
        scope: g.reviewScope("intake"),
        openMinutes: continuous ? 10 : 0,
        closeMinutes: continuous ? 10 : 0,
      });
    }
    for (const line of estimateVisit(result, exampleDay).summary.lines)
      if (line.jobs.includes("proposal"))
        result.pricing.prices[line.scope] = {
          ...sale,
          price: line.kit ? "900" : "15",
        };
  }
  return result;
}
export function exampleWithC5Rate(v: Visit) {
  if (!v.synthetic || !v.work.holders?.includes(5))
    throw Error("Requires the C5 exercise.");
  const target = "task:injectors.holder@5";
  const graph = laborGraph(planService(v.work), v.context);
  return {
    ...v,
    book: {
      ...v.book,
      rates: [
        ...v.book.rates.filter((r) => r.target !== target),
        {
          ...v.book.rates[0],
          target,
          scope: graph.rateScope(target),
          hourlyMinor: 15000,
        },
      ],
    },
  };
}

// Opt-in parts exercise only. No product, garage or measured baseline.
export function exampleBench() {
  const basis = {
    configuration: "Fictional bench A",
    kitRevision: "Demo T1",
    kind: "fictional" as const,
  };
  const run = {
    ...basis,
    date: exampleDay,
    through: exampleDay,
    source: "Fictional paired test",
    method: "Stationary bench",
    conditions: "Same simulated ambient conditions",
    rpm: 3000,
    load: "Fixed load",
  };
  const readings = (power: number, torque: number, flow: number) => ({
    power: { value: power, unit: "hp", point: "Crankshaft" },
    torque: { value: torque, unit: "N·m", point: "Crankshaft" },
    flow: { value: flow, unit: "g/s", point: "Intake inlet" },
  });
  const before: Bench = {
    ...run,
    route: "baseline",
    kitRevision: "",
    readings: readings(120, 285, 90),
  };
  const after: Bench = {
    ...run,
    route: "top",
    readings: readings(126, 299, 94),
  };
  return { basis, before, after };
}

// Opt in separately from the route-only exercise. This is not an HPD manifest.
export function exampleKit(
  exercise: NonNullable<KitChoice["exercise"]>,
): KitChoice {
  const study = studySchema.parse({
    version: "cruiser.intercooler.1",
    sku: demoSku,
    revision: "EX-1",
    bundle: "training-cooler",
    route: "top",
    application: "HDJ81V-RNPEX",
    engine: "1HD-T",
    configuration: "Training rig only",
    reviewer: "Exercise",
    reviewed: exampleDay,
    expires: "2026-01-31",
    inspection: "Fictional inspection",
    instructions: "Training exercise 1",
    supports: "Fixture only",
    routing: "Fictional route",
    hardware:
      "Retain original intake and refit gasket. Base hardware unchanged.",
    signal: "Training take-off",
    electrical: "Fixture supply",
    intake: "retain",
    cooling: "independent",
    items: items.map(([id]) => ({
      id,
      quantity: id === "clamps" ? 4 : id === "tanks" || id === "hoses" ? 2 : 1,
      part: "exercise-" + id,
      included: !["wiring", "hardware"].includes(id),
    })),
  });
  return { sku: demoSku, revision: study.revision, study, exercise };
}

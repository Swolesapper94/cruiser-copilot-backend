// One isolated fictional visit. No truck, packet, price book or rate argument.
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

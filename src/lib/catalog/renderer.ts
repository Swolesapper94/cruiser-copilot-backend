import type { Profile } from "./configuration";
import { digest, reference, type Prepared } from "./reference";
import type { publicIndex } from "./project";
import template from "./delivery.json";
import { z } from "zod";

const distance = z.number().positive();
const recipe = z.strictObject({
  template: z.literal("rotary-delivery.v1"),
  basis: z.literal("illustrative"),
  units: z.literal("model"),
  outlet: z.strictObject({
    seat: distance,
    radius: distance,
    travel: z.tuple([distance, distance]),
    axis: z.tuple([z.literal(1), z.literal(0), z.literal(0)]),
  }),
  injector: z.strictObject({
    x: z.number(),
    angle: z.number(),
    seat: distance,
  }),
  pipe: z.strictObject({
    approach: distance,
    bendRadius: distance,
    bends: z.array(z.tuple([distance, z.number(), z.number()])),
  }),
});

// Endpoint IDs come from the normalized catalog. An animation phase is not
// evidence for the physical numbering of a distributor head.
export function renderKit(
  index: ReturnType<typeof publicIndex>,
  motion: Pick<Prepared["vehicle_header"]["motion"], "fuel" | "running">,
  source: unknown = template,
) {
  const rig = recipe.parse(source);
  const { running, fuel } = motion;
  const count = fuel.order.length;
  if (
    !count ||
    count !== rig.pipe.bends.length ||
    new Set(fuel.order).size !== count ||
    fuel.order.some((n) => !Number.isInteger(n) || n < 1 || n > count) ||
    running.degrees !== count * running.eventDegrees ||
    rig.outlet.travel[0] >= rig.outlet.travel[1]
  )
    throw Error("Delivery recipe and cycle disagree");
  const links = index.connections;
  const stations = index.byAlias["pump.delivery"].slots.map(
    ({ slot, station }, i) => {
      if (station !== i + 1) throw Error("Missing delivery position");
      const pipe = "pipes.line" + station,
        holder = "injectors.holder@" + station,
        nozzle = "injectors.nozzle@" + station,
        needle = "injectors.needle@" + station;
      if (
        !index.byAlias["injectors.needle"].slots.some((s) => s.slot === needle)
      )
        throw Error("Missing needle");
      for (const [a, b] of [
        [slot, pipe],
        [pipe, holder],
        [holder, nozzle],
      ]) {
        const edges = links.filter(
          (c) => c.source_slot === a && c.relation === "feeds",
        );
        if (
          edges.length !== 1 ||
          edges[0].target_slot !== b ||
          edges[0].source_port !== "out" ||
          edges[0].target_port !== "in" ||
          links.filter((c) => c.target_slot === b && c.relation === "feeds")
            .length !== 1
        )
          throw Error("Ambiguous fuel path");
      }
      return {
        station,
        slot,
        pipe,
        holder,
        needle,
        nozzle,
        phase: fuel.order.indexOf(station),
      };
    },
  );
  if (stations.length !== count) throw Error("Delivery port count mismatch");
  const cycle = {
    degrees: running.degrees,
    eventDegrees: running.eventDegrees,
    camTurns: running.camTurns,
    pumpTurns: running.pumpTurns,
    order: fuel.order,
  };
  return { ...rig, stations, cycle };
}

// The viewer only receives approved display fields. Embedded private
// configurations and intake candidates are deliberately unreachable here.
export function registry(
  index: ReturnType<typeof publicIndex>,
  profiles: Profile[],
  rig: ReturnType<typeof renderKit>,
) {
  const { schema, platform, engine, release } = index.manifest;
  return {
    schema,
    platform,
    engine,
    release,
    template: rig.template,
    viewerRevision: digest([reference.vehicle, reference.fuel, rig]),
    profiles: profiles.map((c) => ({
      id: c.id,
      model: c.model,
      month: c.month,
      market: c.market,
      trim: c.trim,
      options: c.options,
    })),
  };
}

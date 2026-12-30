import { createHash } from "node:crypto";
import { alternateLinks, vehicleGraph } from "../knowledge/vehicle";
import { fuelGraph } from "../knowledge/fuel";
import delivery from "./delivery.json";
import configurations from "./configurations.json";
import { classify, types } from "./vocabulary";

// The LC80 adapter alone knows the original viewer aliases and animated stations.
// A design key never doubles as a Toyota ordering number.
export const digest = (value: unknown) =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex");
const alternatives = [
  ...new Map(alternateLinks.map((l) => [JSON.stringify(l), l])).values(),
];
export const reference = {
  platform: "lc80",
  engine: String(vehicleGraph.recordModel.reference.engine),
  vehicle: vehicleGraph,
  fuel: fuelGraph,
  alternatives,
  // Cross-platform reuse requires explicit keys. A matching name is insufficient.
  designKeys: {} as Record<string, string>,
};

export function prepare(input: typeof reference = reference) {
  const { platform, engine, vehicle, fuel, alternatives } = input;
  const designs: {
    design: string;
    revision: string;
    kind: string;
    name: string;
    description: string;
  }[] = [];
  const nodes: {
    alias: string;
    parent: string | null;
    design: string;
    revision: string;
    ordinal: number;
  }[] = [];
  const positions: { slot: string; alias: string; station: number | null }[] =
    [];
  const pages = [],
    connections = [],
    ports = [];
  const terms = new Map<string, ReturnType<typeof classify>>();
  const navigation = [];
  const choices = [],
    requirements = [];
  const branches = vehicle.motion.fuel.branches;
  const repeated = new Set([
    "pump.delivery",
    "injectors.holder",
    "injectors.nozzle",
    "injectors.needle",
  ]);
  function add(
    alias: string,
    parent: string | null,
    name: string,
    description: string,
  ) {
    const design = input.designKeys[alias] ?? platform + "/" + alias;
    const fields = {
      kind: parent ? "component" : "assembly",
      name,
      description,
    };
    const revision = digest(fields);
    designs.push({ design, revision, ...fields });
    nodes.push({ alias, parent, design, revision, ordinal: nodes.length });
    if (parent) {
      if (repeated.has(alias)) {
        for (const { cylinder } of branches)
          positions.push({
            slot: alias + "@" + cylinder,
            alias,
            station: cylinder,
          });
      } else positions.push({ slot: alias, alias, station: null });
    }
  }
  for (const [key, s] of Object.entries(vehicle.systems)) {
    add(key, null, s.name, s.scope);
    for (const [ordinal, p] of s.sources.entries())
      pages.push({
        alias: key,
        ordinal,
        manual: p.manual,
        printed: p.printedPage,
        pdf_page: p.pdfPage,
      });
    for (const p of s.parts) add(key + "." + p.id, key, p.name, p.role);
  }
  for (const [origin, edges] of Object.entries(vehicle.links)) {
    for (const { relation: wording, target: destination } of edges) {
      navigation.push({
        origin,
        destination,
        wording,
        ordinal: navigation.length,
      });
    }
  }
  for (const a of alternatives) navigation.push({ ...a, ordinal: null });
  for (const { wording } of navigation) terms.set(wording, classify(wording));
  for (const [feature, values] of Object.entries(fuel.options))
    for (const [value, label] of values.entries())
      choices.push({ feature, value, label, ordinal: choices.length });
  for (const [gate, [key, aliases]] of Object.entries(
    fuel.optionalParts,
  ).entries()) {
    const [feature, values] = key.split(":");
    for (const [member_order, alias] of aliases.entries())
      for (const [value_order, value] of values.split(",").entries())
        requirements.push({
          alias,
          feature,
          value: Number(value),
          gate,
          member_order,
          value_order,
        });
  }
  // These branches follow the viewer's illustrative delivery paths. "station"
  // identifies the trace, never a physical distributor port letter or phase.
  for (const [i, { cylinder, target }] of branches.entries()) {
    const path = vehicle.motion.fuel.delivery[i];
    if (path[1] !== target || cylinder !== i + 1)
      throw Error("Unresolved delivery branch");
    const slots = path.map((alias) =>
      repeated.has(alias) ? alias + "@" + cylinder : alias,
    );
    for (let j = 1; j < slots.length; j++) {
      const source_slot = slots[j - 1],
        target_slot = slots[j];
      ports.push(
        { slot: source_slot, port: "out" },
        { slot: target_slot, port: "in" },
      );
      connections.push({
        source_slot,
        source_port: "out",
        target_slot,
        target_port: "in",
        relation: "feeds",
        basis: "illustrative",
        evidence: "motion.fuel.delivery[" + i + "][" + j + "]",
      });
    }
  }
  const features = vehicle.pumpDetails.map(
    ({ id, parent, name, role, source, related }, ordinal) => ({
      assembly: "pump",
      id,
      parent: "pump." + parent,
      name,
      description: role,
      source,
      related: related ? "pump." + related : null,
      ordinal,
    }),
  );
  const interfaces = vehicle.pumpInterfaces.map(
    ({ from, relation, to }, ordinal) => ({
      assembly: "pump",
      origin: from,
      destination: to,
      wording: relation,
      ordinal,
    }),
  );
  for (const { wording } of interfaces) terms.set(wording, classify(wording));
  const routes = vehicle.motion.routes.map(
    ({ id, assembly, name, domain, detail, requires, sources }, ordinal) => ({
      id,
      assembly,
      name,
      domain,
      detail,
      requires,
      sources,
      ordinal,
    }),
  );
  const steps = vehicle.motion.routes.flatMap(({ id, paths }) =>
    paths.flatMap((segments, path) =>
      segments.map((alias, step) => ({ route: id, path, step, alias })),
    ),
  );
  const sites = Object.entries(vehicle.buildSites).map(
    ([id, { label, options }], ordinal) => ({ id, label, options, ordinal }),
  );
  const targets = Object.entries(vehicle.buildSites).flatMap(
    ([site, { targets }]) =>
      targets.map((alias, ordinal) => ({ site, alias, ordinal })),
  );
  const services = Object.entries(vehicle.serviceOperations).map(
    ([id, { name, target, intent, view, callout, checks }], ordinal) => ({
      id,
      name,
      target,
      intent,
      drawing: view,
      callout,
      checks,
      ordinal,
    }),
  );
  const vocabulary = Array.from(terms, ([wording, term]) => ({
    wording,
    ...term,
  }));
  const rows = {
    platform,
    engine,
    designs,
    nodes,
    pages,
    positions,
    connections,
    ports,
    navigation,
    vocabulary,
    choices,
    requirements,
    features,
    interfaces,
    routes,
    steps,
    sites,
    targets,
    services,
    vehicle_header: {
      ...vehicle,
      links: null,
      systems: null,
      buildSites: null,
      pumpDetails: null,
      pumpInterfaces: null,
      motion: { ...vehicle.motion, routes: null },
      serviceOperations: null,
    },
    fuel_header: { ...fuel, options: null, optionalParts: null },
  };
  const release =
    platform +
    "-" +
    digest([rows, types, configurations, delivery]).slice(0, 24);
  return { release, ...rows };
}
export type Prepared = ReturnType<typeof prepare>;

import type { Reader } from "./database";
import type { Prepared } from "./reference";

// Allowlist fields from catalog.* only. The private truck journal is never
// joined here. PostgreSQL json keeps the original ordering of viewer headers.
type System = {
  name: string;
  scope: string;
  sources: { manual: string; printedPage: string; pdfPage: number }[];
  parts: { id: string; name: string; role: string }[];
};
type Node = Prepared["nodes"][number] & { name: string; description: string };
export async function readRelease(db: Reader, release: string) {
  async function rows<T>(sql: string) {
    return (await db.query<T>(sql, [release])).rows;
  }
  const [header] = await rows<
    Pick<Prepared, "vehicle_header" | "fuel_header"> & {
      family: string;
      engine: string;
    }
  >(
    "SELECT family, engine, vehicle_header, fuel_header FROM catalog.release WHERE id=$1",
  );
  if (!header) throw Error("Unknown catalog release");
  const nodes = await rows<Node>(`
    SELECT alias,parent,n.design,n.revision,ordinal,name,description
    FROM catalog.node n JOIN catalog.design_revision d USING(design,revision)
    WHERE release_id=$1 ORDER BY ordinal`);
  const systems: Record<string, System> = Object.create(null);
  for (const { alias, parent, name, description } of nodes) {
    if (parent === null)
      systems[alias] = { name, scope: description, sources: [], parts: [] };
    else
      systems[parent].parts.push({
        id: alias.slice(parent.length + 1),
        name,
        role: description,
      });
  }
  const pages = await rows<Prepared["pages"][number]>(
    "SELECT alias,manual,printed,pdf_page,ordinal FROM catalog.source_page WHERE release_id=$1 ORDER BY alias,ordinal",
  );
  for (const p of pages)
    systems[p.alias].sources.push({
      manual: p.manual,
      printedPage: p.printed,
      pdfPage: p.pdf_page,
    });
  const navigation = await rows<Prepared["navigation"][number]>(
    "SELECT origin,destination,wording,ordinal FROM catalog.navigation WHERE release_id=$1 ORDER BY ordinal NULLS LAST, origin,destination,wording",
  );
  const links: Record<string, { relation: string; target: string }[]> =
    Object.create(null);
  for (const { origin, destination, wording, ordinal } of navigation) {
    if (ordinal !== null)
      (links[origin] ??= []).push({ relation: wording, target: destination });
  }
  const options: Record<string, string[]> = Object.create(null);
  for (const { feature, label } of await rows<Prepared["choices"][number]>(
    "SELECT feature,label,value,ordinal FROM catalog.choice WHERE release_id=$1 ORDER BY ordinal",
  )) {
    (options[feature] ??= []).push(label);
  }
  const requirements = await rows<{
    feature: string;
    values: number[];
    aliases: string[];
  }>(`
    SELECT feature, array_agg(value ORDER BY value_order) FILTER (WHERE member_order=0) AS values,
      array_agg(alias ORDER BY member_order) FILTER (WHERE value_order=0) AS aliases
    FROM catalog.requirement WHERE release_id=$1 GROUP BY gate,feature ORDER BY gate`);
  const optionalParts = Object.fromEntries(
    requirements.map((t) => [t.feature + ":" + t.values.join(","), t.aliases]),
  );
  const vocabulary = await rows<Prepared["vocabulary"][number]>(
    "SELECT wording,relation,direction FROM catalog.term WHERE release_id=$1 ORDER BY wording",
  );
  const positions = await rows<Prepared["positions"][number]>(
    "SELECT slot,alias,station FROM catalog.occurrence WHERE release_id=$1 ORDER BY slot",
  );
  const connections = await rows<Prepared["connections"][number]>(
    "SELECT source_slot,source_port,target_slot,target_port,relation,basis,evidence FROM catalog.connection WHERE release_id=$1 ORDER BY source_slot, target_slot",
  );
  const features = await rows<Prepared["features"][number]>(
    "SELECT assembly,id,parent,name,description,source,related,ordinal FROM catalog.inspection_feature WHERE release_id=$1 ORDER BY assembly,ordinal",
  );
  const interfaces = await rows<Prepared["interfaces"][number]>(
    "SELECT assembly,origin,destination,wording,ordinal FROM catalog.feature_link WHERE release_id=$1 ORDER BY assembly,ordinal",
  );
  const pumpDetails = features
    .filter((f) => f.assembly === "pump")
    .map(({ id, parent, name, description, source, related }) => ({
      id,
      parent: parent.slice(5),
      name,
      role: description,
      source,
      related: related?.slice(5) ?? null,
    }));
  const pumpInterfaces = interfaces
    .filter((i) => i.assembly === "pump")
    .map(({ origin, wording, destination }) => ({
      from: origin,
      relation: wording,
      to: destination,
    }));
  const steps = await rows<Prepared["steps"][number]>(
    "SELECT route,path,step,alias FROM catalog.motion_step WHERE release_id=$1 ORDER BY route,path,step",
  );
  const paths: Record<string, string[][]> = Object.create(null);
  for (const s of steps) ((paths[s.route] ??= [])[s.path] ??= []).push(s.alias);
  const routes = (
    await rows<Prepared["routes"][number]>(
      "SELECT id,assembly,name,domain,detail,requires,sources FROM catalog.motion_route WHERE release_id=$1 ORDER BY ordinal",
    )
  ).map(({ id, assembly, name, domain, detail, requires, sources }) => ({
    id,
    assembly,
    name,
    domain,
    detail,
    requires,
    paths: paths[id],
    sources,
  }));
  const targets = await rows<Prepared["targets"][number]>(
    "SELECT site,alias,ordinal FROM catalog.build_target WHERE release_id=$1 ORDER BY site,ordinal",
  );
  const sites = await rows<Prepared["sites"][number]>(
    "SELECT id,label,options FROM catalog.build_site WHERE release_id=$1 ORDER BY ordinal",
  );
  const buildSites = Object.fromEntries(
    sites.map(({ id, label, options }) => [
      id,
      {
        label,
        targets: targets.filter((t) => t.site === id).map((t) => t.alias),
        options,
      },
    ]),
  );
  const services = await rows<Prepared["services"][number]>(
    "SELECT id,name,target,intent,drawing,callout,checks,ordinal FROM catalog.service_operation WHERE release_id=$1 ORDER BY ordinal",
  );
  const serviceOperations = Object.fromEntries(
    services.map(({ id, name, target, intent, drawing, callout, checks }) => [
      id,
      {
        name,
        target,
        intent,
        view: drawing,
        callout,
        checks,
      },
    ]),
  );
  return {
    vehicle: {
      ...header.vehicle_header,
      links,
      systems,
      pumpDetails,
      pumpInterfaces,
      motion: { ...header.vehicle_header.motion, routes },
      buildSites,
      serviceOperations,
    },
    fuel: { ...header.fuel_header, options, optionalParts },
    index: publicIndex({
      release,
      engine: header.engine,
      platform: header.family,
      nodes,
      vocabulary,
      positions,
      connections,
      navigation,
      features,
      steps,
      targets,
      services,
    }),
  };
}

// The new endpoint is additive. Old IDs, destination order, motion and
// authored labels are left intact for the deployed Three.js viewer.
export function publicIndex(
  p: Pick<
    Prepared,
    | "release"
    | "engine"
    | "platform"
    | "nodes"
    | "vocabulary"
    | "positions"
    | "connections"
    | "navigation"
    | "features"
    | "steps"
    | "targets"
    | "services"
  >,
) {
  const { release, platform, engine } = p;
  const byAlias = Object.fromEntries(
    p.nodes.map((n) => [
      n.alias,
      {
        design: n.design,
        revision: n.revision,
        slots: [] as Prepared["positions"],
        features: [] as string[],
        routes: [] as string[],
        buildSites: [] as string[],
        serviceOperations: [] as string[],
        additional: [] as { relation: string; target: string }[],
      },
    ]),
  );
  for (const f of p.features) byAlias[f.parent].features.push(f.id);
  for (const s of p.steps) {
    const ids = byAlias[s.alias].routes;
    if (!ids.includes(s.route)) ids.push(s.route);
  }
  for (const t of p.targets) byAlias[t.alias].buildSites.push(t.site);
  for (const s of p.services) byAlias[s.target].serviceOperations.push(s.id);
  for (const pos of p.positions) byAlias[pos.alias].slots.push(pos);
  for (const a of p.navigation) {
    if (a.ordinal === null)
      byAlias[a.origin].additional.push({
        relation: a.wording,
        target: a.destination,
      });
  }
  const order = (a: string, b: string) => (a === b ? 0 : a < b ? -1 : 1);
  for (const group of Object.values(byAlias)) {
    group.routes.sort();
    group.buildSites.sort();
    group.slots.sort((a, b) => (a.station ?? 0) - (b.station ?? 0));
    group.additional.sort(
      (a, b) => order(a.target, b.target) || order(a.relation, b.relation),
    );
  }
  const vocabulary = Object.fromEntries(
    p.vocabulary.map(({ wording, ...term }) => [wording, term]),
  );
  const componentLinks = p.navigation.filter(
    (l) => l.ordinal !== null && l.origin.includes("."),
  );
  const unresolved = componentLinks.filter(
    (l) => vocabulary[l.wording].direction === "unresolved",
  ).length;
  return {
    manifest: {
      schema: "cruiser.catalog.1",
      release,
      platform,
      engine,
      status: "reference-only",
      nodes: p.nodes.length,
      slots: p.positions.length,
      inspectionFeatures: p.features.length,
      motionSteps: p.steps.length,
      componentLinks: componentLinks.length,
      unresolved,
    },
    byAlias,
    vocabulary,
    connections: [...p.connections].sort(
      (a, b) =>
        order(a.source_slot, b.source_slot) ||
        order(a.target_slot, b.target_slot),
    ),
  };
}

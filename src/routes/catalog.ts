import { Router } from "express";
import published from "@/lib/catalog/published";
import { types } from "@/lib/catalog/vocabulary";

const { index, configurations, vehicle, coverage } = published;
export const catalogRouter = Router();

catalogRouter.get("/", (_req, res) => {
  res.json({ ...index.manifest, configurations, types });
});
catalogRouter.get("/registry", (_req, res) => res.json(published.registry));
catalogRouter.get("/templates/:template", (req, res) => {
  if (req.params.template !== published.rig.template) {
    res.status(404).json({ error: { code: "unknown_template" } });
    return;
  }
  res.json(published.rig);
});
catalogRouter.get("/configurations/:id", (req, res) => {
  const profile = configurations.find((c) => c.id === req.params.id);
  if (!profile) {
    res.status(404).json({ error: { code: "unknown_profile" } });
    return;
  }
  const assemblies = Object.keys(vehicle.systems).map((alias) => ({
    alias,
    design: index.byAlias[alias].design,
    revision: index.byAlias[alias].revision,
    status: coverage[alias][profile.id],
  }));
  const unresolved = Object.keys(coverage).filter(
    (alias) => coverage[alias][profile.id] === "unknown",
  );
  res.json({
    release: index.manifest.release,
    profile,
    assemblies,
    unresolved,
    template: published.rig.template,
  });
});
catalogRouter.get("/components/:alias", (req, res) => {
  const alias = req.params.alias;
  if (!Object.hasOwn(index.byAlias, alias)) {
    res.status(404).json({ error: { code: "unknown_component" } });
    return;
  }
  const {
    slots,
    design,
    revision,
    additional,
    features,
    routes,
    buildSites,
    serviceOperations,
  } = index.byAlias[alias];
  const slotIds = new Set(slots.map((p) => p.slot));
  const labels = (rows: typeof additional) =>
    rows.map(({ target, relation: label }) => ({
      target,
      label,
      ...(alias.includes(".")
        ? index.vocabulary[label]
        : { relation: "overview", direction: "unresolved" }),
    }));
  const [assembly, part] = alias.split(".");
  const group = vehicle.systems[assembly];
  const name = part ? group.parts.find((p) => p.id === part)?.name : group.name;
  res.json({
    ...index.manifest,
    alias,
    name,
    applicability: coverage[alias],
    design,
    revision,
    positions: slots.map((slot) => ({
      ...slot,
      href:
        "/?" +
        new URLSearchParams({
          assembly,
          ...(part ? { component: part } : {}),
          ...(slot.station ? { cylinder: String(slot.station) } : {}),
        }),
    })),
    features,
    routes,
    buildSites,
    serviceOperations,
    navigation: labels(vehicle.links[alias] ?? []),
    additional: labels(additional),
    connections: index.connections.filter(
      (c) => slotIds.has(c.source_slot) || slotIds.has(c.target_slot),
    ),
  });
});

import { expect, it } from "vitest";
import request from "supertest";
import { createApp } from "@/server";
import { vehicleGraph as g } from "./vehicle";
it("serves a connected assembly graph with bidirectional subsystem links and component provenance", async () => {
  const reply = await request(createApp())
    .get("/api/assemblies/1hd-t")
    .expect(200);
  expect(reply.body).toEqual(g);
  const ids = Object.keys(g.systems);
  expect(ids).toHaveLength(87);
  const all = ids.flatMap((id) => [
    id,
    ...g.systems[id].parts.map((p) => id + "." + p.id),
  ]);
  expect(Object.keys(g.links).sort()).toEqual([...all].sort());
  for (const [id, a] of Object.entries(g.systems)) {
    expect(a.parts.length).toBeGreaterThan(1);
    for (const p of a.sources) expect(p.pdfPage).toBeGreaterThan(0);
    for (const e of g.links[id])
      expect(g.links[e.target].some((back) => back.target === id)).toBe(true);
  }
  for (const [id, links] of Object.entries(g.links)) {
    expect(new Set(links.map((e) => e.target)).size).toBe(links.length);
    for (const e of links) {
      expect(all).toContain(e.target);
      expect(id).not.toBe(e.target);
    }
  }
  const seen = new Set(["pump"]);
  for (const id of seen) for (const e of g.links[id]) seen.add(e.target);
  expect([...seen].sort()).toEqual(ids.sort());
  expect(g.links["pump.delivery"]).toContainEqual({
    relation: "Feeds",
    target: "injectors.holder",
  });
  expect(g.systems.injectors.sources[0]).toEqual({
    manual: "RM172E",
    printedPage: "FU-18",
    pdfPage: 157,
  });
});

it("connects each pipe to its shared supports and preserves navigation back to fitted assemblies", () => {
  const targets = (key: string) => g.links[key].map((link) => link.target);
  const supported = Array.from({ length: 6 }, (_, i) => "pipes.line" + (i + 1));
  expect(targets("pipes.clamps").sort()).toEqual(supported);
  for (const id of [
    "pipes.clamps",
    "filter.media",
    "cabin.frontDoors",
    "injectors.shim",
    "injectors.adjust",
  ]) {
    for (const linked of targets(id)) expect(targets(linked)).toContain(id);
  }
  expect(targets("filter.media")).toEqual(
    expect.arrayContaining(["filter.can", "filter.head"]),
  );
  expect(targets("cabin.frontDoors")).toContain("cabin.mirrors");
});

it("keeps build alternatives tied to inspectable components and separates axle variants", () => {
  for (const {targets,options} of Object.values(g.buildSites)) {
    expect(options.length).toBeGreaterThan(1);
    for (const target of targets) {
      expect(target).toContain(".");
      expect(g.links[target]?.length).toBeGreaterThan(0);
    }
  }
  for (const end of ["rearFull","rearSemi"]) {
    for (const side of ["left","right"]) {
      const key = end+"."+side+"Shaft";
      expect(g.links[key].map(l=>l.target)).toContain("rearDiff."+side);
      expect(g.links["rearDiff."+side].map(l=>l.target)).toContain(key);
    }
  }
  for (const shaft of ["frontProp","rearProp"]) {
    expect(g.systems[shaft].sources[0].pdfPage).toBe(243);
    for (const end of ["slip","fixed"])
      expect(g.links[shaft+"."+end+"Spider"].map(l=>l.target))
        .toContain(shaft+"."+end+"Cups");
  }
});

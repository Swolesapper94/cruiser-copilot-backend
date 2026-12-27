import { expect, it } from "vitest";
import { pumpDetails } from "./pumpDetails";
import { vehicleGraph } from "./vehicle";
import { injectionPump } from "./pump";
it("keeps inspection features under the same 13 pump assemblies", () => {
  expect(new Set(pumpDetails.map((d) => d.id)).size).toBe(pumpDetails.length);
  expect(new Set(pumpDetails.map((d) => d.parent))).toEqual(
    new Set(injectionPump.components.map((c) => c.id)),
  );
  for (const d of pumpDetails) {
    for (const k of [d.parent, d.related].filter(Boolean))
      expect(Object.hasOwn(vehicleGraph.links, "pump." + k)).toBe(true);
    expect(d.source).toMatch(/^RM172E FU-\d+$/);
  }
});
it("connects every inspection feature to the drive through physical interfaces", () => {
  const found = new Set(["input"]);
  const edges = vehicleGraph.pumpInterfaces;
  for (let i = 0; i < pumpDetails.length; i++)
    for (const { from, to } of edges) {
      if (found.has(from) || found.has(to)) {
        found.add(from);
        found.add(to);
      }
    }
  expect(found).toEqual(new Set(pumpDetails.map((n) => n.id)));
  expect(new Set(edges.map((e) => e.from + "/" + e.to)).size).toEqual(
    edges.length,
  );
});

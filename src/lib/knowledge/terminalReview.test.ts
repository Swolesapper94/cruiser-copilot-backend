import { it, expect } from "vitest";
import { vehicleGraph as graph } from "./vehicle";
import { fuelGraph } from "./fuel";

const review = graph.motion.terminalReview;
const get = (id: string) => review.find((r) => r.id === id)!;

it("resolves terminal references to cited sources, checks and exploded parts", () => {
  expect(new Set(review.map((r) => r.id)).size).toBe(review.length);
  for (const r of review) {
    expect(r.sources.length).toBeGreaterThan(0);
    expect(r.sources.every((s) => s.pdfPage > 0)).toBe(true);
    expect(r.branches.every((id) => graph.motion.circuits.some((b) => b.id === id))).toBe(true);
    expect(Object.hasOwn(fuelGraph.checks, r.check)).toBe(true);
    for (const pt of r.points) {
      expect(graph.links[pt.target], pt.target).toBeDefined();
      expect(pt.mark.trim()).not.toBe("");
    }
  }
});

it("retains original warning order and scopes the regulator labels to the branch", () => {
  expect(get("diagram-lamp").points.slice(-3).map((p) => p.target))
    .toEqual(["harness.lamp", "distribution.chg", "alternator.lamp"]);
  expect(get("regulator").points.map((p) => p.mark)).toEqual(["Plug","S","IG","L"]);
  expect(graph.links["distribution.chg"]).toContainEqual({relation:"Lamp branch via",target:"harness.reg"});
  expect(graph.links.distribution.some((link) => link.relation === "Lamp branch via")).toBe(false);
  expect(graph.links["distribution.chg"]).toContainEqual({relation:"Connects to L",target:"alternator.lamp"});
});

it("keeps separate return circuits, contact sets and control voltages", () => {
  expect(get("coil-earth").requires).toEqual(["cranking:0"]);
  expect(get("coil-timer").requires).toEqual(["cranking:1"]);
  expect(get("diagram-auto").points.some((p) => p.target === "startControl.neutral")).toBe(true);
  expect(get("diagram-manual").points.some((p) => p.target === "startControl.neutral")).toBe(false);
  for (const [id, marks] of Object.entries({
    "coil-check":["ST","E"], "contact-check":["B","MG"],
    "converter-coil":["e","g"], "converter-earth":["1−","E"],
    "converter-parallel":["1+","2+"], "converter-series":["1−","2+"],
    "hold-coil":["1","3"], "hold-contact":["2","4"],
  })) expect(get(id).points.map((p) => p.mark)).toEqual(marks);
  for (const r of review.filter((r) => r.id.startsWith("converter-")))
    expect(r.sources[0].printedPage).toBe("ST-29");
});

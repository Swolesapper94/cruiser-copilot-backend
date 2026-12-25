import { expect, it } from "vitest";
import request from "supertest";
import { createApp } from "@/server";
import { vehicleGraph as g } from "./vehicle";
import { fuelGraph as f } from "./fuel";
import { pumpDiagnostics } from "./pump-diagnostics";

it("serves reference-only fuel paths without vehicle identity or calibration values", async () => {
  const reply = await request(createApp())
    .get("/api/assemblies/1hd-t/fuel")
    .expect(200);
  expect(reply.body).toEqual(f);
  expect(f.vehicleMatched).toBe(false);
  expect(JSON.stringify(f)).not.toMatch(/"(facts|values|score|weight)":/);
});
it("connects every fuel component and diagnostic path to known endpoints", () => {
  const covered = new Set<string>(),
    tests = new Set<string>();
  expect(new Set(f.modes.map((m) => m.id)).size).toBe(f.modes.length);
  for (const m of f.modes) {
    expect(m.direct.length).toBeGreaterThan(0);
    for (const id of m.parts) {
      expect(g.links[id]).toBeDefined();
      covered.add(id);
    }
    for (const id of m.observations) expect(f.symptoms[id]).toBeTruthy();
    for (const id of m.pumpModes)
      expect(pumpDiagnostics.modes.find((p) => p.id === id)).toBeDefined();
    for (const id of [...m.direct, ...m.alternatives]) {
      expect(f.checks[id].sources.length).toBeGreaterThan(0);
      tests.add(id);
      for (const p of f.checks[id].sources)
        expect(p.pdfPage).toBeGreaterThan(0);
    }
  }
  for (const p of Object.keys(g.links).filter((p) =>
    /^(tank|lines|filter|pipes|injectors)\./.test(p),
  ))
    expect(covered.has(p), p).toBe(true);
  for (const r of f.routes)
    for (const id of r.parts) expect(g.links[id]).toBeDefined();
  for (const p of Object.values(f.optionalParts).flat())
    expect(g.links[p]).toBeDefined();
  expect([...tests].sort()).toEqual(Object.keys(f.checks).sort());
});
it("separates installations, stages, checks and model-specific electrical circuits", () => {
  expect(f.checks.first.sources.map((s) => s.printedPage)).toContain("FU-25");
  expect(f.checks.second.sources.map((s) => s.printedPage)).toContain("FU-23");
  expect(f.checks.relay.requires).toEqual(["heater:0", "chassis:0"]);
  expect(f.checks.auxLevel.sources[0]).toEqual({
    manual: "RM184E",
    printedPage: "BE-59",
    pdfPage: 612,
  });
  expect(f.checks.auxLevel.requires).toEqual(["tanks:1"]);
  expect(f.checks.mainLevel.sources[1].pdfPage).toBe(611);
  for (let n = 1; n <= 6; n++) {
    const line = "pipes.line" + n;
    expect(g.links[line].map((l) => l.target)).toEqual(
      expect.arrayContaining([
        "injectors.holder",
        "pump.delivery",
        "pipes.unions",
      ]),
    );
    expect(f.modes.find((m) => m.id === "delivery-" + n)?.parts).toContain(
      line,
    );
  }
});

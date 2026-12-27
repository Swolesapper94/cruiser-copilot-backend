import { expect, it } from "vitest";
import request from "supertest";
import { createApp } from "@/server";
import { pumpListing } from "./pump-catalogue";
import { injectionPump } from "./pump";

it("serves a closed navigable 1HD-T reference graph with manual locators", async () => {
  const response = await request(createApp())
    .get("/api/assemblies/1hd-t/injection-pump")
    .expect(200);
  expect(response.body).toEqual(injectionPump);
  expect(injectionPump.status).toBe("reference-only");
  const nodes = injectionPump.components;
  const ids = new Set(nodes.map((n) => n.id));
  expect(ids.size).toBe(13);
  const cold = nodes.find((node) => node.id === "acsd")!;
  expect(cold.failureModeIds).toEqual(["wax-delay"]);
  expect(cold.links.map((e) => e.target)).toEqual(["timer", "governor"]);
  expect(cold.sources.map((s) => s.printedPage)).toContain("FU-91");
  for (const node of nodes) {
    expect(node.sources.length).toBeGreaterThan(0);
    for (const link of node.links)
      expect(ids.has(link.target as typeof node.id)).toBe(true);
    expect(node.topics.length).toBeGreaterThan(0);
  }
  expect(nodes.find((n) => n.id === "delivery")?.sources).toContainEqual({
    printedPage: "FU-41",
    pdfPage: 180,
  });
  expect(nodes.find((n) => n.id === "timer")?.topics[0].testIds).toContain(
    "measure-plunger-stroke",
  );
  expect(nodes.find((n) => n.id === "solenoid")?.topics[0].testIds).toEqual([]);
  await request(createApp())
    .get("/api/assemblies/1hd-ft/injection-pump")
    .expect(404);
});

it("limits Japanese catalogue leads by model suffix and production interval", () => {
  const auto = "HDJ81V-RNPEX";
  const manual = "HDJ81V-RNMEX";
  expect(pumpListing(auto, "1992-07")).toMatchObject({
    from: "1990-01",
    to: "1992-07",
    number: null,
  });
  expect(pumpListing(auto, "1992-08")?.source).toContain("RNPEX_2202.3.html");
  expect(
    pumpListing(auto, "1992-08", { [auto + "/1992-08"]: "fixture" })?.number,
  ).toBe("fixture");
  expect(pumpListing(manual, "1991-03")?.from).toBe("1990-01");
  expect(pumpListing(manual, "1991-04")?.from).toBe("1991-04");
  expect(pumpListing(manual, "1992-08")?.source).toContain("RNMEX_2202.3.html");
  expect(pumpListing("HDJ81V-RNPGX", "1992-07")).toBeNull();
  expect(pumpListing(auto, "1995-01")).toBeNull();
  expect(pumpListing(auto, "1992-13")).toBeNull();
  expect(pumpListing("HDJ81V-RNPEW", "1995-01")).toBeNull();
  expect(pumpListing("HDJ81V", "1992-07")).toBeNull();
});

it("connects every pump group to its own modes and reaches every check, with no orphan or cyclic setup", () => {
  const { components, diagnostics: g } = injectionPump;
  const checkIds = Object.keys(g.checks);
  const reachable = new Set<string>();
  const ids = g.modes.map((m) => m.id);
  expect(new Set(ids).size).toBe(38);
  expect(ids.length).toBe(38);
  expect(components.flatMap((c) => c.failureModeIds).sort()).toEqual(
    ids.sort(),
  );
  for (const c of components) {
    expect(c.failureModeIds.length).toBeGreaterThan(0);
    expect(c.failureModeIds).toEqual(
      g.modes.filter((m) => m.group === c.id).map((m) => m.id),
    );
  }
  for (const m of g.modes) {
    expect(
      components.find((c) => c.id === m.group)?.topics.map((t) => t.topic),
    ).toContain(m.topic.topic);
    expect(m.observations.length).toBeGreaterThan(0);
    expect(m.checks.length).toBeGreaterThan(0);
    for (const observation of m.observations)
      expect(g.symptoms[observation]).toBeTruthy();
    expect(m.supports && m.alternative && m.topic.component).toBeTruthy();
    for (const page of m.branches) expect(page.printedPage).toMatch(/^EM-/);
    for (const id of m.checks) {
      const check = g.checks[id];
      reachable.add(id);
      expect(check.prerequisites).toEqual(
        check.setting === "stand" ? ["baseline"] : [],
      );
      for (const dep of check.prerequisites) reachable.add(dep);
    }
  }
  expect(g.checks.baseline.prerequisites).toEqual([]);
  expect([...reachable].sort()).toEqual(checkIds.sort());
  for (const check of Object.values(g.checks)) {
    expect(check.sources.length).toBeGreaterThan(0);
    expect(check.caution && check.tool && check.observe).toBeTruthy();
    for (const source of check.sources) {
      const [section, page] = source.printedPage.split("-");
      expect(source.pdfPage).toBe(
        Number(page) + (section === "A" ? 317 : section === "EM" ? 11 : 139),
      );
    }
  }
});

it("keeps installed lift, internal geometry and stand advance separate and flags disputed rows", () => {
  const { checks, modes, warnings, specificationLocked } =
    injectionPump.diagnostics;
  expect(specificationLocked).toBe(true);
  expect(checks.static.setting).toBe("vehicle");
  expect(checks.static.relatedTests.map((t) => t.id)).toContain(
    "measure-plunger-stroke",
  );
  expect(checks.preStroke.setting).toBe("inspection");
  expect(checks.advance.setting).toBe("stand");
  expect(checks.advance.sources).toContainEqual({
    printedPage: "FU-78",
    pdfPage: 217,
  });
  expect(modes.find((m) => m.id === "wax-delay")?.option).toBe("ACSD");
  expect(modes.find((m) => m.id === "valve-open")?.observations).toContain(
    "stop",
  );
  expect(warnings.map((w) => w.check)).toEqual(
    expect.arrayContaining([
      "advance",
      "preStroke",
      "fittings",
      "boostCurve",
      "balance",
    ]),
  );
  for (const w of warnings) {
    const check = checks[w.check as keyof typeof checks];
    for (const source of w.sources)
      expect(check.sources).toContainEqual(source);
  }
  expect(JSON.stringify(injectionPump.diagnostics)).not.toMatch(
    /"(score|weight|values|limits|threshold|facts)":/,
  );
});

it("distinguishes direct checks, effects and competing explanations at each physical delivery site", () => {
  const { modes } = injectionPump.diagnostics;
  for (const m of modes) {
    expect(Object.values(m.checkRoles)).toContain("direct");
    expect(Object.keys(m.checkRoles)).toEqual(m.checks);
    expect(m.sites.map((s) => s.site)).toEqual(
      m.group === "delivery" ? Array.from("ABCDEF") : [],
    );
  }
  expect(modes.find((m) => m.id === "valve-drag")?.checkRoles).toEqual({
    balance: "effect",
    valve: "direct",
    valveSpring: "alternative",
  });
  expect(modes.find((m) => m.id === "timer-drag")?.checkRoles).toMatchObject({
    pressure: "alternative",
    advance: "direct",
  });
});

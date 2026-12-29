import { expect, it } from "vitest";
import { vehicleGraph as graph } from "./vehicle";
import { fuelGraph } from "./fuel";
import { buildMotion } from "./motion";

const { fuel, routes } = graph.motion;
const ids = (key: string) => graph.links[key].map((e) => e.target);
it("maintains reciprocal component navigation even where relation names differ", () => {
  const missing = [];
  for (const [from, edges] of Object.entries(graph.links)) {
    for (const { target } of edges)
      if (!ids(target).includes(from)) missing.push([from, target]);
  }
  expect(missing).toEqual([]);
});
it("keeps 1HD-T events distinct from front-to-back cylinder numbering and port letters", () => {
  expect(fuel.engine).toBe("1HD-T");
  expect(fuel.order).toEqual([1, 4, 2, 6, 3, 5]);
  expect(fuel.sources.map((s) => [s.printedPage, s.pdfPage])).toEqual([
    ["EM-3", 14],
    ["A-3", 320],
    ["A-11", 328],
  ]);
  expect(fuel.branches.map((b) => b.cylinder)).toEqual([1, 2, 3, 4, 5, 6]);
  for (const b of fuel.branches) {
    const n = b.cylinder;
    expect(b.target).toBe("pipes.line" + n);
    expect([b.piston, b.glow, b.intake, b.exhaust]).toEqual([
      "bottom.piston" + n,
      "glow.plug" + n,
      "valvetrain.intake" + n,
      "valvetrain.exhaust" + n,
    ]);
    expect(
      graph.links[b.target]
        .filter((e) => e.relation === "Same cylinder as")
        .map((e) => e.target)
        .sort(),
    ).toEqual([b.intake, b.exhaust, b.piston, b.glow].sort());
    expect(fuel.delivery[n - 1]).toEqual([
      "pump.delivery",
      b.target,
      "injectors.holder",
      "injectors.nozzle",
    ]);
  }
  expect(fuel.supply).toEqual([
    "tank.screen",
    "tank.pickup",
    "lines.main",
    "lines.inlet",
    "filter.head",
    "filter.media",
    "filter.head",
    "lines.clean",
    "lines.union",
    "pump.feed",
    "pump.body",
    "pump.plunger",
    "pump.head",
    "pump.delivery",
  ]);
  for (const s of [...fuel.stops, ...fuel.branches])
    for (const id of [s.target, ...s.parts, ...s.related])
      expect(graph.links[id], id).toBeDefined();
});
it("requires supported paths, references and consistent optional equipment for each trace", () => {
  expect(new Set(routes.map((r) => r.id)).size).toEqual(routes.length);
  const optional = Object.entries(fuelGraph.optionalParts);
  for (const route of routes) {
    for (const rule of route.requires) {
      const [key, values] = rule.split(":");
      const options = fuelGraph.options[key as keyof typeof fuelGraph.options];
      for (const value of values.split(","))
        expect(options?.[Number(value)], rule).toBeDefined();
    }
    expect(route.paths.length).toBeGreaterThan(0);
    expect(route.sources.length).toBeGreaterThan(0);
    for (const source of route.sources)
      expect(graph.systems[route.assembly].sources).toContainEqual(source);
    for (const path of route.paths) {
      expect(path.length).toBeGreaterThan(1);
      expect(new Set(path).size).toBe(path.length);
      for (const key of path) {
        expect(key.split(".")[0]).toEqual(route.assembly);
        for (const [rule, targets] of optional) {
          if (targets.includes(key) || targets.includes(route.assembly))
            expect(route.requires, route.id).toContain(rule);
        }
      }
    }
  }
  const get = (id: string) => routes.find((r) => r.id === id)!.paths;
  expect(get("cycle").map((lane) => lane[0])).toEqual(
    fuel.order.map((n) => "bottom.piston" + n),
  );
  expect(get("direct")).toEqual([
    ["manual.input", "manual.hub2", "manual.output"],
  ]);
  expect(get("reverse-manual")).toEqual([
    ["manual.input", "manual.counter", "manual.hub4", "manual.reverse", "manual.idler", "manual.output"],
  ]);
  expect(get("locked").flat()).not.toContain("automatic.turbine");
  expect(get("two").flat()).not.toContain("transfer.front");
  for (const id of ["four", "low-part", "high-full", "low-full"])
    expect(
      get(id)
        .map((path) => path.at(-1))
        .sort(),
    ).toEqual(["transfer.front", "transfer.rear"]);
  const broken = { ...graph.links, "starter.idler": [] };
  expect(() => buildMotion(broken, () => fuel.sources[0])).toThrow(
    "Broken motion link",
  );
});

it("connects all six stations to a single cam, distributor and free turbo shaft", () => {
  const { running } = graph.motion;
  expect(running.eventDegrees * fuel.order.length).toBe(running.degrees);
  for (const id of running.modes)
    expect(routes.find((r) => r.id === id)?.requires).toContain("engine:0");
  for (const [i, b] of fuel.branches.entries()) {
    expect(running.exhaust[i][0]).toBe(b.exhaust);
    expect(running.induction[i].at(-1)).toBe(b.intake);
    expect(running.injection[i][1]).toBe(b.target);
  }
  const broken = {
    ...graph.links,
    "timing.lower": graph.links["timing.lower"].filter(
      (e) => e.target !== "timing.belt",
    ),
  };
  expect(() => buildMotion(broken, () => fuel.sources[0])).toThrow(
    "Broken motion link",
  );
});

it("links the chamber, bypass and pressure feedback to verified hardware and diagnostic tests", () => {
  const { running } = graph.motion;
  expect(routes.find((r) => r.id === "boost")!.paths).toContainEqual([
    "turbo.compressor",
    "turbo.signal",
    "turbo.actuator",
    "turbo.gate",
  ]);
  expect(routes.find((r) => r.id === "boost")!.paths).toContainEqual([
    "turbo.turbine",
    "turbo.gate",
    "turbo.elbow",
  ]);
  for (const [i, b] of fuel.branches.entries()) {
    expect(running.combustion[i]).toEqual([
      b.target,
      b.piston,
      b.exhaust,
      "turbo.manifold",
    ]);
  }
  expect(running.feedback.fuel).toEqual([
    "turbo.compressor",
    "turbo.intake",
    "pump.boost",
    "pump.governor",
    "pump.plunger",
    "pump.head",
    "pump.delivery",
  ]);
  expect(running.feedback.cold).toEqual([
    "pump.timer",
    "pump.acsd",
    "pump.governor",
  ]);
  expect(new Set(running.simulations.map((s) => s.mode)).size).toBe(
    running.simulations.length,
  );
  expect(
    running.simulations.filter((s) => s.perCylinder).map((s) => s.mode),
  ).toEqual(["drag", "cylinder"]);
  expect(fuelGraph.modes.find((m) => m.id === "cylinder")!.direct).toContain(
    "compression",
  );
  for (const example of running.simulations) {
    const hypothesis = fuelGraph.modes.find((m) => m.id === example.mode)!;
    expect(hypothesis.parts).toContain(example.target);
    expect(graph.links[example.target]).toBeDefined();
    expect(hypothesis.direct.length).toBeGreaterThan(0);
    for (const check of hypothesis.direct)
      expect(Object.hasOwn(fuelGraph.checks, check)).toBe(true);
  }
});

it("traces only identified manual branches and keeps CHG on L, not on S", () => {
  const paths = graph.motion.circuits;
  const find = (id: string) => paths.find((p) => p.id === id)!;
  const keys = (id: string) => find(id).steps.map((n) => n.target);
  expect(new Set(paths.map((p) => p.id)).size).toEqual(paths.length);
  for (const path of paths) {
    expect(path.sources.length).toBeGreaterThan(0);
    expect(path.sources.every((s) => Number.isInteger(s.pdfPage))).toBe(true);
    for (const { target } of path.steps)
      expect(graph.links[target], target).toBeDefined();
    for (const rule of path.requires) {
      const [k, v] = rule.split(":");
      for (const value of v.split(","))
        expect(
          fuelGraph.options[k as keyof typeof fuelGraph.options]?.[
            Number(value)
          ],
          rule,
        ).toBeDefined();
    }
  }
  expect(keys("sense")).toEqual([
    "battery.positive",
    "distribution.am1",
    "alternator.sense",
    "alternator.regulator",
  ]);
  expect(ids("distribution.chg")).not.toContain("alternator.sense");
  expect(keys("lamp").slice(-3)).toEqual([
    "harness.lamp",
    "distribution.chg",
    "alternator.lamp",
  ]);
  expect(keys("fuel-cut").slice(-2)).toEqual(["pump.solenoid", "engine.block"]);
  expect(find("fuel-cut").sources).toEqual([
    { manual: "RM184E", printedPage: "WG-4", pdfPage: 1001 },
  ]);
  expect(find("fixed-control").steps[0].mark).toBe("IG1");
  expect(find("super-control").steps[1].mark).toBe("IG2");
  expect(keys("super-resistor").slice(2, 5)).toEqual([
    "preheat.sub",
    "preheat.resistor",
    "harness.glow",
  ]);
  expect(keys("super-feedback")).toEqual([
    "glow.rail",
    "preheat.feedback",
    "preheat.super",
  ]);
  expect(keys("super")).not.toContain("preheat.resistor");
  expect(keys("fixed")).not.toContain("preheat.main");
  expect(keys("manual")).not.toContain("startControl.neutral");
  expect(keys("auto")).toContain("startControl.neutral");
  expect(keys("changeover")).toContain("changeover.stlink");
  expect(ids("preheat.super")).toContain("distribution.ign");
  expect(ids("preheat.fixed")).not.toContain("distribution.engine");
});

it("ties every meter station to applicable hardware and a cited inspection", () => {
  for (const l of graph.motion.meter) {
    for (const key of [l.target, ...l.related])
      expect(graph.links[key], key).toBeDefined();
    const check = fuelGraph.checks[l.check as keyof typeof fuelGraph.checks];
    expect(check).toBeDefined();
    expect(
      l.sources.some((p) =>
        check.sources.some((s) => s.printedPage === p.printedPage),
      ),
    ).toBe(true);
    const signatures = new Set<string>();
    for (const fault of l.faults) {
      const signature = l.rows
        .map((r, i) => fault.changes[i] ?? r.expected)
        .join(",");
      expect(signature).not.toEqual(l.rows.map((r) => r.expected).join(","));
      expect(signatures.has(signature)).toBe(false);
      signatures.add(signature);
    }
  }
  const fixed = graph.motion.meter.find((l) => l.id === "delayTimer")!;
  expect(
    fixed.rows.filter((r) => r.state === "Start").map((r) => r.pair[0]),
  ).toEqual(["1"]);
  expect(
    graph.motion.meter.find((l) => l.id === "superTimer")!.rows.at(-1)?.pair[0],
  ).toBe("11");
});

it("keeps all twelve AT-5 states, with only pressurized branches in the oil trace", () => {
  const rows = graph.motion.hydraulic;
  // Columns of RM184E AT-5 in the published order.
  const columns = ["c0", "c1", "c2", "b0", "b2", "b3", "f0", "f2"];
  const states = Object.fromEntries(
    rows.map((row) => {
      const r = routes.find((r) => r.id === row.id)!;
      expect(r.domain).toBe("hydraulic");
      expect(r.requires).toEqual([
        "transmission:1",
        "autocode:0",
        "engine:0",
        "chassis:0,1",
      ]);
      expect(r.paths).toEqual(
        row.apply.map((k) => [
          "automatic.strainer",
          "automatic.pump",
          "automatic.valve",
          "automatic." + k,
        ]),
      );
      expect(r.sources.map((s) => s.pdfPage)).toEqual([105, 106, 107]);
      expect(row.apply.every((k) => /^[bc]/.test(k))).toBe(true);
      expect(row.mechanical.every((k) => /^f/.test(k))).toBe(true);
      return [
        row.selector + row.gear,
        columns
          .map((k) => +(row.apply.includes(k) || row.mechanical.includes(k)))
          .join(""),
      ];
    }),
  );
  expect(states).toEqual({
    PPark: "10000010",
    RReverse: "10100110",
    NNeutral: "10000010",
    D1: "11000011",
    D2: "11001010",
    D3: "11100010",
    DOD: "01110000",
    "31": "11000011",
    "32": "11001010",
    "33": "11100010",
    "22": "11001010",
    L1: "11000111",
  });
  expect(ids("automatic.manualValve")).toContain("automatic.valve");
});

it("keeps Japanese publication leads separate from the supported meter and timer paths", () => {
  expect(
    graph.motion.wiringEditions.map((e) => [e.publication, e.evidence]),
  ).toEqual([
    ["67336", "cover"],
    ["67379", "cover"],
  ]);
  const route = (id: string) => graph.motion.circuits.find((c) => c.id === id)!;
  for (const [id, target, page] of [
    ["tach-signal", "meters.tach", 609],
    ["coolant-gauge", "meters.sender", 613],
    ["oil-gauge", "oil.sender", 615],
    ["volt-gauge", "earth.dash", 615],
  ] as const) {
    const c = route(id);
    expect(c.requires).toContain("cluster:0");
    expect(c.steps.at(-1)?.target).toBe(target);
    expect(c.sources.map((s) => s.pdfPage)).toEqual([603, page]);
    expect(c.sources.every((s) => s.manual === "RM184E")).toBe(true);
  }
  expect(route("relay-return").requires).toContain("cranking:1");
  expect(route("relay-return").steps.map((s) => s.target)).toEqual([
    "startControl.coil",
    "changeover.socket",
    "changeover.timer",
  ]);
  expect(route("lamp").sources.at(-1)?.pdfPage).toBe(304);
});

it("distinguishes differential shafts and keeps locker hardware variant-specific", () => {
  for (const axle of ["front", "rear"]) {
    const paths = routes.filter(r => r.id.startsWith(axle + "-") &&
      r.assembly === (axle === "front" ? "frontAxle" : "rearDiff"));
    const turn = paths.find(r => r.id === axle + "-left")!;
    const locked = paths.find(r => r.id === axle + "-locked")!;
    expect(turn.paths).toHaveLength(2);
    expect(turn.paths[0]).toContain(turn.assembly + ".left");
    expect(turn.paths[1]).toContain(turn.assembly + ".right");
    expect(turn.paths.flat()).not.toContain(turn.assembly + ".sleeve");
    expect(locked.paths.flat()).toContain(locked.assembly + ".fork");
    expect(locked.requires).toContain(axle === "front" ? "carrier:1" : "rearcarrier:2");
  }
  for (const id of ["seal","slinger","deflector","flangeNut","depthWasher","leftGear","rightGear"]) {
    const key = "frontAxle." + id;
    expect(ids(key).length).toBeGreaterThan(0);
    expect(fuelGraph.modes.some(m => m.parts.includes(key) && m.direct.length)).toBe(true);
  }
});

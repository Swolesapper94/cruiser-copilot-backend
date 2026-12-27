import { coachGroups } from "./coach";
import { bodyGroups } from "./body";
import { electricalGroups } from "./electrical";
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

it("maps both valves to the correct cylinder, with distinct charge and exhaust routes", () => {
  for (let n = 1; n <= 6; n++) {
    for (const side of ["intake", "exhaust"]) {
      const key = "valvetrain." + side + n;
      const related = g.links[key].map((l) => l.target);
      expect(related.filter((x) => x.startsWith("pipes.line"))).toEqual([
        "pipes.line" + n,
      ]);
      expect(related).toContain(
        side === "intake" ? "valvetrain.inlet" : "turbo.manifold",
      );
      expect(g.links["pipes.line" + n].some((l) => l.target === key)).toBe(
        true,
      );
    }
  }
  for (const group of ["valvetrain", "turbo", "radiator"]) {
    for (const part of g.systems[group].parts) {
      const id = group + "." + part.id;
      expect(
        f.modes.some((m) => m.parts.includes(id) && m.direct.length),
        id,
      ).toBe(true);
    }
  }
  expect(f.checks.boostPressure.requires).toEqual(["transmission:0"]);
  expect(f.checks.gateTravel.requires).toEqual([]);
  expect(f.checks.lash.sources[0].pdfPage).toBe(30);
  expect(f.checks.thermostatBench.sources[0].pdfPage).toBe(237);
  expect(f.checks.turboPlay.sources[1].pdfPage).toBe(136);
});

it("covers the running gear and distinguishes hub and steering preload", () => {
  for (const id of [
    "bottom",
    "timing",
    "oil",
    "frontAxle",
    "knuckle",
    "hub",
    "manual",
    "automatic",
    "transfer",
    "rearDiff",
    "locks",
    "frontRide",
    "rearRide",
    "steerPump",
    "steerBox",
    "pedal",
    "vacuum",
    "bias",
    "frontBrake",
    "rearDisc",
    "rearDrum",
    "panels",
    "frontDoor",
    "rearDoor",
    "liftGate",
    "swingGate",
    "seals",
    "roofSlide",
    "trimPack",
    "dashPanel",
    "frontSeat",
    "rearSeats",
    "restraints",
    "mounts",
    "headlamp",
    "bodyLamps",
    "switchgear",
    "meters",
    "wash",
    "blower",
    "heater",
    "cooler",
    "compressor",
    "climate",
    "accessory",
    "doorPack",
    "earth",
    "battery",
    "starter",
    "startControl",
    "changeover",
    "alternator",
    "glow",
    "preheat",
    "distribution",
    "harness",
  ]) {
    for (const { id: part } of g.systems[id].parts) {
      const key = id + "." + part;
      expect(
        f.modes.some((m) => m.parts.includes(key) && m.direct.length),
        key,
      ).toBe(true);
      for (const edge of g.links[key])
        expect(
          g.links[edge.target].some((e) => e.target === key),
          key,
        ).toBe(true);
    }
  }
  expect(f.checks.oilPressure.sources[0]).toMatchObject({
    manual: "RM172E",
    pdfPage: 252,
  });
  expect(f.checks.hubDrag.sources[0]).toMatchObject({
    manual: "RM184E",
    pdfPage: 270,
  });
  expect(f.checks.pivotDrag.sources[0].pdfPage).toBe(280);
  for (let n = 1; n <= 6; n++) {
    const related = g.links["bottom.piston" + n].map((e) => e.target);
    expect(related.filter((p) => p.startsWith("pipes."))).toEqual([
      "pipes.line" + n,
    ]);
    expect(related).toContain("valvetrain.intake" + n);
    expect(related).toContain("valvetrain.exhaust" + n);
  }
  expect(f.checks.lockTravel.requires).toEqual(["carrier:1"]);
  expect(f.checks.freeDrive.requires).toEqual(["coupling:1"]);
});

it("keeps range drive, axle locks and converter coupling distinct", () => {
  const targets = (id: string) => g.links[id].map((edge) => edge.target);
  expect(targets("transfer.centre")).toContain("transfer.carrier");
  expect(targets("transfer.dog")).toContain("transfer.solid");
  expect(targets("transfer.dog")).not.toContain("transfer.carrier");
  expect(targets("automatic.lockup")).not.toContain("locks.ecu");
  expect(targets("locks.shaft")).toContain("rearDiff.fork");
  expect(targets("rearDiff.fork")).toContain("locks.rearSwitch");
  expect(targets("frontAxle.sleeve")).toContain("locks.frontSwitch");
  expect(f.checks.syncFit.requires).toEqual(["transmission:0", "manualcode:0"]);
  expect(f.checks.autoLag.requires).toEqual(["transmission:1", "autocode:0"]);
  expect(f.checks.centreMotor.sources[2].pdfPage).toBe(240);
  expect(f.checks.rearLsd.sources[2].pdfPage).toBe(381);
  for (const route of f.routes.slice(
    0,
    f.routes.findIndex((r) => r.name === "Crank to cam"),
  )) {
    for (const [i, part] of route.parts.slice(1).entries()) {
      expect(targets(route.parts[i]), route.name + " → " + part).toContain(
        part,
      );
    }
  }
});

it("follows suspension load, hydraulic assist and the two rear brake layouts", () => {
  const reaches = (part: string) => g.links[part].map((e) => e.target);
  expect(reaches("rearRide.seat")).toContain("bias.axle");
  expect(reaches("steerBox.solenoid")).toContain("steerBox.ecu");
  expect(reaches("rearDisc.shoes")).toContain("rearDisc.hat");
  expect(reaches("rearDisc.shoes")).not.toContain("rearDrum.cylinder");
  expect(reaches("rearDrum.pistons")).toEqual(
    expect.arrayContaining(["rearDrum.front", "rearDrum.rear"]),
  );
  for (const side of ["in", "out"])
    for (const n of [1, 2])
      expect(reaches("frontBrake." + side + n)).toContain(
        "frontBrake." + (side === "in" ? "inner" : "outer"),
      );
  expect(f.checks.casterTyres.requires).toEqual(["trim:0", "tyreclass:0"]);
  expect(f.checks.casterOther.requires).toEqual(["trim:0", "tyreclass:1"]);
  expect(f.checks.loadBalance.requires).toContain("trim:0");
  expect(f.checks.steerSupply.requires).toEqual(["engine:0", "assist:0,1"]);
  expect(f.checks.stdEffort.requires).toEqual(["assist:0"]);
  expect(f.checks.ppsEffort.requires).toEqual(["assist:1"]);
  expect(f.checks.parkShoes.requires).toContain("rearbrake:0");
  expect(f.checks.drumWear.requires).toContain("rearbrake:1");
  const parts = new Set(f.modes.flatMap((m) => m.parts));
  for (const node of Object.keys(g.links).filter((k) =>
    /^(frontRide|rearRide|steerPump|steerBox|vacuum|pedal|bias|frontBrake|rearDisc|rearDrum)\./.test(
      k,
    ),
  ))
    expect(parts.has(node), node).toBe(true);
});

it("keeps cranking, charging and preheat variants independent", () => {
  expect(f.checks.motor24.requires).toEqual(["cranking:1"]);
  expect(f.checks.charge12.requires).toEqual(["charging:0"]);
  expect(f.checks.fixedTime.requires).toEqual(["preheattype:1"]);
  expect(f.checks.superTime.requires).toEqual(["preheattype:0"]);
  expect(f.optionalParts["cranking:1"]).not.toContain("alternator");
  for (let n = 1; n <= 6; n++) {
    const neighbors = g.links["glow.plug" + n].map((e) => e.target);
    expect(neighbors.filter((p) => p.startsWith("pipes."))).toEqual([
      "pipes.line" + n,
    ]);
    expect(neighbors).toContain("bottom.piston" + n);
  }
});

it("traces the body circuits through reciprocal component links and verifies manual offsets", () => {
  const byName = new Map(f.routes.map((r) => [r.name, r.parts]));
  expect(byName.size).toBe(f.routes.length);
  for (const path of byName.values()) {
    if (
      !path.some(
        (k) =>
          Object.hasOwn(coachGroups, k.split(".")[0]) ||
          Object.hasOwn(bodyGroups, k.split(".")[0]) ||
          Object.hasOwn(electricalGroups, k.split(".")[0]),
      )
    )
      continue;
    for (const [i, k] of path.entries()) {
      if (i > 0)
        expect(
          g.links[path[i - 1]].map((e) => e.target),
          path[i - 1] + " → " + k,
        ).toContain(k);
    }
  }
  expect(byName.get("Brake lights")).toContain("pedal.switch");
  expect(byName.get("Panel illumination")).toContain("switchgear.tail");
  expect(f.checks.roomSense.sources[0]).toEqual({
    manual: "RM184E",
    printedPage: "AC-75",
    pdfPage: 946,
  });
  expect(f.checks.rearDelay.requires).toEqual(["taildoor:0"]);
  expect(f.checks.pickupSignal.requires).toEqual(["cluster:0", "engine:0"]);
});

it("keeps glazing, opposite closures and mounting stations distinct", () => {
  const targets = (k: string) => g.links[k].map((e) => e.target);
  expect(targets("rearDoor.fixed")).toContain("rearDoor.division");
  expect(targets("rearDoor.fixed")).not.toContain("seals.sash");
  expect(targets("liftGate.striker")).toContain("liftGate.lower");
  expect(targets("swingGate.links")).toEqual(
    expect.arrayContaining(["swingGate.top", "swingGate.bottom"]),
  );
  expect(f.optionalParts["gateType:0"]).not.toContain("swingGate");
  expect(f.checks.roofTravel.sources[0]).toEqual({
    manual: "RM184E",
    printedPage: "BO-70",
    pdfPage: 785,
  });
  expect(targets("mounts.twoRight")).toContain("mounts.twoUpper");
});

it("distinguishes the governor link and matched pump parts from injector return", () => {
  const spill = f.modes.find((m) => m.id === "spill-binding")!;
  expect(spill.parts).toEqual(["pump.plunger", "pump.governor"]);
  expect(spill.direct).toEqual(["pumpSlide", "pumpPinFit"]);
  expect(f.modes.find((m) => m.id === "plunger-drag")?.direct).toEqual([
    "pumpSlide",
  ]);
  for (const [k, source] of [
    ["pumpSlide", "slide"],
    ["pumpPinFit", "pinFit"],
  ] as const) {
    const ref = f.checks[k];
    expect(ref.name).toBe(pumpDiagnostics.checks[source].name);
    expect(ref.requires).toEqual(["engine:0"]);
    expect(ref.sources[0]).toEqual({
      manual: "RM172E",
      printedPage: "FU-47",
      pdfPage: 186,
    });
    expect(ref.name).not.toBe(f.checks.slide.name);
  }
});

it("keeps governor holder, cable and specialist stand checks distinct", () => {
  const checks = [
    ["holder-play", "pumpHolder", "pumpInspection", "FU-58"],
    ["external-link", "pumpLever", "pumpVehicle", "EM-8"],
    ["speed-control", "pumpCutback", "pumpBench", "FU-76"],
  ] as const;
  for (const [id, key, setting, page] of checks) {
    const fault = f.modes.find((m) => m.id === id)!;
    expect(fault.parts).toEqual(["pump.governor"]);
    expect(fault.direct).toEqual([key]);
    expect(f.checks[key]).toMatchObject({ setting, requires: ["engine:0"] });
    expect(f.checks[key].sources[0].printedPage).toBe(page);
  }
  expect(f.modes.find((m) => m.id === "holder-play")?.alternatives).toContain(
    "pumpProjection",
  );
  expect(f.modes.find((m) => m.id === "speed-control")?.alternatives).toContain(
    "pumpLever",
  );
  expect(f.checks.pumpCutback.observe).toContain(
    pumpDiagnostics.checks.baseline.observe,
  );
  expect(f.checks.pumpCutback.sources.map((s) => s.printedPage)).toContain(
    "FU-70",
  );
  expect(f.modes.find((m) => m.id === "speed-control")?.observations).toEqual([
    "consumption",
    "power",
    "return",
  ]);
  expect(f.checks.pumpCutback.caution).toContain("Never");
});

it("traces 1HD-T charge pressure separately from the governor drive and maps the compensator checks", () => {
  for (const [id, source] of [
    ["pump.boost", "turbo.intake"],
    ["pump.governor", "pump.boost"],
    ["pump.plunger", "pump.governor"],
  ]) {
    expect(g.links[id].map((e) => e.target)).toContain(source);
  }
  for (const [id, key, page] of [
    ["membrane-leak", "pumpSeal", "FU-78"],
    ["boost-binding", "pumpBoostCurve", "FU-85"],
    ["boost-preload", "pumpBoostSpring", "FU-65"],
  ] as const) {
    const fault = f.modes.find((m) => m.id === id)!;
    expect(fault.parts).toEqual(["pump.boost"]);
    expect(fault.direct).toEqual([key]);
    const check = f.checks[key];
    expect(check.requires).toEqual(["engine:0"]);
    expect(check.sources.map((s) => s.printedPage)).toContain(page);
    expect(check.setting).toBe(
      id === "boost-preload" ? "pumpInspection" : "pumpBench",
    );
  }
  expect(f.modes.find((m) => m.id === "boost-binding")?.alternatives).toEqual([
    "pumpSeal",
    "pumpBoostSpring",
  ]);
  expect(f.checks.pumpBoostCurve.caution).toContain("BACS");
});

it("separates 1HD-T housing pressure, piston stroke, pin and installed timing", () => {
  for (const [from, relation, target] of [
    ["shaft", "Drives", "feed"],
    ["feed", "Supplies", "timer"],
    ["timer", "Moves", "rollers"],
    ["rollers", "Supports", "cam"],
    ["cam", "Drives", "plunger"],
  ] as const)
    expect(g.links["pump." + from]).toContainEqual({
      relation,
      target: "pump." + target,
    });
  for (const [fault, part, check, page] of [
    ["regulator-drift", "feed", "pumpPressure", "FU-77"],
    ["blade-bind", "feed", "pumpBlades", "FU-49"],
    ["timer-drag", "timer", "pumpAdvance", "FU-78"],
    ["timer-preset", "timer", "pumpTimerBase", "FU-52"],
    ["pin-disengaged", "rollers", "pumpTimerPin", "FU-51"],
    ["uneven-rollers", "rollers", "pumpRollers", "FU-43"],
  ] as const) {
    const m = f.modes.find((m) => m.id === fault)!;
    expect(m.parts).toContain("pump." + part);
    expect(m.direct).toEqual([check]);
    expect(f.checks[check].requires).toEqual(["engine:0"]);
    expect(f.checks[check].sources.map((p) => p.printedPage)).toContain(page);
  }
  expect(f.modes.find((m) => m.id === "timer-drag")?.alternatives).toEqual(
    expect.arrayContaining(["pumpPressure", "pumpTimerPin", "pumpTimerBase"]),
  );
  expect(f.checks.pumpAdvance.setting).toBe("pumpBench");
  expect(f.checks.pumpAdvance.caution).toContain("non-European");
  expect(f.checks.pumpPressure.caution).toContain("regulator");
});

it("uses the optional 1HD-T ACSD checks for both timing and idle-up", () => {
  expect(f.optionalParts["acsd:0"]).toContain("pump.acsd");
  expect(f.checks.coldAdvance.requires).toEqual(["engine:0", "acsd:0"]);
  expect(f.checks.coldAdvance.setting).toBe("pumpBench");
  expect(f.checks.coldAdvance.sources.map((s) => s.printedPage)).toEqual(
    expect.arrayContaining(["FU-90", "FU-91"]),
  );
  expect(f.modes.find((m) => m.id === "cold-advance")).toMatchObject({
    parts: ["pump.acsd", "pump.timer", "pump.governor"],
    direct: ["coldAdvance"],
    alternatives: ["timing"],
  });
  for (const id of ["pump.timer", "pump.governor"]) {
    expect(g.links[id].some((edge) => edge.target === "pump.acsd")).toBe(true);
  }
});

// Normal outcomes are limited to RM172E inspection rows. The faults below
// describe virtual deviations, never voltages inferred by walking graph edges.
type Reading = "Continuity" | "Open" | "Battery voltage" | "No voltage";
type Row = { pair: [string, string]; state: string; expected: Reading };
type Fault = { name: string; why: string; changes: Record<number, Reading> };
type Lesson = {
  id: string;
  name: string;
  model: string;
  target: string;
  related: string[];
  check: string;
  requires: string[];
  pages: string[];
  mode: "Ω" | "DC V";
  setup: string;
  rows: Row[];
  faults: Fault[];
};
const pair = (
  a: string,
  b: string,
  expected: Reading,
  state = "Isolated",
): Row => ({ pair: [a, b], state, expected });
function winding(stator: boolean, high = false): Lesson {
  const a = stator ? "Lead A" : "Ring A",
    b = stator ? "Lead B" : "Ring B",
    body = stator ? "Frame" : "Rotor";
  const check = stator ? "statorTest" : high ? "rotor24" : "rotor12";
  return {
    id: check,
    check,
    name: stator
      ? "Alternator · stator"
      : "Alternator · " + (high ? "24" : "12") + " V rotor",
    model: stator ? "stator" : "rotor",
    target: stator ? "alternator.windings" : "alternator.rings",
    related: stator
      ? ["alternator.frame", "alternator.stator"]
      : ["alternator.field", "alternator.rotor"],
    requires: ["charging:" + (stator ? "0,1" : high ? "1" : "0")],
    pages: ["CH-12"],
    mode: "Ω",
    setup: stator
      ? "Stator disconnected. Check between coil leads, then from each lead to the drive frame."
      : "Cold, isolated rotor. Check between the slip rings, then from a ring to the rotor body.",
    rows: [
      pair(a, b, "Continuity"),
      pair(a, body, "Open"),
      pair(b, body, "Open"),
    ],
    faults: [
      {
        name: "Open winding",
        why: "The winding should connect the two test points. The meter found no path between them.",
        changes: { 0: "Open" },
      },
      {
        name: "Winding grounded",
        why: "The winding has a path to the metal body. It should be isolated from it.",
        changes: { 1: "Continuity", 2: "Continuity" },
      },
    ],
  };
}
function relay(
  id: string,
  name: string,
  target: string,
  check: string,
  requires: string[],
  pages: string[],
  related: string[] = [],
): Lesson {
  const starter = id.startsWith("starter"),
    command = starter ? "ST" : "g",
    out = starter ? "MG" : "G";
  return {
    id,
    name,
    target,
    check,
    requires,
    pages,
    related,
    model: starter ? "starter" : id === "main" ? "main" : "glow",
    mode: "Ω",
    setup:
      "Check the isolated coil (" +
      command +
      " ↔ E) with command off. Compare B ↔ " +
      out +
      " with the simulated command off and on.",
    rows: [
      pair(command, "E", "Continuity", "Coil off"),
      pair("B", out, "Open", "Coil off"),
      pair("B", out, "Continuity", "Coil on"),
    ],
    faults: [
      {
        name: "Open relay coil",
        why: "The coil is open and cannot pull in the contacts. The failed command test alone would not distinguish this from a contact fault.",
        changes: { 0: "Open", 2: "Open" },
      },
      {
        name: "Contacts fail to close",
        why: "The coil has continuity, but the isolated contacts stay open under command.",
        changes: { 2: "Open" },
      },
      {
        name: "Contacts stuck closed",
        why: "The output has continuity even with the command off. These contacts should be normally open.",
        changes: { 1: "Continuity" },
      },
    ],
  };
}
function timer(fixed: boolean): Lesson {
  const signals = fixed
    ? [
        ["3", "Key on", "Ignition"],
        ["8", "Key on", "Indicator"],
        ["1", "Start", "Start"],
      ]
    : [
        ["4", "Key on", "Ignition"],
        ["3", "Key on", "Indicator"],
        ["11", "Start", "Start"],
      ];
  return {
    id: fixed ? "delayTimer" : "superTimer",
    name: (fixed ? "Fixed delay" : "Super Glow") + " · timer feed",
    target: "preheat.connector",
    related: [fixed ? "preheat.fixed" : "preheat.super"],
    check: fixed ? "fixedTime" : "superTime",
    model: fixed ? "delayTimer" : "superTimer",
    requires: fixed ? ["preheattype:1", "market:1"] : ["preheattype:0"],
    pages: fixed ? ["ST-10", "ST-9"] : ["ST-5", "ST-2"],
    mode: "DC V",
    setup:
      "Timer disconnected. Use the harness face. Black on ground, red on a marked pin. Compare key off with key on or start.",
    rows: signals.flatMap(([pin, state]) => [
      pair(pin, "Ground", "No voltage", "Key off"),
      pair(pin, "Ground", "Battery voltage", state),
    ]),
    faults: signals.map(([pin, state, signal], i) => ({
      name: signal + " feed missing",
      why:
        "Pin " +
        pin +
        " lacks the expected supply at " +
        state.toLowerCase() +
        ". This locates the missing signal. Its cause still needs tracing upstream.",
      changes: { [2 * i + 1]: "No voltage" },
    })),
  };
}
export const meterLessons: Lesson[] = [
  winding(false),
  winding(false, true),
  winding(true),
  relay(
    "starter12",
    "Starter relay · conventional",
    "startControl.plug12",
    "relay12",
    ["cranking:0"],
    ["ST-26", "ST-13"],
    ["startControl.coil", "startControl.contact", "starter.s"],
  ),
  relay(
    "starter24",
    "Starter relay · changeover",
    "startControl.plug24",
    "relay24",
    ["cranking:1"],
    ["ST-26", "ST-14"],
    ["startControl.coil", "startControl.contact", "changeover.timer"],
  ),
  relay(
    "main",
    "Super Glow · No. 1 relay",
    "preheat.main",
    "superRelay",
    ["preheattype:0"],
    ["ST-5", "ST-6"],
  ),
  relay(
    "sub",
    "Super Glow · No. 2 relay",
    "preheat.sub",
    "superRelay",
    ["preheattype:0"],
    ["ST-6", "ST-2"],
  ),
  relay(
    "single",
    "Fixed delay · glow relay",
    "preheat.single",
    "fixedRelay",
    ["preheattype:1", "market:1"],
    ["ST-10", "ST-6"],
  ),
  {
    id: "resistor",
    name: "Super Glow · resistor",
    model: "resistor",
    target: "preheat.resistor",
    related: [],
    check: "glowResistor",
    requires: ["preheattype:0"],
    pages: ["ST-7", "ST-2"],
    mode: "Ω",
    setup:
      "Isolated resistor. Check continuity across the two terminals. Toyota gives no resistance value in this check.",
    rows: [pair("A", "B", "Continuity")],
    faults: [],
  },
  timer(false),
  timer(true),
];

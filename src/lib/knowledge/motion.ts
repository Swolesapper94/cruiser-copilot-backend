import { meterLessons } from "./meter";
import { circuits } from "./circuits";
import { terminalReview } from "./terminalReview";
// Ordered functional paths are separate from browsing links. In particular,
// supports, neighbours and return lines are never inferred as supply paths.
type Link = { relation: string; target: string };
type Source = { manual: string; printedPage: string; pdfPage: number };
type Route = {
  id: string;
  assembly: string;
  name: string;
  domain: "induction" | "electrical" | "torque" | "mechanical" | "diesel" | "hydraulic";
  detail: string;
  requires: string[];
  sources: Source[];
  paths: string[][];
};
const order = [1, 4, 2, 6, 3, 5];
const cylinders = [1, 2, 3, 4, 5, 6];
const pipeKey = (n: number) => "pipes.line" + n;
const stops = [
  {
    key: "tank",
    name: "Tank",
    target: "tank.pickup",
    related: ["tank.shell", "tank.screen"],
    parts: ["tank.screen", "tank.pickup"],
    text: "The pickup draws diesel through the strainer in the main tank.",
  },
  {
    key: "main",
    name: "Supply line",
    target: "lines.main",
    related: ["lines.inlet"],
    parts: ["lines.main", "lines.inlet"],
    text: "Suction from the pump draws fuel forward through the chassis pipe and flexible inlet hose.",
  },
  {
    key: "filter",
    name: "Filter",
    target: "filter.media",
    related: ["filter.head", "filter.can", "filter.primer"],
    parts: ["filter.head", "filter.media", "filter.primer"],
    text: "Fuel crosses the filter element before it reaches the pump. The hand primer helps fill this circuit after servicing.",
  },
  {
    key: "clean",
    name: "Clean feed",
    target: "lines.clean",
    related: ["lines.union"],
    parts: ["lines.clean", "lines.union", "pump.feed"],
    text: "The clean hose carries filtered fuel to the pump inlet union and internal feed pump.",
  },
  {
    key: "pump",
    name: "Injection pump",
    target: "pump.plunger",
    related: ["pump.body", "pump.delivery", "pump.shaft", "pump.cam"],
    parts: [
      "pump.feed",
      "pump.solenoid",
      "pump.plunger",
      "pump.head",
      "pump.delivery",
    ],
    text: "The plunger pressurizes a metered charge. The distributor routes each pulse to a single delivery valve.",
  },
];
function branch(n: number) {
  return {
    cylinder: n,
    piston: "bottom.piston" + n,
    glow: "glow.plug" + n,
    intake: "valvetrain.intake" + n,
    exhaust: "valvetrain.exhaust" + n,
    key: pipeKey(n),
    name: "Injector " + n,
    target: pipeKey(n),
    related: ["injectors.holder"],
    parts: [
      pipeKey(n),
      "pipes.unions",
      "injectors.holder",
      "injectors.needle",
      "injectors.nozzle",
      "bottom.piston" + n,
      "glow.plug" + n,
    ],
    text: "The individual steel pipe carries a pressure pulse to the holder. The nozzle needle lifts when opening pressure is reached. The injector drawing is shared across all six cylinders.",
  };
}

export function buildMotion(
  links: Record<string, Link[]>,
  page: (code: string) => Source,
) {
  const routes: Route[] = [];
  function path(
    id: string,
    assembly: string,
    name: string,
    domain: Route["domain"],
    detail: string,
    refs: string[],
    lanes: string[],
    requires: string[] = [],
  ) {
    const paths = lanes.map((l) =>
      l.split(" ").map((part) => assembly + "." + part),
    );
    routes.push({
      id,
      assembly,
      name,
      domain,
      detail,
      requires,
      paths,
      sources: refs.map(page),
    });
  }
  path(
    "charge",
    "alternator",
    "Generate and rectify",
    "induction",
    "The belt turns the magnetised rotor. The stator windings generate AC and the rectifier supplies DC at B+.",
    ["CH-2", "CH-3", "CH-8"],
    ["belts pulley rotor windings rectifier output"],
    ["brushstyle:0,1", "charging:0,1"],
  );
  path(
    "excite-a",
    "alternator",
    "Field control · Type A",
    "electrical",
    "The regulator controls field current through the brush cartridge and slip rings. The field magnetises the rotor.",
    ["CH-3", "CH-8"],
    ["regulator holder brushA rings field rotor"],
    ["brushstyle:0", "charging:0,1"],
  );
  path(
    "excite-b",
    "alternator",
    "Field control · Type B",
    "electrical",
    "Individual brushes contact the slip rings to feed the rotating field. The regulator controls excitation.",
    ["CH-3", "CH-8"],
    ["regulator holder brushB rings field rotor"],
    ["brushstyle:1", "charging:0,1"],
  );
  path(
    "engage",
    "starter",
    "Start signal",
    "electrical",
    "The S terminal energises the magnetic switch. Plunger movement closes the main contacts. The control circuit and motor feed are separate.",
    ["ST-13", "ST-14"],
    ["s switch plunger contacts"],
    ["cranking:0,1"],
  );
  path(
    "current",
    "starter",
    "Motor current",
    "electrical",
    "With the contacts closed, the B terminal supplies the field and the brushes feed the armature windings through the commutator.",
    ["ST-13", "ST-14"],
    ["b contacts field carbon commutator windings"],
    ["cranking:0,1"],
  );
  path(
    "crank",
    "starter",
    "Reduction drive",
    "torque",
    "The armature drives the idler, overrunning clutch and pinion. The clutch allows the engine to overrun the starter.",
    ["ST-14", "ST-15"],
    ["armature idler clutch pinion"],
    ["cranking:0,1"],
  );
  path(
    "cam",
    "pump",
    "Distributor drive",
    "torque",
    "The shaft drives the face cam over the rollers. Its lift strokes the rotating distributor plunger.",
    ["FU-3", "FU-31"],
    ["shaft cam plunger"],
    ["engine:0"],
  );
  path(
    "meter",
    "pump",
    "Charge and distribute",
    "diesel",
    "The feed pump pressurises the housing. With fuel admitted, the plunger distributes each charge through the head and a delivery valve.",
    ["FU-2", "FU-3"],
    ["feed body plunger head delivery"],
    ["engine:0"],
  );
  path(
    "cycle",
    "bottom",
    "1HD-T · 720° crank cycle",
    "torque",
    "Each firing event is 120° apart. Pistons 1 and 6, 2 and 5, and 3 and 4 travel in pairs. Their power strokes are one crank revolution apart.",
    ["EM-84", "EM-109"],
    order.map((n) => "piston" + n + " pin rod bearing crank"),
    ["engine:0"],
  );
  path(
    "valves",
    "valvetrain",
    "Camshaft & valves",
    "torque",
    "The cam turns once per two crank revolutions. Each lobe pushes a shim and bucket down. The spring closes the valve as the lobe rolls away.",
    ["EM-19", "EM-54", "EM-74"],
    cylinders.flatMap((n) =>
      ["intake", "exhaust"].map(
        (v) => "cam shims lifters " + v + n + " springs retainers",
      ),
    ),
    ["engine:0"],
  );
  path(
    "needle",
    "injectors",
    "Two-stage injector",
    "diesel",
    "Fuel pressure lifts the needle against the first spring. The second stage allows more lift before the needle reseats. Travel and spray are enlarged.",
    ["FU-18", "FU-19", "FU-22", "FU-23"],
    ["holder nozzle needle pin spring shim capsule"],
    ["engine:0"],
  );
  path(
    "boost",
    "turbo",
    "Turbine & compressor",
    "induction",
    "Exhaust drives the turbine and compressor on one shaft. Compressor pressure moves the actuator, diverting some exhaust past the turbine.",
    ["TC-2", "TC-3", "TC-9"],
    [
      "manifold turbine rotor compressor intake",
      "compressor signal actuator gate",
      "turbine gate elbow",
    ],
    ["engine:0"],
  );
  path(
    "synchronize",
    "timing",
    "Timing gears & belt",
    "torque",
    "The crank gear drives the pump gear through the idler. The two belt pulleys carry that half-speed rotation to the overhead cam.",
    ["EM-32", "EM-40", "EM-42"],
    ["crankGear idler pumpGear lower belt upper"],
    ["engine:0"],
  );
  const manual = (id: string, name: string, lane: string, detail: string) =>
    path(
      id,
      "manual",
      name,
      "torque",
      detail,
      ["MT-3", "MT-12", "MT-13"],
      [lane],
      ["transmission:0", "manualcode:0"],
    );
  manual(
    "first",
    "First gear",
    "input counter first sleeve1 hub1 output",
    "The countershaft drives first gear. The engaged sleeve locks it to the hub on the mainshaft.",
  );
  manual(
    "second",
    "Second gear",
    "input counter second sleeve1 hub1 output",
    "The first and second sleeve selects second gear and couples it to the output through the same hub.",
  );
  manual(
    "third",
    "Third gear",
    "input counter third hub2 output",
    "The third and fourth hub couples the driven third gear to the mainshaft.",
  );
  manual(
    "direct",
    "Fourth · direct drive",
    "input hub2 output",
    "The selected hub couples input to output directly. The countershaft can still turn without transmitting the output torque.",
  );
  manual(
    "fifth",
    "Fifth gear",
    "input counter fifth hub3 output",
    "The fifth gear sleeve couples the driven gear to the output on the five-speed reference.",
  );
  path(
    "reverse-manual",
    "manual",
    "Reverse gear",
    "torque",
    "No. 4 couples the countershaft to reverse. The intermediate plate holds the idler shaft still while the idler turns between the two gears, reversing output direction. Speeds and tooth counts are illustrative.",
    ["MT-3", "MT-13", "MT-48", "MT-52"],
    ["input counter hub4 reverse idler output"],
    ["transmission:0", "manualcode:0"],
  );
  const auto = (id: string, name: string, lane: string, detail: string) =>
    path(
      id,
      "automatic",
      name,
      "torque",
      detail,
      ["AT-3", "AT-4"],
      [lane],
      ["transmission:1", "autocode:0"],
    );
  auto(
    "fluid",
    "Converter · unlocked",
    "converter turbine input",
    "Oil transfers torque from impeller to turbine. The turbine drives the input shaft with slip.",
  );
  auto(
    "locked",
    "Converter · lockup applied",
    "converter lockup input",
    "An applied lockup clutch couples the converter shell to the input. This view ends before the planetary gear train.",
  );
  auto(
    "oil",
    "Front pump drive",
    "converter pump",
    "The engine turns the converter shell and pump drive, supplying hydraulic pressure even with the turbine stationary.",
  );
  // RM184E AT-5, printed operating circles. F0 and F2 react mechanically.
  // The selector is held in D during upshifts. Do not derive a port map or
  // an in-between shift, lock-up command or pressure from a steady state.
  const hydraulic = [
    ["D", "1", "c0 c1", "f0 f2"],
    ["D", "2", "c0 c1 b2", "f0"],
    ["D", "3", "c0 c1 c2", "f0"],
    ["D", "OD", "c1 c2 b0", ""],
    ["P", "Park", "c0", "f0"],
    ["R", "Reverse", "c0 c2 b3", "f0"],
    ["N", "Neutral", "c0", "f0"],
    ["3", "1", "c0 c1", "f0 f2"],
    ["3", "2", "c0 c1 b2", "f0"],
    ["3", "3", "c0 c1 c2", "f0"],
    ["2", "2", "c0 c1 b2", "f0"],
    ["L", "1", "c0 c1 b3", "f0 f2"],
  ].map(([selector, gear, packs, clutches]) => {
    const id = "apply-" + selector + "-" + gear;
    const apply = packs.split(" ");
    const mechanical = clutches.split(" ").filter(Boolean);
    for (const key of mechanical) {
      if (!links["automatic." + key]?.length)
        throw Error("Missing one-way clutch " + key);
    }
    path(
      id,
      "automatic",
      "Valve body · " + selector + " / " + gear,
      "hydraulic",
      "Early A442F reference. The trace shows supply and applied elements in a steady state. It cannot predict pressure, shift timing or the path inside the casting.",
      ["AT-5", "AT-6", "AT-7"],
      apply.map((pack) => "strainer pump valve " + pack),
      ["transmission:1", "autocode:0", "engine:0", "chassis:0,1"],
    );
    return { id, selector, gear, apply, mechanical };
  });
  const high = "input inputGear idler high range hub";
  const split = (prefix: string) =>
    ["front", "rear"].map(
      (end) => prefix + " carrier spider " + end + "Side " + end,
    );
  const full = (id: string, name: string, prefix: string, detail: string) =>
    path(
      id,
      "transfer",
      name,
      "torque",
      detail,
      ["TF-4", "TF-12", "TF-16"],
      split(prefix),
      ["transfercase:0"],
    );
  full(
    "high-full",
    "HF2A · high range",
    high,
    "With the centre differential open, the high path drives the carrier. Its gears feed both outputs and allow different speeds.",
  );
  full(
    "low-full",
    "HF2A · reduction",
    "input inputGear idler lowSleeve idlerLow",
    "The low sleeve couples the reduction gear on the idler to drive the carrier. Both outputs are shown. Centre lock actuation depends on equipment.",
  );
  const part = (
    id: string,
    name: string,
    prefix: string,
    both: boolean,
    detail: string,
  ) =>
    path(
      id,
      "transfer",
      name,
      "torque",
      detail,
      ["TF-49", "TF-63"],
      [
        prefix + " solid rear",
        ...(both ? [prefix + " solid dog driveHub front"] : []),
      ],
      ["transfercase:1"],
    );
  part(
    "two",
    "HF1A · 2H",
    high,
    false,
    "The high path drives the rear output. The front engagement dog is disengaged.",
  );
  part(
    "four",
    "HF1A · 4H",
    high,
    true,
    "The dog couples the front drive hub to the solid output. Front and rear outputs are mechanically linked.",
  );
  part(
    "low-part",
    "HF1A · 4L",
    "input inputGear idler low range hub",
    true,
    "The low gear and engaged dog drive both outputs through a solid shaft. This transfer has no centre differential.",
  );

  path(
    "front-left",
    "frontAxle",
    "Turning left · open",
    "torque",
    "The left shaft is on the inside. The spider gears let it slow down while the outside shaft speeds up by the same amount.",
    ["SA-41", "SA-62"],
    ["flange pinion ring case spiders leftGear left", "flange pinion ring case spiders rightGear right"],
    ["carrier:0"],
  );
  path(
    "front-right",
    "frontAxle",
    "Turning right · open",
    "torque",
    "The right shaft is on the inside. The spider gears let it slow down while the outside shaft speeds up by the same amount.",
    ["SA-41", "SA-62"],
    ["flange pinion ring case spiders leftGear left", "flange pinion ring case spiders rightGear right"],
    ["carrier:0"],
  );
  path(
    "front-straight",
    "frontAxle",
    "Straight ahead",
    "torque",
    "Both shafts follow the case. The internal pinions orbit without spinning on the cross shaft.",
    ["SA-41", "SA-62"],
    ["flange pinion ring case spiders leftGear left", "flange pinion ring case spiders rightGear right"],
    ["carrier:0"],
  );
  path(
    "front-locked",
    "frontAxle",
    "Locked · equal output speeds",
    "torque",
    "The engaged sleeve couples the case to one output. The two shafts turn together and the pinions stop rolling on their own axes.",
    ["SA-41", "SA-64"],
    ["flange pinion ring case spiders leftGear left", "flange pinion ring case spiders rightGear right", "actuator fork sleeve dog case"],
    ["carrier:1"],
  );
  path(
    "rear-left",
    "rearDiff",
    "Turning left · open",
    "torque",
    "The left shaft is on the inside. The spider gears let it slow down while the outside shaft speeds up by the same amount.",
    ["SA-101", "SA-118"],
    ["flange pinion ring case shaft spiders left axle", "flange pinion ring case shaft spiders right axle"],
    ["rearcarrier:0"],
  );
  path(
    "rear-right",
    "rearDiff",
    "Turning right · open",
    "torque",
    "The right shaft is on the inside. The spider gears let it slow down while the outside shaft speeds up by the same amount.",
    ["SA-101", "SA-118"],
    ["flange pinion ring case shaft spiders left axle", "flange pinion ring case shaft spiders right axle"],
    ["rearcarrier:0"],
  );
  path(
    "rear-straight",
    "rearDiff",
    "Straight ahead",
    "torque",
    "Both shafts follow the case. The internal pinions orbit without spinning on the cross shaft.",
    ["SA-101", "SA-118"],
    ["flange pinion ring case shaft spiders left axle", "flange pinion ring case shaft spiders right axle"],
    ["rearcarrier:0"],
  );
  path(
    "rear-locked",
    "rearDiff",
    "Locked · equal output speeds",
    "torque",
    "The engaged sleeve couples the case to one output. The two shafts turn together and the pinions stop rolling on their own axes.",
    ["SA-101", "SA-126"],
    ["flange pinion ring case cross spiders left axle", "flange pinion ring case cross spiders right axle", "fork sleeve case"],
    ["rearcarrier:2"],
  );
  path(
    "steer-drive",
    "knuckle",
    "Steer under drive",
    "mechanical",
    "The inner race rotates about the shaft axis. The cage bisects the steering angle as the outer bell turns with the spindle axis. Ball tracks are simplified.",
    ["SA-23", "SA-26"],
    ["race balls bell", "race cage balls"],
  );
  path(
    "hub-flange",
    "hub",
    "Fixed drive flange",
    "mechanical",
    "The coupling drives the barrel, studs and disc. The bearing cups turn with the hub while the adjustment hardware stays on the spindle.",
    ["SA-15", "SA-20"],
    ["flange barrel disc", "flange barrel studs", "inCup barrel outCup"],
    ["coupling:0"],
  );
  path(
    "hub-clutch",
    "hub",
    "Manual hub · engaged",
    "mechanical",
    "The coupling drives the barrel, studs and disc. The bearing cups turn with the hub while the adjustment hardware stays on the spindle.",
    ["SA-6", "SA-15"],
    ["clutch barrel disc", "clutch barrel studs", "inCup barrel outCup"],
    ["coupling:1"],
  );
  path(
    "frontRide-travel",
    "frontRide",
    "Compression & rebound",
    "mechanical",
    "The lower seat moves toward the tower as the damper telescopes. Follow one corner through a short illustrative stroke. Link geometry is shown at rest.",
    ["SA-67", "SA-68"],
    ["seat coil tower", "foot shock rod top"],
  );
  path(
    "rearRide-travel",
    "rearRide",
    "Compression & rebound",
    "mechanical",
    "The lower seat moves toward the tower as the damper telescopes. Follow one corner through a short illustrative stroke. Link geometry is shown at rest.",
    ["SA-145", "SA-146"],
    ["seat coil pad tower", "foot shock rod top"],
  );
  path(
    "damper-stroke",
    "damper",
    "Damper stroke",
    "mechanical",
    "The shaft carries the piston and shim stack through the working cylinder. This visualizes travel only.",
    ["SA-67", "SA-145"],
    ["shaft piston valves nut", "shaft piston barrel"],
  );
  path(
    "frontProp-drive",
    "frontProp",
    "Propeller shaft drive",
    "torque",
    "Trace torque from the transfer end to the axle with both joints in line. Shaft length stays fixed in this view.",
    ["PR-2", "PR-4"],
    ["fixedFlange fixedSpider tube spline sleeve slipSpider slipFlange"],
  );
  path(
    "rearProp-drive",
    "rearProp",
    "Propeller shaft drive",
    "torque",
    "Trace torque from the transfer end to the axle with both joints in line. Shaft length stays fixed in this view.",
    ["PR-2", "PR-4"],
    ["slipFlange slipSpider sleeve spline tube fixedSpider fixedFlange"],
  );
  path(
    "full-drive",
    "rearFull",
    "Wheel-end drive",
    "torque",
    "Compare the turning shaft and wheel fasteners with the stationary housing. Both sides travel straight.",
    ["SA-84", "SA-88"],
    ["leftShaft leftHub leftStuds", "rightShaft rightHub rightStuds"],
    ["rearend:0"],
  );
  path(
    "semi-drive",
    "rearSemi",
    "Wheel-end drive",
    "torque",
    "Compare the turning shaft and wheel fasteners with the stationary housing. Both sides travel straight.",
    ["SA-78", "SA-80"],
    ["leftShaft leftStuds", "rightShaft rightStuds"],
    ["rearend:1", "rearbrake:1"],
  );
  path(
    "steering-assist",
    "steerBox",
    "Steering input",
    "mechanical",
    "Worm rotation displaces the ball nut and piston. The sector and pitman arm pivot together. Linkage beyond the arm is shown at rest.",
    ["SR-54", "SR-56"],
    ["rotary worm balls piston sector pitman"],
    ["assist:0,1"],
  );
  path(
    "vane-feed",
    "steerPump",
    "Power steering pump",
    "mechanical",
    "The rotor carries the vanes. Each vane follows the double-lobed cam as the pockets expand and contract.",
    ["SR-33", "SR-35"],
    ["drive key shaft rotor vanes cam"],
    ["assist:0,1", "engine:0"],
  );
  path(
    "vacuum-drive",
    "vacuum",
    "Vacuum pump",
    "mechanical",
    "Blades slide in the eccentric rotor as it turns inside the pump. The changing chamber volumes illustrate suction.",
    ["BR-28", "BR-30"],
    ["gear key shaft rotor blades"],
    ["engine:0"],
  );
  path(
    "front-clamp",
    "frontBrake",
    "Caliper apply & release",
    "mechanical",
    "Opposing pistons press both pads toward the disc. Travel is exaggerated for inspection.",
    ["BR-34", "BR-38"],
    ["in1 inner disc", "out1 outer disc", "in2 inner disc", "out2 outer disc"],
  );
  path(
    "rear-clamp",
    "rearDisc",
    "Sliding caliper",
    "mechanical",
    "The piston applies the inner pad. The floating body moves in the other direction and draws the outer pad inward. Travel is exaggerated.",
    ["BR-50", "BR-53"],
    ["piston inner disc", "body outer disc"],
    ["rearbrake:0"],
  );
  path(
    "shoes",
    "rearDrum",
    "Drum apply & release",
    "mechanical",
    "The wheel cylinder moves the two shoe ends apart. The illustration exaggerates the running clearance.",
    ["BR-41", "BR-43"],
    ["cylinder pistons front drum", "cylinder pistons rear drum"],
    ["rearbrake:1"],
  );
  const branches = cylinders.map(branch);
  const supply = [
    "tank.screen",
    "tank.pickup",
    "lines.main",
    "lines.inlet",
    "filter.head",
    "filter.media",
    "filter.head",
    "lines.clean",
    "lines.union",
    ...routes.find((r) => r.id === "meter")!.paths[0],
  ];
  const delivery = branches.map((b) => [
    "pump.delivery",
    b.target,
    "injectors.holder",
    "injectors.nozzle",
  ]);
  // The running assembly joins the existing parts across systems. A
  // cylinder number selects an instance of the shared injector drawing.
  const running = {
    engine: "1HD-T",
    degrees: 720,
    eventDegrees: 120,
    camTurns: 1,
    pumpTurns: 1,
    modes: ["cycle", "valves", "needle", "cam", "boost", "synchronize"],
    // One deliberately extreme example per diagnostic hypothesis. These are
    // teaching inputs only. A symptom does not establish any of these faults.
    simulations: [
      {
        mode: "drag",
        label: "Injector stuck closed",
        target: "injectors.needle",
        perCylinder: true,
      },
      {
        mode: "boost-control",
        label: "Wastegate stuck open",
        target: "turbo.gate",
        perCylinder: false,
      },
      {
        mode: "rotor-contact",
        label: "Seized turbo shaft",
        target: "turbo.rotor",
        perCylinder: false,
      },
      {
        mode: "timer-drag",
        label: "Timer stuck at base",
        target: "pump.timer",
        perCylinder: false,
      },
      {
        mode: "regulator-drift",
        label: "Low pump housing pressure",
        target: "pump.feed",
        perCylinder: false,
      },
      {
        mode: "speed-control",
        label: "Early governor cutback",
        target: "pump.governor",
        perCylinder: false,
      },
      {
        mode: "membrane-leak",
        label: "Boost compensator loses pressure",
        target: "pump.boost",
        perCylinder: false,
      },
      {
        mode: "spill-binding",
        label: "Spill ring stuck at short delivery",
        target: "pump.plunger",
        perCylinder: false,
      },
      {
        mode: "cold-advance",
        label: "Cold lever stays engaged",
        target: "pump.acsd",
        perCylinder: false,
      },
      {
        mode: "cylinder",
        label: "Compression loss with no burn",
        target: "engine.pistons",
        perCylinder: true,
      },
    ],
    combustion: branches.map((b) => [
      b.target,
      b.piston,
      b.exhaust,
      "turbo.manifold",
    ]),
    timing: [
      "bottom.crank",
      "timing.crankGear",
      "timing.idler",
      "timing.pumpGear",
      "timing.lower",
      "timing.belt",
      "timing.upper",
      "valvetrain.cam",
    ],
    pump: ["timing.pumpGear", "pump.shaft", "pump.cam", "pump.plunger"],
    // Pressure feedback and metering are distinct from the wastegate line.
    // The cold branches apply only to a pump with the optional device.
    feedback: {
      advance: [
        "pump.shaft",
        "pump.feed",
        "pump.timer",
        "pump.rollers",
        "pump.cam",
      ],
      fuel: [
        "turbo.compressor",
        "turbo.intake",
        "pump.boost",
        "pump.governor",
        "pump.plunger",
        "pump.head",
        "pump.delivery",
      ],
      cold: ["pump.timer", "pump.acsd", "pump.governor"],
    },
    exhaust: branches.map((b) => [
      b.exhaust,
      "turbo.manifold",
      "turbo.turbine",
      "turbo.rotor",
    ]),
    induction: branches.map((b) => [
      "turbo.rotor",
      "turbo.compressor",
      "turbo.intake",
      "valvetrain.inlet",
      b.intake,
    ]),
    injection: delivery.map((lane) => [
      ...lane,
      "injectors.needle",
      "injectors.pin",
      "injectors.spring",
    ]),
  };
  // A missing component, broken connection or missing reverse link cannot
  // silently create an animation. The paths supply direction and scope.
  for (const lane of [
    supply,
    ...delivery,
    running.timing,
    running.pump,
    ...Object.values(running.feedback),
    ...running.exhaust,
    ...running.induction,
    ...running.injection,
    ...running.combustion,
    ...circuits.map((c) => c.steps.map((t) => t.target)),
    ...routes.flatMap((r) => r.paths),
  ]) {
    for (const [i, key] of lane.entries()) {
      const prev = lane[i - 1];
      if (
        !links[key] ||
        (i &&
          (!links[prev].some((e) => e.target === key) ||
            !links[key].some((e) => e.target === prev)))
      )
        throw Error("Broken motion link " + prev + " → " + key);
    }
  }
  return {
    version: 1,
    routes,
    hydraulic,
    // Cover identification only. No inferences about the target vehicle
    // or completeness of the amendments from the two cover photographs.
    wiringEditions: [
      {
        publication: "67336",
        yearMonth: "1989-10",
        model: "S-HDJ81V",
        kind: "Base",
        evidence: "cover",
      },
      {
        publication: "67379",
        yearMonth: "1991-08",
        model: "S-HDJ81V",
        kind: "Supplement",
        evidence: "cover",
      },
    ],
    meter: meterLessons.map(({ pages, ...item }) => ({
      ...item,
      sources: pages.map(page),
    })),
    circuits: circuits.map(({ pages, ...c }) => ({
      ...c,
      sources: pages.map(page),
    })),
    running,
    fuel: {
      engine: "1HD-T",
      order,
      stops,
      branches,
      supply,
      delivery,
      sources: ["EM-3", "A-3", "A-11"].map(page),
    },
    terminalReview: terminalReview(page, circuits),
  };
}

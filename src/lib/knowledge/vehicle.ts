import { workshop, linkWorkshop, buildSites } from "./interfaces";
import { pumpDetails, pumpInterfaces } from "./pumpDetails";
import { buildMotion } from "./motion";
import { serviceOperations } from "./servicePlan";
import { coachGroups, linkCoach } from "./coach";
import { bodyGroups, linkBody } from "./body";
import { electricalGroups, linkElectrical } from "./electrical";
import { runningGroups, linkRunning } from "./running";
import { drivelineGroups, linkDriveline } from "./driveline";
import { mechanicalGroups, linkMechanicalParts } from "./mechanical";
// Component identities are stable across the viewer and community case index.
// Page locators establish functional context. Relationships are curated navigation
// aids. They are neither factory geometry nor a diagnosis or disassembly order.
import { injectionPump } from "./pump";
import { recordModel } from "./records";

type Component = [label: string, role: string];
type Assembly = {
  name: string;
  scope: string;
  refs: string[];
  parts: Record<string, Component>;
};
const pumpNames = {
  body: "Pump body",
  shaft: "Drive shaft",
  feed: "Feed pump",
  rollers: "Roller ring",
  cam: "Face camplate",
  plunger: "Plunger & spill ring",
  head: "Distributive head",
  delivery: "Delivery valves",
  timer: "Hydraulic timer",
  governor: "Governor",
  boost: "Boost compensator",
  solenoid: "Fuel cut solenoid",
  acsd: "Cold start device (ACSD)",
};
// Each bore has its own intake and exhaust valve. Shared hardware is
// grouped by function, preserving the cylinder identity of measured valves.
const valves: Record<string, Component> = {};
for (let n = 1; n <= 6; n++) {
  valves["intake" + n] = [
    "No. " + n + " intake valve",
    "Admits charge air to cylinder " +
      n +
      ". Follow the lifter to its adjusting shim.",
  ];
  valves["exhaust" + n] = [
    "No. " + n + " exhaust valve",
    "Releases exhaust from cylinder " +
      n +
      ". Check the face and seat as a pair.",
  ];
}
export const systems = {
  ...workshop,
  engine: {
    name: "Diesel engine",
    scope:
      "Inline six. The view groups the long block, valve gear and crank train.",
    refs: ["EM-54", "EM-84"],
    parts: {
      cover: [
        "Rocker cover",
        "Closes the top of the cylinder head and contains oil splash.",
      ],
      head: [
        "Cylinder head",
        "Carries the valves and locates the nozzles above the cylinders.",
      ],
      block: [
        "Cylinder block",
        "Locates the six bores and supports the crankshaft.",
      ],
      pistons: [
        "Pistons & rods",
        "Transmit combustion loads to the crankshaft. All six are shown at one illustrative position.",
      ],
      crank: [
        "Crankshaft",
        "Converts rod motion to rotation. Throw phasing is schematic.",
      ],
      pulley: [
        "Crank pulley",
        "Drives the accessory belts at the front of the engine.",
      ],
      sump: ["Oil pan", "Collects returning oil below the crankcase."],
    },
  },
  ...mechanicalGroups,
  ...runningGroups,
  ...drivelineGroups,
  valvetrain: {
    name: "Cylinder head & valvetrain",
    scope:
      "1HD-T · One camshaft operates six pairs of valves through shimmed bucket lifters. No. 1 is at the front oil seal. The view groups repeated hardware and shows closed valves. Lobe angles and travel are illustrative.",
    refs: [
      "EM-54",
      "EM-19",
      "EM-20",
      "EM-59",
      "EM-60",
      "EM-61",
      "EM-74",
      "EM-76",
      "EM-79",
    ],
    parts: {
      casting: [
        "Head casting",
        "The cylinder head in detail. Its ports, valve guides and water passages meet the block above the head gasket.",
      ],
      gasket: [
        "Cylinder head gasket",
        "Seals combustion, oil and coolant passages. Replacement grade depends on the largest measured piston protrusion.",
      ],
      bolts: [
        "Cylinder head bolts",
        "Twenty-six fasteners clamp the six-cylinder head. The illustration does not specify their tightening order.",
      ],
      cam: [
        "Camshaft",
        "Twelve lobes press directly on the shims. The first journal takes a separate bearing pair.",
      ],
      caps: [
        "Cam bearing caps",
        "Seven position-specific caps and fourteen bolts. Keep the caps in their original order.",
      ],
      bearings: [
        "Front bearing shells",
        "Two half shells support the No. 1 cam journal in its cap and saddle.",
      ],
      thrust: [
        "Cam thrust plate",
        "Limits camshaft end play independently of the radial bearing clearance.",
      ],
      camSeal: [
        "Cam oil seal & retainer",
        "Seals around the nose of the cam at the belt end.",
      ],
      shims: [
        "Valve adjusting shims",
        "One disc on each lifter sets the cold clearance to its cam lobe. Keep intake and exhaust measurements separate.",
      ],
      lifters: [
        "Bucket lifters",
        "Each bucket slides in its own head bore, carrying the adjusting shim above the valve stem.",
      ],
      keepers: [
        "Split keepers",
        "A pair of tapered halves locks each retainer into the valve stem groove.",
      ],
      retainers: [
        "Spring retainers",
        "Capture the upper end of each spring under the two keepers.",
      ],
      springs: [
        "Valve springs",
        "Close the valves and return the lifters. Identify spring type before comparing free length.",
      ],
      seats: [
        "Lower spring seats",
        "Support the bottom coil on the head, around each guide.",
      ],
      seals: [
        "Valve stem seals",
        "Meter oil at the upper end of each guide. Check guide wear independently.",
      ],
      guides: [
        "Valve guides",
        "Guide the stems in the casting. Measure each stem with its own guide.",
      ],
      inlet: [
        "Intake manifold",
        "Distributes compressed air to the six intake ports.",
      ],
      ...valves,
    },
  },
  pump: {
    name: "Injection pump",
    scope:
      "VE distributor pump. The fitted pump tag and calibration plan remain unconfirmed.",
    refs: ["FU-3", "FU-30", "FU-31", "FU-32", "FU-2"],
    parts: Object.fromEntries(
      injectionPump.components.map((c) => [
        c.id,
        [pumpNames[c.id], c.role] as Component,
      ]),
    ),
  },
  injectors: {
    name: "Injection nozzles",
    scope:
      "One enlarged two-stage 1HD-T injector represents the six on the truck. Keep matched needle and body pairs together. All spray and opening checks require a guarded diesel test bench.",
    refs: [
      "FU-18",
      "FU-16",
      "FU-17",
      "FU-19",
      "FU-20",
      "FU-21",
      "FU-22",
      "FU-23",
      "FU-24",
      "FU-25",
      "FU-26",
      "A-10",
      "A-11",
      "A-20",
    ],
    parts: {
      nut: [
        "Retaining nut",
        "Clamps the nozzle stack to the holder, leaving the spray tip exposed.",
      ],
      nozzle: [
        "Nozzle body",
        "Guides its matched needle. A poor spray pattern can also follow incorrect opening pressure.",
      ],
      needle: [
        "Needle",
        "Lifts from the seat under fuel pressure. Binding and seat leakage are distinct checks.",
      ],
      distance: [
        "Distance piece",
        "Locates the nozzle relative to the holder and provides the pre-lift reference.",
      ],
      dowels: [
        "Straight pins",
        "Align the nozzle, distance piece and holder. Preserve original orientation.",
      ],
      pin: [
        "No. 1 pressure pin",
        "Transfers the first spring load to the needle.",
      ],
      spring: [
        "No. 1 pressure spring",
        "Opposes initial needle lift. Check first opening separately from the second stage.",
      ],
      shim: [
        "Spring shim",
        "Sets the first spring preload. This shim and the capsule shim serve different functions.",
      ],
      capsule: [
        "Capsule subassembly",
        "Provides second-stage loading. Distinguish opening pressure from needle pre-lift.",
      ],
      adjust: [
        "Capsule shim",
        "Locates the capsule in the holder. Its selection depends on the measured pre-lift.",
      ],
      seal: [
        "Holder O-ring",
        "Seals the outside of the holder. It is separate from the internal needle seat.",
      ],
      plug: [
        "Capsule plug screw",
        "Its bench position changes between isolated capsule inspection and full-stack testing.",
      ],
      seat: ["Nozzle seat", "Renewable seal between nozzle and cylinder head."],
      clamp: ["Holder clamp", "Retains the holder against the seat."],
      washer: ["Clamp washer", "Distributes bolt load on the fork."],
      bolt: ["Clamp bolt", "Anchors the clamp in the cylinder head."],
      holder: [
        "Nozzle holder",
        "Receives the high-pressure supply and houses the capsule and spring stack.",
      ],
    },
  },
  lines: {
    name: "Supply & return lines",
    scope:
      "Suction feed with recirculation for lubrication and cooling. Route and distances are illustrative. Verify any added lift pump, extra filters or tank switching separately.",
    refs: ["FU-2", "FU-3", "EM-6", "EM-11", "BO-98"],
    parts: {
      feedCoupler: [
        "Rear supply hose",
        "Flexible joint between pickup and frame supply tube. Check the actual end connections before selecting a hose.",
      ],
      returnCoupler: [
        "Rear return hose",
        "Flexible connection from the chassis return tube to the tank fitting. Distinguish from the breather.",
      ],
      frontReturn: [
        "Front return hose",
        "Joins the engine return pipe to the chassis tubes. Separate from the short leak-off hose.",
      ],
      returnClips: [
        "Return hose clips",
        "Retain the low-pressure return connections. Trace the actual routing and verify each diameter.",
      ],
      saddles: [
        "Frame tube supports",
        "Support the frame pipes at intervals. The bend geometry and clip stations are illustrative.",
      ],
      inletSeals: [
        "Pump inlet joint seals",
        "Seal the feed fitting. Keep the inlet separate from the metered return.",
      ],
      overflowSeals: [
        "Overflow joint seals",
        "Seal the outlet fitting. Identify the metered fitting and verify the seal stack on this pump.",
      ],
      main: [
        "Tank supply tube",
        "Carries unfiltered fuel along the frame under suction.",
      ],
      inlet: [
        "Filter inlet hose",
        "Joins the chassis tube to the dirty side of the filter.",
      ],
      clips: [
        "Low-pressure hose clips",
        "Retain the low-pressure hose ends. Inspect with the hose and tube.",
      ],
      clean: [
        "Filter outlet hose",
        "Feeds filtered fuel to the pump inlet. A suction leak can admit air without a puddle.",
      ],
      union: [
        "Pump inlet fitting",
        "Unmetered inlet. Identify separately from the marked overflow screw.",
      ],
      overflow: [
        "Overflow screw",
        "Metered outlet on the pump. Verify the OUT mark and orifice.",
      ],
      bypass: [
        "Pump overflow hose",
        "Routes excess pump fuel to the return circuit.",
      ],
      return: [
        "Tank return tube",
        "Carries spill and nozzle leakage fuel back to the tank.",
      ],
    },
  },
  pipes: {
    name: "Injection pipes & leak-off",
    scope:
      "Six separate steel injection pipes and one low-pressure leakage manifold. Trace each pipe on the truck. The drawing shows the cylinder ends in order, with schematic pump ends.",
    refs: ["FU-16", "FU-17", "FU-26", "FU-94", "A-11", "A-20", "EM-6"],
    parts: {
      tailClips: [
        "Leak-off hose clips",
        "Secure the short hose at the leakage pipe and the return pipe. These are separate from the chassis return clips.",
      ],
      returnPipe: [
        "Engine return pipe",
        "Between the leakage hose and the front return hose. Verify the independent pipe revision and the pump return connection.",
      ],
      line1: [
        "Cylinder 1 pipe",
        "Dedicated delivery to cylinder 1. Preserve the actual routing and cylinder identity.",
      ],
      line2: [
        "Cylinder 2 pipe",
        "Dedicated delivery to cylinder 2. Preserve the actual routing and cylinder identity.",
      ],
      line3: [
        "Cylinder 3 pipe",
        "Dedicated delivery to cylinder 3. Preserve the actual routing and cylinder identity.",
      ],
      line4: [
        "Cylinder 4 pipe",
        "Dedicated delivery to cylinder 4. Preserve the actual routing and cylinder identity.",
      ],
      line5: [
        "Cylinder 5 pipe",
        "Dedicated delivery to cylinder 5. Preserve the actual routing and cylinder identity.",
      ],
      line6: [
        "Cylinder 6 pipe",
        "Dedicated delivery to cylinder 6. Preserve the actual routing and cylinder identity.",
      ],

      clamps: [
        "Injection pipe clamps",
        "Support the rigid pipe runs against vibration. Catalogue callouts 23741 and 23742 identify different clamp families. Check the actual routing and locations.",
      ],
      unions: [
        "Pipe union nuts",
        "Seat the high-pressure pipes at the pump and nozzle ends.",
      ],
      leakage: ["Nozzle leakage pipe", "Collects spill from all six holders."],
      bolts: [
        "Leak-off hollow bolts",
        "Pass return fuel from each holder into the leakage pipe.",
      ],
      washers: [
        "Leak-off gaskets",
        "Seal both sides of each banjo connection. Renew as a set.",
      ],
      tail: [
        "Leak-off hose",
        "Connects the leakage manifold to the return pipe.",
      ],
    },
  },
  filter: {
    name: "Fuel filter",
    scope:
      "Fuel filter and sedimenter. Primer response alone cannot distinguish inlet drain-back from a leaking filter seal.",
    refs: ["FU-2", "FU-4", "FU-5", "BE-60", "FU-6", "FU-7", "FU-8"],
    parts: {
      headNuts: [
        "Filter head nuts",
        "Two nuts on the head support studs in the illustrated arrangement. Check the head marking and support before matching hardware.",
      ],
      supportBolts: [
        "Support mounting bolts",
        "Secure the filter support to its mounting surface. Leave the bracket in place for the element-only scope.",
      ],
      heaterClip: [
        "Heater lead retainer",
        "The heated head inset shows a separate retainer. Verify the actual lead path.",
      ],
      heaterScrews: [
        "Heater fasteners",
        "Identify the two heater fixings separately from the lead retainer screw. Optional head only.",
      ],
      primer: ["Hand primer", "Draws fuel through the inlet to restore prime."],
      head: [
        "Filter head",
        "Routes incoming and filtered fuel through separate galleries.",
      ],
      media: [
        "Filter media",
        "Pleated medium shown inside the spin-on element for explanation. Service the element as a unit. The internal layout varies by supplier.",
      ],
      can: [
        "Filter canister",
        "Traps contamination and separates water before fuel reaches the pump.",
      ],
      gasket: [
        "Filter gasket",
        "Seals the canister against the cleaned filter head.",
      ],
      connector: [
        "Warning connector",
        "Connects the float switch to the lamp and buzzer circuit.",
      ],
      heater: [
        "Fuel heater",
        "Optional resistive heater, serviced with the vacuum switch. Shown separated for identification.",
      ],
      vacuum: [
        "Vacuum switch",
        "Closes the heater circuit under sufficient suction if fitted.",
      ],
      relay: [
        "Fuel heater relay",
        "The HDJ80 diagram shows this in the engine room relay box. Shown beside the filter for circuit tracing only.",
      ],
      fuses: [
        "Heater circuit fuses",
        "Protect control and load branches in the HDJ80 heater diagram. Confirm the wiring edition.",
      ],
      ring: ["Switch O-ring", "Seals the switch at the bottom of the filter."],
      switch: [
        "Water warning switch",
        "Signals collected water. Inspect the connector separately from the float.",
      ],
      drainRing: [
        "Drain plug O-ring",
        "Seals the drain plug separately from the warning switch gasket. Verify the fitted cap and element using Japan catalogue 23-02.",
      ],
      support: [
        "Filter support",
        "Secures the head to the vehicle. Check bracket alignment against the fitted filter. Japan catalogue 23-02 lists more than one support.",
      ],
      drain: [
        "Drain cock",
        "Provides the drain path at the bottom of the sedimenter.",
      ],
    },
  },
  tank: {
    name: "Fuel tank",
    scope:
      "Compare main and optional sub-tank layouts. The BO-96 drawing includes a pump on some configurations. Do not infer an electric feed pump on this diesel.",
    refs: ["FU-2", "BO-96", "BO-97", "BO-98", "BE-57", "BE-58", "BE-59"],
    parts: {
      pickupSeal: [
        "Pickup flange gasket",
        "Seals the diesel pickup to the tank. Keep separate from the gauge sender gasket.",
      ],
      pickupScrews: [
        "Pickup flange screws",
        "The diesel pickup inset depicts eight fasteners. Check the fitted flange before selecting the set.",
      ],
      shell: ["Tank shell", "Stores fuel and receives the return flow."],
      straps: [
        "Support straps",
        "Locate the tank against its mounting points.",
      ],
      filler: ["Filler neck", "Routes fuel from the body opening to the tank."],
      cap: [
        "Filler cap",
        "Closes the inlet assembly. Verify the fitted neck and seal.",
      ],
      breather: [
        "Breather tube",
        "Vents the tank through a dedicated connection.",
      ],
      valve: [
        "Vent valve & gasket",
        "Seats below the breather tube. Confirm layout before tracing.",
      ],
      sender: [
        "Main sender",
        "A float moves the variable resistor for the main gauge.",
      ],
      flange: ["Sender gasket", "Seals the main sender flange to the tank."],
      plug: ["Main drain plug", "Closes the low point in the main tank."],
      seal: ["Drain gasket", "Renewable seal under the main drain plug."],
      guard: ["Tank protector", "Shields the main fuel tank."],
      pads: ["Tank cushions", "Isolate the shell from its mounting points."],
      sub: [
        "Sub-tank",
        "Optional additional reservoir. Verify transfer or selection plumbing on the actual vehicle.",
      ],
      subBands: ["Sub-tank bands", "Support the auxiliary tank independently."],
      subSender: [
        "Sub-tank sender",
        "Feeds the separate sub gauge. The float dimensions differ from the main sender.",
      ],
      subTube: [
        "Sub-tank main tube",
        "Separate connection on the auxiliary tank. Confirm where it leads before diagnosing flow.",
      ],
      subHose: [
        "Sub-tank inlet hose",
        "Branch of the filler on the dual-tank diagram.",
      ],
      subPlug: [
        "Sub-tank drain & gasket",
        "Separate sub-tank drain. Never borrow the main plug torque.",
      ],
      screen: [
        "Pickup strainer",
        "First coarse barrier at the suction tube. ToyoDIY Japan 77-51 lists this on HDJ81V examples. Confirm the actual pickup before assuming fitment.",
      ],
      pickup: [
        "Pickup & return",
        "Connects the supply and overflow circuits to the tank.",
      ],
    },
  },
  turbo: {
    name: "Turbocharger",
    scope:
      "Air and exhaust sides of one turbo, shown with a common shaft. Internal shapes illustrate function only.",
    refs: ["TC-9", "TC-2", "TC-3", "TC-8", "TC-12", "TC-13"],
    parts: {
      manifold: [
        "Exhaust manifold",
        "Gathers exhaust from the six ports and directs it into the turbine housing.",
      ],
      elbow: [
        "Turbine outlet elbow",
        "Connects the hot-side discharge to the front exhaust pipe.",
      ],
      actuator: [
        "Wastegate actuator",
        "Boost pressure moves a diaphragm and rod against spring force.",
      ],
      signal: [
        "Actuator pressure hose",
        "Carries compressor pressure to the wastegate diaphragm. Inspect the hose and both fittings.",
      ],
      gate: [
        "Wastegate & lever",
        "Moves the bypass flap to divert exhaust around the turbine wheel.",
      ],
      drain: [
        "Turbo oil drain",
        "Returns oil from the centre housing by gravity. Check for restricted drainage.",
      ],
      shield: [
        "Heat shields",
        "Separate hot turbine and manifold surfaces from nearby pipes. The HDJ80 and Coaster shields differ.",
      ],
      stay: [
        "Turbo support stay",
        "Braces the assembly to the block. Inspect for loose fixings and cracks.",
      ],
      compressor: [
        "Compressor housing",
        "Collects charge air around the compressor wheel.",
      ],
      rotor: [
        "Rotor & shaft",
        "The exhaust turbine and air compressor share a shaft.",
      ],
      centre: [
        "Bearing housing",
        "Supports the rotating shaft between compressor and turbine.",
      ],
      turbine: [
        "Turbine housing",
        "Routes hot exhaust across the turbine wheel.",
      ],
      intake: ["Intake pipe", "Carries charge air to the engine."],
      oil: [
        "Turbo oil feed",
        "Provides the lubrication path to the bearing housing.",
      ],
      water: [
        "Water pipe",
        "Connects the turbo housing to the engine cooling circuit.",
      ],
    },
  },
  exhaust: {
    name: "Exhaust",
    scope:
      "Functional route. Silencer position and pipe bends are illustrative.",
    refs: ["TC-9"],
    parts: {
      down: ["Downpipe", "Takes exhaust from the turbine outlet."],
      silencer: ["Silencer", "Attenuates exhaust pulses."],
      tail: ["Tailpipe", "Routes gas past the rear axle."],
    },
  },
  ...electricalGroups,
  ...bodyGroups,
  ...coachGroups,
  radiator: {
    name: "Radiator & cooling",
    scope:
      "Airflow and coolant circulation share the same heat rejection path. Check only when cold and depressurised.",
    refs: ["CO-2", "CO-6", "CO-10", "CO-12"],
    parts: {
      core: [
        "Radiator core",
        "Transfers coolant heat to air through tubes and fins.",
      ],
      cap: [
        "Radiator pressure cap",
        "Relieves excess pressure and admits coolant from the reservoir as the system cools.",
      ],
      reservoir: [
        "Recovery reservoir",
        "Receives expanding coolant and returns it through the recovery hose during cool-down.",
      ],
      upper: [
        "Upper radiator hose",
        "Takes hot coolant from the engine outlet to the top tank.",
      ],
      lower: [
        "Lower radiator hose",
        "Returns cooled fluid to the inlet side of the thermostat.",
      ],
      inlet: [
        "Water inlet & gasket",
        "Captures the thermostat in its inlet housing. The jiggle valve belongs at the top.",
      ],
      bypass: [
        "Coolant bypass",
        "Recirculates coolant while the main valve is closed. The bypass closes as radiator flow opens.",
      ],
      pulley: [
        "Water pump pulley",
        "The drive belt turns the pump pulley and the input of the fluid coupling.",
      ],
      impeller: [
        "Pump impeller",
        "Vanes circulate coolant through the block. Shown separately to explain flow within the pump assembly.",
      ],
      tanks: [
        "Radiator tanks",
        "Distribute and collect coolant across the core.",
      ],
      fan: ["Cooling fan", "Draws air through the core at low road speed."],
      hub: [
        "Fan coupling",
        "Transfers torque to the fan. Its behaviour varies with temperature.",
      ],
      water: [
        "Water pump",
        "Circulates coolant through the block and radiator circuit.",
      ],
      thermostat: [
        "Thermostat",
        "Controls flow to the radiator as temperature changes.",
      ],
    },
  },
  gearbox: {
    name: "Transmission",
    scope:
      "Generic housing layout only. Manual, automatic, part-time and full-time mechanisms differ.",
    refs: ["MT-2", "AT-2", "TF-4", "TF-49"],
    parts: {
      bell: ["Bell housing", "Connects the transmission to the engine."],
      case: [
        "Transmission case",
        "Houses the gear train and supports the input and output shafts.",
      ],
      transfer: [
        "Transfer case",
        "Routes torque to the front and rear propeller shafts according to drive configuration.",
      ],
    },
  },
  axles: {
    name: "Axles & shafts",
    scope:
      "Live axle housings and propeller shafts. Differential offsets and lock options are schematic.",
    refs: ["PR-2", "SA-23"],
    parts: {
      front: [
        "Front housing",
        "Supports the front axle shafts and steering knuckles.",
      ],
      rear: ["Rear housing", "Supports the rear axle shafts and wheel ends."],
      diff: [
        "Differential carriers",
        "Turn propeller shaft rotation into axle drive.",
      ],
      prop: [
        "Propeller shafts",
        "Connect the transfer case to the axle inputs through articulated joints.",
      ],
    },
  },
  chassis: {
    name: "Frame & suspension",
    scope:
      "Ladder frame and live-axle suspension. Datum drawings alone cannot establish surface geometry.",
    refs: ["BO-100", "SA-67", "SA-145"],
    parts: {
      rails: [
        "Frame rails",
        "Carry suspension and body loads along the vehicle.",
      ],
      members: ["Crossmembers", "Tie the longitudinal rails together."],
      springs: ["Coil springs", "Carry sprung weight above the axle seats."],
      dampers: [
        "Shock absorbers",
        "Damp suspension movement between axle and frame.",
      ],
    },
  },
  wheels: {
    name: "Wheels & tyres",
    scope:
      "A representative wheel end is enlarged here. Wheel style, offset and tyre dimensions are unverified.",
    refs: ["SA-15"],
    parts: {
      tyre: ["Tyre", "Carries load through the tread and sidewalls."],
      rim: [
        "Wheel rim",
        "Seats the tyre beads and connects the wheel centre to the tyre.",
      ],
      hub: ["Hub", "Supports the wheel on its bearings."],
      nuts: ["Wheel nuts", "Clamp the rim to the studs."],
    },
  },
  brakes: {
    name: "Front disc brakes",
    scope:
      "One front brake shown in isolation. Confirm the installed caliper and disc before ordering parts.",
    refs: ["BR-34", "BR-35", "SA-15"],
    parts: {
      disc: [
        "Brake disc",
        "Rotates with the hub and provides two friction surfaces.",
      ],
      pads: ["Pad pair", "Clamps opposing faces of the disc."],
      caliper: ["Caliper", "Converts hydraulic pressure into clamping force."],
      pins: ["Retaining pins", "Locate the pad pair in the caliper."],
    },
  },
  steering: {
    name: "Steering",
    scope:
      "Steering wheel to linkage. Handedness and shaft bends are illustrative.",
    refs: ["SR-4", "SR-56", "SR-71"],
    parts: {
      wheel: ["Steering wheel", "Provides driver input to the column."],
      column: ["Column & shaft", "Transmits rotation to the steering gear."],
      gear: ["Steering gear", "Converts shaft rotation to pitman arm motion."],
      arm: ["Pitman arm", "Transfers sector shaft movement to the linkage."],
      rods: ["Steering linkage", "Transfers steering force to the knuckles."],
    },
  },
  cabin: {
    name: "Body shell",
    scope:
      "Body panels, closures, glass, fittings and representative cabin trim. Confirm door, seat, mirror and lamp variations on the vehicle.",
    refs: ["BO-7", "BO-18", "BO-60"],
    parts: {
      shell: ["Main shell", "Locates roof, pillars and doors."],
      roof: ["Roof panel", "Spans the body above the side openings."],
      glass: ["Glazing", "Includes windscreen, side and rear glass."],
      trim: ["Body trim", "Side strips and exterior finishing pieces."],
      fenders: [
        "Front fenders",
        "Outer panels surrounding the front wheel openings.",
      ],
      arches: [
        "Wheel arch trim",
        "Protects the wheel openings and carries the rear splash flaps in this view.",
      ],
      frontDoors: [
        "Front door panels",
        "Pair of front outer door panels. Glazing and handles separate for inspection.",
      ],
      rearDoors: [
        "Rear door panels",
        "Second row outer panels shaped around the rear wheel arches.",
      ],
      backDoor: [
        "Back door",
        "Representative rear closure. Verify the fitted split tailgate or door arrangement.",
      ],
      handles: [
        "Door handles",
        "External handles and bezels for the side doors.",
      ],
      mirrors: [
        "Mirrors",
        "Door-mounted exterior mirrors and the cabin mirror. Mounts vary by market.",
      ],
      wipers: [
        "Wiper arms & blades",
        "Front and rear screen wiping assemblies.",
      ],
      steps: [
        "Side steps",
        "Illustrative running boards and their mounting brackets.",
      ],
      rearBumper: [
        "Rear bumper",
        "Protective rear beam and step. Verify accessories before ordering.",
      ],
      dashboard: [
        "Dashboard",
        "Instrument panel and top vents. Instrument layout depends on the market.",
      ],
      seats: [
        "Seats & head restraints",
        "First and second row seating, representative upholstery and seat rails.",
      ],
      lights: ["Rear lamps", "Provide rear lighting and signalling."],
    },
  },
  bonnet: {
    name: "Bonnet",
    scope:
      "Panel and mounting points. Hinge and latch positions are approximate.",
    refs: ["BO-5", "BO-6"],
    parts: {
      panel: ["Bonnet panel", "Covers the engine compartment."],
      ribs: ["Panel reinforcements", "Stiffen the bonnet skin."],
      hinges: ["Hinges", "Locate the bonnet at the cowl."],
      latch: ["Latch", "Secures the front edge when closed."],
    },
  },
  grille: {
    name: "Front fascia",
    scope:
      "Representative exterior styling. Lens patterns and grille vary by model and year.",
    refs: [],
    parts: {
      frame: ["Grille surround", "Carries trim around the front air opening."],
      slats: [
        "Grille slats",
        "Protect the opening while admitting cooling air.",
      ],
      lights: [
        "Front lamps",
        "Headlights and turn signals define the outboard corners.",
      ],
      indicators: [
        "Front turn signals",
        "Amber signal lenses and housings. Fascia arrangements differ by year.",
      ],
      bumper: ["Bumper", "Spans the front frame ends."],
    },
  },
} satisfies Record<string, Assembly>;

type Link = { relation: string; target: string };
const links: Record<string, Link[]> = {};
const nodes = new Set(
  Object.entries(systems).flatMap(([key, a]) => [
    key,
    ...Object.keys(a.parts).map((k) => key + "." + k),
  ]),
);
// Preserve alternate declarations for catalog review. The original ordered
// first-match projection below remains the public viewer contract.
export const alternateLinks: {
  origin: string;
  destination: string;
  wording: string;
}[] = [];
function link(a: string, r: string, b: string) {
  if (!nodes.has(a) || !nodes.has(b) || a === b)
    throw Error("Invalid vehicle edge " + a + " / " + b);
  const list = (links[a] ??= []);
  const prior = list.find((x) => x.target === b);
  if (!prior) list.push({ relation: r, target: b });
  else if (prior.relation !== r)
    alternateLinks.push({ origin: a, destination: b, wording: r });
}
function pair(a: string, r: string, b: string, back: string) {
  link(a, r, b);
  link(b, back, a);
}
for (const c of injectionPump.components)
  for (const e of c.links) link("pump." + c.id, e.relation, "pump." + e.target);
pair("pump.shaft", "Runs in", "pump.body", "Supports");
pair("pump.acsd", "Biases when cold", "pump.timer", "Cold advance from");
pair("pump.acsd", "Raises idle through", "pump.governor", "Idle-up from");
pair("pump.timer", "Positions", "pump.rollers", "Positioned by");
pair("pump.solenoid", "Controls flow into", "pump.head", "Admitted by");
pair("pump.boost", "Acts through", "pump.governor", "Influenced by");
pair("pump.body", "Supplies", "pump.plunger", "Filled from");
pair("pump.feed", "Regulated in", "pump.body", "Houses");
pair("pump.delivery", "Feeds", "injectors.holder", "Supplied by");
pair("pump.feed", "Draws through", "filter.head", "Supplies");
pair("pump.boost", "Receives pressure from", "turbo.intake", "Signals");
pair("pump.shaft", "Timed to", "engine.crank", "Synchronises");
pair("pump.body", "Returns fuel to", "tank.pickup", "Receives overflow from");
pair(
  "pump.solenoid",
  "Powered via switch by",
  "battery.posts",
  "Powers via switch",
);
pair(
  "injectors.holder",
  "Supplies pressurised fuel to",
  "injectors.nozzle",
  "Fed through",
);
pair("injectors.nozzle", "Located by", "engine.head", "Locates");
pair(
  "injectors.nozzle",
  "Sprays toward",
  "engine.pistons",
  "Receive spray from",
);
pair("injectors.seat", "Seals against", "engine.head", "Seats");
pair("injectors.bolt", "Anchored to", "engine.head", "Anchors");
pair("tank.pickup", "Feeds", "lines.main", "Draws from");
pair("lines.inlet", "Enters", "filter.head", "Fed via");
pair("filter.head", "Discharges via", "lines.clean", "Supplied by");
pair("lines.union", "Feeds", "pump.feed", "Draws through");
pair("pump.body", "Discharges via", "lines.overflow", "Meters spill from");
pair("lines.return", "Returns via", "tank.pickup", "Receives from");
// Immediate mating joints. Keep the existing end-to-end navigation too.
pair("pipes.tailClips", "Retain", "pipes.tail", "Secured by");
pair("pipes.tail", "Drains into", "pipes.returnPipe", "Collects from");
pair("pipes.returnPipe", "Joins", "lines.frontReturn", "Connected to");
pair("lines.frontReturn", "Feeds", "lines.return", "Supplied through");
pair("lines.returnClips", "Retain", "lines.frontReturn", "Secured by");
pair("lines.returnClips", "Retain", "lines.returnCoupler", "Secured by");
pair("lines.return", "Joins", "lines.returnCoupler", "Receives from");
pair("lines.returnCoupler", "Returns to", "tank.pickup", "Receives through");
pair("tank.pickup", "Delivers through", "lines.feedCoupler", "Draws from");
pair("lines.feedCoupler", "Joins", "lines.main", "Fed through");
pair("lines.clips", "Retain", "lines.feedCoupler", "Secured by");
pair("lines.saddles", "Support", "lines.main", "Located by");
pair("lines.saddles", "Support", "lines.return", "Located by");
pair("lines.inletSeals", "Seal", "lines.union", "Sealed by");
pair("lines.overflowSeals", "Seal", "lines.overflow", "Sealed by");
pair("filter.supportBolts", "Locate", "filter.support", "Secured by");
pair("filter.headNuts", "Clamp", "filter.head", "Clamped by");
pair(
  "filter.headNuts",
  "Seat on studs of",
  "filter.support",
  "Provides studs for",
);
pair("filter.heaterScrews", "Retain", "filter.heater", "Secured by");
pair(
  "filter.heaterClip",
  "Routes lead of",
  "filter.heater",
  "Lead retained by",
);
pair("filter.ring", "Seats against", "filter.can", "Sealed below by");
pair("filter.drainRing", "Seats against", "filter.switch", "Drain sealed by");
pair("tank.pickupSeal", "Seals", "tank.pickup", "Sealed by");
pair("tank.pickupScrews", "Secure", "tank.pickup", "Fastened by");
pair("tank.pickupSeal", "Seats against", "tank.shell", "Sealed by");
pair("pipes.tail", "Returns via", "lines.return", "Collects from");
pair("injectors.holder", "Drains through", "pipes.bolts", "Thread into");
pair("pipes.unions", "Seat at", "injectors.holder", "Receives via");
pair("pipes.unions", "Seat at", "pump.delivery", "Clamped by");
for (let n = 1; n <= 6; n++) {
  const line = "pipes.line" + n;
  pair("pump.delivery", "Pressurise", line, "Supplied by");
  pair(line, "Feeds one of six", "injectors.holder", "Connected through");
  pair(line, "Secured by", "pipes.unions", "Retain");
  pair(line, "Supported by", "pipes.clamps", "Support");
}
within(
  "pipes",
  ["washers", "Seal", "bolts", "Sealed by"],
  ["bolts", "Connect to", "leakage", "Receives from"],
  ["leakage", "Drains through", "tail", "Collects from"],
  ["washers", "Seal", "leakage", "Sealed by"],
);
within(
  "lines",
  ["main", "Feeds", "inlet", "Fed by"],
  ["clips", "Retain", "inlet", "Secured by"],
  ["clips", "Retain", "clean", "Secured by"],
  ["clean", "Feeds", "union", "Supplied by"],
  ["overflow", "Discharges via", "bypass", "Receives from"],
  ["bypass", "Joins", "return", "Collects from"],
);
within(
  "injectors",
  ["plug", "Threads into", "capsule", "Closed by"],
  ["seat", "Seals", "nut", "Rests against"],
  ["clamp", "Retains", "holder", "Secured by"],
  ["washer", "Bears on", "clamp", "Loaded via"],
  ["bolt", "Loads", "washer", "Under"],
);
within(
  "filter",
  ["gasket", "Seals", "can", "Sealed by"],
  ["gasket", "Seats on", "head", "Supports"],
  ["connector", "Connects to", "switch", "Signals via"],
  ["heater", "Warms fuel at", "head", "May carry"],
  ["vacuum", "Controls", "heater", "Switched by"],
  ["relay", "Supplies", "vacuum", "Powered via"],
  ["fuses", "Protect", "relay", "Protected by"],
);
within(
  "tank",
  ["cap", "Closes", "filler", "Closed by"],
  ["breather", "Vents", "shell", "Vented by"],
  ["valve", "Seats under", "breather", "Connects to"],
  ["sender", "Measures level in", "shell", "Monitored by"],
  ["flange", "Seals", "sender", "Sealed by"],
  ["plug", "Drains", "shell", "Drained by"],
  ["seal", "Seals", "plug", "Sealed by"],
  ["guard", "Shields", "shell", "Protected by"],
  ["pads", "Cushion", "shell", "Rests against"],
  ["subBands", "Carry", "sub", "Secured by"],
  ["subSender", "Gauges", "sub", "Monitored by"],
  ["subTube", "Connects to", "sub", "Plumbed via"],
  ["subHose", "Fills", "sub", "Filled via"],
  ["subHose", "Branches from", "filler", "Can fill via"],
  ["subPlug", "Drains", "sub", "Drained by"],
);
pair(
  "injectors.holder",
  "Returns excess to",
  "tank.pickup",
  "Receives leak-off from",
);
pair("filter.head", "Draws from", "tank.pickup", "Feeds");
pair("starter.pinion", "Cranks via ring gear", "engine.crank", "Cranked by");
pair("starter.switch", "Draws from", "battery.posts", "Supplies");
pair("alternator.rectifier", "Charges", "battery.posts", "Charged by");
pair("alternator.pulley", "Belt driven by", "engine.pulley", "Drives by belt");
pair("glow.rail", "Fed via relay by", "battery.posts", "Supplies via relay");
pair("glow.bodies", "Seated in", "engine.head", "Grounds");
pair("turbo.intake", "Supplies air to", "engine.head", "Receives air from");
pair("turbo.elbow", "Discharges to", "exhaust.down", "Receives gas from");
pair("turbo.drain", "Returns oil to", "engine.sump", "Receives oil from");
pair("turbo.oil", "Fed from gallery in", "engine.block", "Lubricates through");
pair("turbo.stay", "Braces against", "engine.block", "Anchors");
pair(
  "radiator.upper",
  "Receives coolant from",
  "engine.head",
  "Discharges through",
);
pair(
  "radiator.bypass",
  "Recirculates from",
  "engine.head",
  "Bypasses radiator via",
);
pair("valvetrain.casting", "Details", "engine.head", "Explore");
pair("valvetrain.cam", "Covered by", "engine.cover", "Encloses");
pair("valvetrain.gasket", "Seals to", "engine.block", "Sealed by");
pair(
  "valvetrain.gasket",
  "Selected by protrusion of",
  "engine.pistons",
  "Set grade of",
);
pair("valvetrain.bolts", "Thread into", "engine.block", "Accepts");
pair("valvetrain.inlet", "Fed by", "turbo.intake", "Delivers to");
pair("valvetrain.casting", "Locates", "injectors.seat", "Bears on");
pair("valvetrain.casting", "Vents through", "turbo.manifold", "Bolts to");
pair(
  "valvetrain.casting",
  "Discharges coolant via",
  "radiator.upper",
  "Receives coolant from",
);
for (let n = 1; n <= 6; n++) {
  const intake = "valvetrain.intake" + n,
    exhaust = "valvetrain.exhaust" + n;
  pair(intake, "Shares cylinder with", exhaust, "Shares cylinder with");
  pair(intake, "Admits air from", "valvetrain.inlet", "Feeds");
  pair(exhaust, "Discharges to", "turbo.manifold", "Collects from");
  for (const valve of [intake, exhaust]) {
    pair(valve, "Guided by", "valvetrain.guides", "Locate");
    pair(valve, "Opened via", "valvetrain.lifters", "Open");
    pair(valve, "Locked by", "valvetrain.keepers", "Lock");
    pair(valve, "Closes under", "valvetrain.springs", "Return");
    pair(valve, "Same cylinder as", "pipes.line" + n, "Same cylinder as");
  }
}
pair(
  "turbo.water",
  "Shares coolant with",
  "radiator.water",
  "Circulates through",
);
pair("radiator.water", "Circulates through", "engine.block", "Cooled by");
pair("radiator.pulley", "Belt driven by", "engine.pulley", "Drives via belt");
pair("radiator.core", "Receives air via", "grille.slats", "Admits air to");
pair(
  "engine.crank",
  "Transmits torque to",
  "gearbox.bell",
  "Receives torque from",
);
pair("gearbox.transfer", "Drives", "axles.prop", "Driven by");
pair("axles.front", "Locates", "wheels.hub", "Supported by");
pair("axles.front", "Carries", "steering.rods", "Moves knuckles on");
pair("axles.rear", "Supports", "chassis.springs", "Seat on");
pair("axles.front", "Damped by", "chassis.dampers", "Act on");
pair("brakes.disc", "Turns with", "wheels.hub", "Carries");
pair("brakes.caliper", "Mounts at", "axles.front", "Supports");
pair("chassis.rails", "Support", "cabin.shell", "Mounted on");
pair("chassis.rails", "Carry", "cabin.rearBumper", "Secured to");
pair("cabin.fenders", "Flank", "bonnet.panel", "Between");
pair("cabin.arches", "Surround", "wheels.tyre", "Moves within");
pair("cabin.dashboard", "Surrounds", "steering.column", "Passes through");
pair("grille.indicators", "Fitted beside", "grille.lights", "Flanked by");
pair("chassis.members", "Support", "gearbox.case", "Supported by");
pair("tank.straps", "Anchor to", "chassis.rails", "Carry");
pair("steering.column", "Passes through", "cabin.shell", "Accommodates");
pair("bonnet.hinges", "Attach to", "cabin.shell", "Carries");
pair("bonnet.latch", "Behind", "grille.frame", "In front of");
pair("grille.bumper", "Mounts to", "chassis.rails", "Support");
type Edge = [string, string, string, string];
function within(group: keyof typeof systems, ...pairs: Edge[]) {
  for (const [from, r, to, back] of pairs)
    pair(group + "." + from, r, group + "." + to, back);
}
within(
  "engine",
  ["cover", "Seals", "head", "Closed by"],
  ["head", "Bolts to", "block", "Supports"],
  ["block", "Guides", "pistons", "Run in"],
  ["pistons", "Drive", "crank", "Driven by"],
  ["crank", "Turns", "pulley", "Driven by"],
  ["sump", "Bolts to", "block", "Sealed below by"],
);
within(
  "injectors",
  ["nut", "Clamps", "nozzle", "Retained by"],
  ["holder", "Houses", "spring", "Housed in"],
  ["holder", "Locates", "adjust", "Seats in"],
  ["pin", "Passes through", "distance", "Guides"],
  ["dowels", "Align", "nozzle", "Indexed by"],
  ["nut", "Threads onto", "holder", "Accepts"],
  ["nozzle", "Guides", "needle", "Slides in"],
  ["nozzle", "Seats against", "distance", "Locates"],
  ["dowels", "Align", "distance", "Located by"],
  ["dowels", "Index", "holder", "Indexed by"],
  ["needle", "Loaded by", "pin", "Loads"],
  ["pin", "Loaded by", "spring", "Acts through"],
  ["spring", "Preloaded by", "shim", "Preloads"],
  ["capsule", "Acts through", "shim", "Seats against"],
  ["adjust", "Positions", "capsule", "Positioned by"],
  ["capsule", "Housed in", "holder", "Houses"],
  ["seal", "Seals", "holder", "Sealed by"],
);
within(
  "filter",
  ["can", "Contains", "media", "Contained in"],
  ["media", "Filters flow through", "head", "Routes fuel through"],
  ["support", "Carries", "head", "Secured by"],
  ["drainRing", "Seals", "drain", "Sealed by"],
  ["primer", "Mounted on", "head", "Carries"],
  ["can", "Seals against", "head", "Supports"],
  ["ring", "Seals", "switch", "Sealed by"],
  ["switch", "Threads into", "can", "Houses"],
  ["drain", "Drains", "can", "Drained by"],
);
within(
  "tank",
  ["filler", "Fills", "shell", "Filled via"],
  ["shell", "Held by", "straps", "Secure"],
  ["pickup", "Draws through", "screen", "Screens flow to"],
  ["screen", "Submerged in", "shell", "Houses"],
  ["pickup", "Draws from", "shell", "Supplies"],
);
within(
  "valvetrain",
  ["casting", "Clamped by", "bolts", "Clamp"],
  ["casting", "Sealed by", "gasket", "Seals"],
  ["casting", "Houses", "guides", "Pressed into"],
  ["casting", "Locates", "lifters", "Run in"],
  ["inlet", "Bolts to", "casting", "Receives charge via"],
  ["cam", "Acts on", "shims", "Contact"],
  ["cam", "Retained by", "caps", "Support"],
  ["cam", "Runs in", "bearings", "Support"],
  ["cam", "Located by", "thrust", "Restrains"],
  ["cam", "Sealed by", "camSeal", "Seals"],
  ["caps", "Bolt to", "casting", "Supports"],
  ["caps", "Locate front", "bearings", "Held by"],
  ["lifters", "Carry", "shims", "Sit on"],
  ["retainers", "Locked by", "keepers", "Secure"],
  ["retainers", "Load", "springs", "Push against"],
  ["springs", "Sit on", "seats", "Support"],
  ["seats", "Surround", "guides", "Pass through"],
  ["guides", "Carry", "seals", "Fit over"],
);
within(
  "turbo",
  ["manifold", "Feeds", "turbine", "Driven from"],
  ["turbine", "Discharges through", "elbow", "Receives gas from"],
  ["compressor", "Signals via", "signal", "Taps"],
  ["signal", "Pressurises", "actuator", "Senses through"],
  ["actuator", "Moves", "gate", "Positioned by"],
  ["gate", "Bypasses", "turbine", "Bypassed by"],
  ["gate", "Vents into", "elbow", "Receives bypass from"],
  ["centre", "Drains through", "drain", "Returns from"],
  ["shield", "Covers", "turbine", "Protected by"],
  ["shield", "Shields", "manifold", "Under"],
  ["stay", "Supports", "centre", "Braced by"],
  ["rotor", "Runs in", "centre", "Supports"],
  ["turbine", "Routes gas to", "rotor", "Driven via"],
  ["compressor", "Houses cold end of", "rotor", "Compresses air in"],
  ["compressor", "Feeds", "intake", "Supplied by"],
  ["oil", "Lubricates", "centre", "Lubricated via"],
  ["water", "Cools", "centre", "Cooled by"],
);
within(
  "exhaust",
  ["down", "Feeds", "silencer", "Supplied by"],
  ["silencer", "Discharges to", "tail", "Receives from"],
);
within(
  "radiator",
  ["tanks", "Sealed by", "cap", "Regulates"],
  ["cap", "Exchanges coolant with", "reservoir", "Returns through"],
  ["upper", "Feeds", "tanks", "Receive from"],
  ["tanks", "Drain through", "lower", "Draws from"],
  ["lower", "Delivers to", "inlet", "Supplied by"],
  ["inlet", "Houses", "thermostat", "Seats in"],
  ["thermostat", "Meters return to", "water", "Draws via"],
  ["thermostat", "Regulates", "bypass", "Controlled by"],
  ["bypass", "Returns to", "water", "Recirculates through"],
  ["pulley", "Drives", "hub", "Driven by"],
  ["pulley", "Turns", "water", "Driven by"],
  ["water", "Drives", "impeller", "Turns in"],
  ["tanks", "Distribute to", "core", "Connected to"],
  ["fan", "Pulls air through", "core", "Air drawn by"],
  ["hub", "Drives", "fan", "Driven by"],
  ["water", "Circulates through", "core", "Supplied via"],
  ["thermostat", "Controls flow to", "core", "Regulated by"],
);
within(
  "gearbox",
  ["bell", "Joins to", "case", "Bolts to"],
  ["case", "Outputs to", "transfer", "Driven from"],
);
within(
  "axles",
  ["prop", "Drives", "diff", "Driven by"],
  ["front", "Locates front", "diff", "Mounted in"],
  ["rear", "Locates rear", "diff", "Mounted in"],
);
within(
  "chassis",
  ["rails", "Tied by", "members", "Join"],
  ["springs", "Support", "rails", "Supported by"],
  ["dampers", "Control motion of", "springs", "Damped by"],
);
within(
  "wheels",
  ["tyre", "Seats on", "rim", "Carries"],
  ["rim", "Locates on", "hub", "Supports"],
  ["nuts", "Clamp", "rim", "Clamped by"],
);
within(
  "brakes",
  ["pads", "Clamp", "disc", "Slowed by"],
  ["caliper", "Applies", "pads", "Actuated by"],
  ["pins", "Locate", "pads", "Retained by"],
);
within(
  "steering",
  ["wheel", "Turns", "column", "Turned by"],
  ["column", "Drives", "gear", "Driven by"],
  ["gear", "Moves", "arm", "Moved by"],
  ["arm", "Moves", "rods", "Moved by"],
);
within(
  "cabin",
  ["shell", "Supports", "roof", "Supported by"],
  ["shell", "Locates", "frontDoors", "Hung on"],
  ["shell", "Locates", "rearDoors", "Hung on"],
  ["shell", "Carries", "backDoor", "Mounted on"],
  ["shell", "Carries", "fenders", "Attached to"],
  ["fenders", "Border", "arches", "Follow"],
  ["frontDoors", "Carry", "handles", "Operate"],
  ["rearDoors", "Carry", "handles", "Operate"],
  ["frontDoors", "Carry", "mirrors", "Mounted on"],
  ["frontDoors", "Locate", "glass", "Moves in"],
  ["rearDoors", "Locate", "glass", "Moves in"],
  ["backDoor", "Frames", "glass", "Mounted in"],
  ["wipers", "Sweep", "glass", "Cleared by"],
  ["shell", "Locates", "seats", "Anchored to"],
  ["shell", "Houses", "dashboard", "Mounted to"],
  ["steps", "Provide access to", "rearDoors", "Reached via"],
  ["steps", "Provide access to", "frontDoors", "Reached via"],
  ["rearBumper", "Sits below", "backDoor", "Above"],
  ["shell", "Locates", "glass", "Located by"],
  ["shell", "Carries", "trim", "Attached to"],
  ["lights", "Fitted to", "shell", "Carries"],
);
within(
  "bonnet",
  ["panel", "Stiffened by", "ribs", "Reinforce"],
  ["panel", "Pivots on", "hinges", "Support"],
  ["latch", "Secures", "panel", "Secured by"],
);
within(
  "grille",
  ["frame", "Holds", "slats", "Held by"],
  ["frame", "Surrounded by", "lights", "Flank"],
  ["bumper", "Sits below", "frame", "Above"],
);
linkMechanicalParts(pair);
linkRunning(pair);
linkElectrical(pair);
linkBody(pair);
linkCoach(pair);
linkDriveline(pair);
linkWorkshop(pair);
// Lift cross-assembly edges to the overview, retaining precise endpoints
// at component level. A link is navigational, never a fitment assertion.
for (const [id, edges] of Object.entries(links))
  for (const e of edges) {
    const from = id.split(".")[0],
      to = e.target.split(".")[0];
    if (from !== to) link(from, e.relation, to);
  }
// Terminal references are component-level navigation. Add them after the
// overview pass so a branch-specific mark never labels an entire assembly.
pair("distribution.chg", "Lamp branch via", "harness.reg", "L protected by");
pair("distribution.ign", "Ignition branch via", "harness.reg", "IG supplied by");
pair("distribution.am1", "Sense branch via", "harness.reg", "S supplied by");
pair("startControl.plug12", "Coil terminals for", "startControl.coil", "Conventional leads at");
pair("startControl.plug24", "Coil terminals for", "startControl.coil", "Changeover leads at");
pair("changeover.studs", "Battery connection via cables", "changeover.second", "Switched at");

const offsets: Record<string, number> = {
  BE: 553,
  AC: 871,
  A: 317,
  EM: 11,
  TC: 124,
  FU: 139,
  CO: 235,
  LU: 247,
  ST: 268,
  CH: 298,
  WG: 997, // RM184E station-wagon wiring sheets follow D-4.
  BO: 715,
  SA: 250,
  SR: 480,
  PR: 241,
  BR: 408,
  MT: 44,
  AT: 100,
  TF: 149,
};
export function page(code: string) {
  const [section, n] = code.split("-");
  return {
    manual: ["EM", "TC", "FU", "CO", "LU", "ST", "CH", "A"].includes(section)
      ? "RM172E"
      : "RM184E",
    printedPage: code,
    pdfPage: offsets[section] + Number(n),
  };
}
export const vehicleGraph = {
  buildSites,
  pumpDetails,
  pumpInterfaces,
  motion: buildMotion(links, page),
  recordModel,
  version: "lc80.components.1",
  status: "reference-only",
  links,
  systems: Object.fromEntries(
    Object.entries(systems).map(([id, a]) => [
      id,
      {
        name: a.name,
        scope: a.scope,
        sources: a.refs.map(page),
        parts: Object.entries(a.parts).map(([key, [name, role]]) => ({
          id: key,
          name,
          role,
        })),
      },
    ]),
  ),
  serviceOperations,
};

// Use the same set of navigable targets for saved actions and the map.
export function isComponentTarget(value: string) {
  return Object.hasOwn(vehicleGraph.links, value);
}

// RM184E reference assemblies. Edges describe function, not fitment.
export const drivelineGroups = {
  manual: {
    name: "H151F manual",
    scope:
      "1HD-T five-speed reference. H150F has different ratios and ring limits. H140F is a four-speed. Confirm the case code before using clearances.",
    refs: ["MT-3", "MT-12", "MT-13", "MT-27", "MT-33", "MT-43", "MT-48", "MT-52"],
    parts: {
      case: [
        "Ribbed transmission case",
        "Cutaway around the constant-mesh train. The intermediate plate carries the rear supports.",
      ],
      input: [
        "Splined input shaft",
        "Carries clutch torque to the countershaft and the direct-drive coupling.",
      ],
      front: ["Input bearing", "Locates the input gear at the front wall."],
      pilot: [
        "Output pilot rollers",
        "Support the output nose inside the input shaft.",
      ],
      output: [
        "Mainshaft",
        "Carries the splined hubs and sends selected torque to the transfer input.",
      ],
      third: [
        "Third gear",
        "Free gear until sleeve No. 2 connects it to the shaft.",
      ],
      ring3: [
        "Third synchro ring",
        "Brakes the third-gear cone before dog engagement.",
      ],
      hub2: [
        "No. 2 hub and sleeve",
        "Selects third or direct fourth through the input dogs.",
      ],
      fourth: [
        "Direct-drive synchro ring",
        "Matches input and mainshaft speed for fourth. There is no separate fourth gear wheel.",
      ],
      second: [
        "Second gear",
        "Runs on the mainshaft until sleeve No. 1 selects second.",
      ],
      ring2: [
        "Second synchro set",
        "Cone and blocking teeth on the second-gear side of the low hub.",
      ],
      hub1: [
        "No. 1 clutch hub",
        "Splined centre of the first and second selector.",
      ],
      sleeve1: [
        "No. 1 sliding sleeve",
        "Internal teeth bridge the hub and selected gear dogs.",
      ],
      keys: [
        "Shifting keys and springs",
        "Spring-loaded inserts centre the sleeve and index the rings.",
      ],
      ring1: [
        "First synchro set",
        "First-gear braking surfaces and blocker teeth. Check separately from third.",
      ],
      first: ["First gear", "Large driven gear beside the rear support."],
      needles: [
        "Mainshaft needle cages",
        "Support free gears at their own journals.",
      ],
      plate: [
        "Intermediate plate",
        "Supports the transmission shafts between the main and extension cases.",
      ],
      rear: ["Mainshaft ball bearing", "Retains the shaft behind first gear."],
      fifth: [
        "Fifth gear",
        "Overdrive gear beyond the intermediate support on five-speed units.",
      ],
      ring5: ["Fifth synchro ring", "Cone for the fifth speed engagement."],
      hub3: ["No. 3 hub and sleeve", "Couples fifth gear to the mainshaft."],
      counter: [
        "Counter gear cluster",
        "Stepped helical gear train below the mainshaft.",
      ],
      lays: [
        "Countershaft bearings",
        "Roller supports set the alignment of the constant-mesh pairs.",
      ],
      reverse: [
        "Counter reverse gear",
        "Runs on a needle bearing until No. 4 couples it to the countershaft. Stays in mesh with the idler.",
      ],
      hub4: [
        "No. 4 reverse sleeve",
        "Synchronised reverse selector on the lower train.",
      ],
      idler: ["Reverse idler and shaft", "A needle bearing lets the gear spin around a stationary shaft in the intermediate plate. Thrust washers locate the gear."],
      forks: ["Shift forks and rails", "Move sleeves along their hub splines."],
      detent: [
        "Detents and interlock pins",
        "Hold rail positions and inhibit simultaneous selection.",
      ],
      pump: [
        "Transmission oil pump",
        "Rotor set and cover circulate gearbox oil. Distinct from the transfer pump.",
      ],
    },
  },
  automatic: {
    name: "A442F automatic",
    scope:
      "Early 1HD-T hydraulic four-speed reference. A440F overdrive gearing and brake packs differ. Verify control generation and market before applying tests to a later A442F or swap.",
    refs: [
      "AT-3",
      "AT-4",
      "AT-5",
      "AT-6",
      "AT-7",
      "AT-8",
      "AT-30",
      "AT-31",
      "AT-32",
      "AT-33",
    ],
    parts: {
      converter: [
        "Converter cover and impeller",
        "The drive plate rotates the converter shell and oil pump drive.",
      ],
      stator: [
        "Converter stator",
        "Redirects return flow between turbine and impeller at speed difference.",
      ],
      turbine: [
        "Turbine runner",
        "Bladed output member of the fluid coupling.",
      ],
      lockup: [
        "Converter lock-up clutch",
        "Bypasses converter slip when applied. Independent of all differential locks.",
      ],
      pump: [
        "Front oil pump",
        "Supplies hydraulic flow to the control body through the case.",
      ],
      input: ["Turbine input shaft", "Drives the overdrive carrier."],
      od: [
        "Overdrive planets and carrier",
        "Planet pinions orbit the overdrive sun.",
      ],
      sun: ["O/D sun gear", "Reaction member for overdrive."],
      annulus: [
        "O/D annulus",
        "Internal teeth carry overdrive output to the main train.",
      ],
      c0: [
        "C0 · O/D direct clutch",
        "Locks the overdrive members together in direct operation.",
      ],
      b0: ["B0 · O/D brake", "Holds the sun for the overdrive ratio."],
      f0: [
        "F0 · O/D one-way clutch",
        "Freewheels in one direction and connects sun and carrier in the other.",
      ],
      c1: [
        "C1 · Front clutch",
        "Feeds the intermediate shaft in forward ranges.",
      ],
      c2: [
        "C2 · Rear clutch",
        "Connects input to the main sun member for direct or reverse.",
      ],
      intermediate: [
        "Intermediate shaft",
        "Links the front clutch to the front planetary ring.",
      ],
      shared: [
        "Front and rear sun gears",
        "Different gear diameters on a common reaction member.",
      ],
      frontRing: ["Front ring gear", "Receives forward clutch drive."],
      front: [
        "Front planets and carrier",
        "Combines the front ring and sun inputs.",
      ],
      back: [
        "Rear planets and carrier",
        "Reaction member in first and reverse.",
      ],
      backRing: [
        "Rear ring gear",
        "Transfers rear planetary torque to the output.",
      ],
      b2: ["B2 · Second brake", "Holds the common sun member in second."],
      b3: [
        "B3 · First and reverse brake",
        "Restrains the rear carrier for reverse and manual low.",
      ],
      f2: [
        "F2 · No. 2 one-way clutch",
        "Rear carrier reaction during first-gear drive. Allows overrun.",
      ],
      output: [
        "Output shaft",
        "Transmits planetary output to the transfer input.",
      ],
      case: [
        "Transmission casing",
        "Sectioned housing locates drums, shafts and hydraulic passages.",
      ],
      valve: [
        "Valve body and spools",
        "Routes line pressure to the apply circuits. Channels are illustrative.",
      ],
      frontBody: [
        "Front upper valve body",
        "Separate casting containing spool bores. Check control generation before comparing internal components.",
      ],
      rearBody: [
        "Rear upper valve body",
        "Rear casting above the separator stack. Preserve the position of each spring and plug.",
      ],
      lowerBody: [
        "Lower valve body",
        "Supports the lower hydraulic bores and the strainer interface.",
      ],
      separator: [
        "Separator plate and gaskets",
        "Port alignment and gasket order depend on the valve body revision. No check-ball placement is implied by this cutaway.",
      ],
      manualValve: [
        "Manual selector valve",
        "Selects a range. Its position stays in D through automatic upshifts. Detent spacing and location in the cutaway are symbolic. See ATH021F, diagram 2, item 34 and RM184E AT-32.",
      ],
      spools: [
        "Valve spools and springs",
        "Illustrative land and spring arrangement. Keep bores, retainers and calibration parts matched.",
      ],
      setBolts: [
        "Valve body set bolts and washers",
        "Join the valve body sections. Use the matching lettered diagram for locations. Keep separate from the case fasteners.",
      ],
      bodyBolts: [
        "Valve body to case bolts",
        "Clamp the hydraulic assembly to the transmission case. Retain original locations and check manual valve engagement.",
      ],
      pickupSeal: [
        "Strainer gasket",
        "Seals the oil pickup interface at the lower body. Confirm revision before ordering.",
      ],
      pickupBolts: [
        "Strainer bolts",
        "Secure pickup and gasket to the lower body. Different bolt sizes have separate service evidence.",
      ],
      panSeal: [
        "Oil pan gasket",
        "Seals the pan flange to the case. Separate from the drain gasket.",
      ],
      panBolts: [
        "Pan flange bolts",
        "Fasten the pan flange to the transmission case.",
      ],
      drain: [
        "Drain plug and gasket",
        "Independent sealing joint at the oil pan.",
      ],
      governor: [
        "Hydraulic governor",
        "Develops a road-speed-dependent pressure signal on this version.",
      ],
      cable: [
        "Throttle cable and cam",
        "Mechanical load signal on this hydraulic control layout.",
      ],
      gaskets: [
        "Centre support apply seals",
        "Seal the valve body feeds at the case.",
      ],
      strainer: ["ATF strainer", "Intercepts debris at the fluid pickup."],
      pan: [
        "Oil pan and magnets",
        "Fluid reservoir. Keep the character of captured debris in the inspection record.",
      ],
      sender: [
        "ATF temperature sensor",
        "Union-mounted sender for the temperature warning circuit.",
      ],
    },
  },
  transfer: {
    name: "Transfer case",
    scope:
      "Choose HF2A full-time or HF1A part-time. Only HF2A has a centre differential here. Confirm any viscous coupling, conversion, PTO or later extension separately.",
    refs: [
      "TF-2",
      "TF-4",
      "TF-12",
      "TF-16",
      "TF-20",
      "TF-29",
      "TF-33",
      "TF-49",
      "TF-63",
      "TF-65",
      "TF-71",
      "TF-59",
      "TF-75",
      "TF-78",
    ],
    parts: {
      case: [
        "Split transfer housing",
        "Sectioned aluminium case supporting the input, idler and output axes.",
      ],
      input: [
        "Transfer input shaft",
        "Receives the transmission output through a spline.",
      ],
      bearings: ["Input ball bearings", "Locate both ends of the input train."],
      inputGear: ["Input gear", "Feeds the idler on the offset shaft."],
      pto: [
        "Optional PTO drive gear",
        "Power take-off equipment requires its own matching cover and drive.",
      ],
      idler: [
        "Idler gear",
        "Intermediate reduction member between input and range train.",
      ],
      tapers: ["Idler taper rollers", "Opposed cones support helical thrust."],
      idlerLow: [
        "HF2A · Idler low gear",
        "Low ratio gear on its own needle cage on the idler.",
      ],
      lowSleeve: [
        "HF2A · Idler sleeve",
        "Links the idler low gear in the low range path.",
      ],
      high: ["High-speed output gear", "Runs free on rollers until selected."],
      needles: ["High gear needle cage", "Supports the gear on its journal."],
      sync: [
        "High-range synchro ring",
        "Equalises speed at the high gear dogs.",
      ],
      hub: ["High and low clutch hub", "Supports the sliding range sleeve."],
      range: [
        "Range sleeve and keys",
        "Connect the selected high or low path. Transfer neutral interrupts wheel restraint even in Park.",
      ],
      rangeFork: ["Range fork and detent", "Holds the selected rail position."],
      carrier: [
        "HF2A · Centre differential case",
        "Transmits selected drive to the differential pinion shaft.",
      ],
      spider: [
        "HF2A · Pinions and cross shaft",
        "Allow difference in front and rear output speeds.",
      ],
      frontSide: ["HF2A · Front side gear", "Drives the forward output."],
      rearSide: [
        "HF2A · Rear side gear",
        "Supplies the rear shaft while allowing differential action.",
      ],
      centre: [
        "HF2A · Centre lock sleeve",
        "Bridges the differential and front drive to constrain speed difference.",
      ],
      low: [
        "HF1A · Low output gear",
        "Part-time low gear runs on the output shaft. This arrangement has no centre differential.",
      ],
      solid: [
        "HF1A · Output shaft",
        "Carries range drive directly to the rear.",
      ],
      dog: [
        "HF1A · 2WD / 4WD sleeve",
        "Connects the front output to the main output for four-wheel drive.",
      ],
      selector: [
        "No. 2 fork and shaft",
        "Moves the centre lock or the front drive coupling according to transfer type.",
      ],
      driveHub: [
        "Front drive clutch hub",
        "Splined hub at the front extension.",
      ],
      front: ["Front output and flange", "Feeds the front propeller shaft."],
      rear: ["Rear output and flange", "Feeds the rear propeller shaft."],
      frontHousing: [
        "Front extension housing",
        "Carries the forward output and its seal. Confirm the coupling arrangement at this end.",
      ],
      rearHousing: [
        "Rear extension housing",
        "Carries the rear output and oil pump. Verify extension type and speedometer drive.",
      ],
      pumpCover: [
        "Oil pump cover and fasteners",
        "Retains the rotor set against the rear extension housing. Keep the cover and pump faces matched.",
      ],
      snapRings: [
        "Input retaining rings",
        "Seat in the input bearing and shaft grooves. Select only after checking the applicable groove and clearance.",
      ],
      seals: ["Extension oil seals", "Retain oil at both flanges."],
      pump: [
        "Rear extension oil pump",
        "Rotor set driven at the rear output circulates transfer oil.",
      ],
      relief: [
        "Relief ball, spring and seat",
        "Pressure control in the rear extension.",
      ],
      strainer: ["Transfer strainer", "Screens oil in the case."],
      speed: [
        "Speedometer drive gear",
        "Transfers rotation to the speedometer drive.",
      ],
    },
  },
  rearDiff: {
    name: "Rear differential",
    scope:
      "Compare two-pinion open, clutch LSD and four-pinion factory locker. Verify the axle code, crown wheel markings and actual carrier. Ratio, bearing setup and shaft details depend on the build.",
    refs: [
      "SA-97",
      "SA-101",
      "SA-102",
      "SA-103",
      "SA-118",
      "SA-121",
      "SA-124",
      "SA-126",
      "SA-129",
      "SA-131",
    ],
    parts: {
      housing: [
        "Differential carrier",
        "Removable housing supports the pinion and differential case.",
      ],
      nut: [
        "Pinion nut and washer",
        "Retain the companion flange on the splines.",
      ],
      flange: ["Companion flange", "Receives propeller shaft torque."],
      seal: ["Deflector and oil seal", "Seal against the flange journal."],
      front: ["Front pinion bearing", "Supports the nose nearest the flange."],
      spacer: [
        "Pinion bearing spacer",
        "Separates the opposed cones. Recheck preload after any disturbance.",
      ],
      rear: [
        "Rear pinion bearing",
        "Inner tapered rollers carry the head load.",
      ],
      depth: [
        "Pinion depth washer",
        "Sets pinion head position relative to the ring centreline.",
      ],
      pinion: [
        "Hypoid drive pinion",
        "Matched with the ring gear. Verify both axle ratios before four-wheel drive.",
      ],
      ring: [
        "Crown wheel",
        "Changes drive direction through the offset hypoid mesh.",
      ],
      bolts: [
        "Ring gear bolts",
        "Clamp the crown wheel to the clean case flange.",
      ],
      case: [
        "Differential case",
        "Windowed cutaway. Case shape and fastening vary with internal package.",
      ],
      cones: ["Side bearing cones", "Carry case load to the outer races."],
      cups: ["Side bearing races", "Seat in the split carrier saddles."],
      caps: ["Bearing caps", "Match each cap to its original carrier saddle."],
      adjust: [
        "Threaded adjusters and locks",
        "Set case position and side preload on two-pinion and LSD layouts.",
      ],
      plates: [
        "Locker plate washers",
        "Selective side washers position the four-pinion locking case.",
      ],
      shaft: [
        "Open · Pinion shaft and pin",
        "Single cross shaft locates the two open differential pinions.",
      ],
      cross: [
        "Locker · Pinion shafts",
        "Crossed support for four pinions in the locking case.",
      ],
      spiders: [
        "Differential pinions",
        "Transfer torque to both side gears and permit unequal wheel speeds.",
      ],
      extra: [
        "Locker · Second pinion pair",
        "Additional pair for the four-pinion locking case.",
      ],
      left: ["Left side gear", "Splined left axle take-off."],
      right: ["Right side gear", "Splined right axle take-off."],
      washers: [
        "Side gear thrust washers",
        "Separate loaded faces. The LSD uses a repeating stack.",
      ],
      axle: [
        "Rear axle shafts",
        "Transmit side gear torque. Check full or semi-floating outer hardware separately.",
      ],
      lsdSpider: [
        "LSD · Spider",
        "Carries the pinion set and locates the spring retainers.",
      ],
      clutches: [
        "LSD · Clutch plates",
        "Alternating friction stack resists speed difference without a locking motor.",
      ],
      springs: [
        "LSD · Springs and retainers",
        "Supply initial separating load between the side gears.",
      ],
      shims: [
        "LSD · Adjusting shims",
        "Select stack fit separately on each side.",
      ],
      sleeve: [
        "Locker · Dog sleeve",
        "Couples the axle shaft to the rotating differential case when fully engaged.",
      ],
      fork: ["Locker · Shift fork", "Locates the dog sleeve in its groove."],
    },
  },
  locks: {
    name: "Lock controls",
    scope:
      "Factory motor-shift and axle-lock circuits shown by function. The transfer circuit is separate. Confirm switch positions, harness and actuators. Aftermarket lockers require their own diagrams.",
    refs: [
      "TF-4",
      "TF-49",
      "TF-89",
      "TF-90",
      "TF-91",
      "SA-133",
      "SA-134",
      "SA-135",
      "SA-136",
      "SA-141",
      "SA-144",
    ],
    parts: {
      button: [
        "Centre lock switch",
        "Requests centre locking on the full-time motor-shift system.",
      ],
      range: [
        "Low range signal",
        "The documented HF2A circuit can request locking in low range.",
      ],
      relay: [
        "Centre lock control relay",
        "Controls the transfer motor independently of the axle lock ECU.",
      ],
      motor: [
        "Transfer motor actuator",
        "Moves the centre lock selector on the full-time system.",
      ],
      position: [
        "Transfer position switch",
        "Confirms centre lock on HF2A or 4WD selection on HF1A.",
      ],
      knob: [
        "Axle lock selector",
        "Requests rear lock or both locks where equipped. Read the actual switch legend.",
      ],
      ecu: [
        "4WD control ECU",
        "Evaluates selector, vehicle speed and transfer state before commanding axle actuators.",
      ],
      speed: [
        "Vehicle speed input",
        "An interlock input. A missing speed signal can mimic actuator trouble.",
      ],
      loom: [
        "Actuator harness",
        "Separate motor feeds and feedback circuits. Check connector orientation against the diagram.",
      ],
      rear: [
        "Rear actuator motor",
        "Drives the rear fork shaft through its reduction housing.",
      ],
      shaft: [
        "Rear fork shaft and bolt",
        "Secures fork movement to actuator travel.",
      ],
      cover: ["Rear access cover", "Seals the fork shaft attachment opening."],
      guard: [
        "Rear actuator protector",
        "Guards the external motor against impact.",
      ],
      tube: [
        "Rear breather tube",
        "Vent route above the actuator. Inspect for kinks and contamination.",
      ],
      rearSwitch: [
        "Rear indicator switch",
        "Reports position at the rear differential independently of the motor command.",
      ],
      front: [
        "Front actuator",
        "Front motor and mounting assembly for a locking front carrier.",
      ],
      pinion: [
        "Front actuator drive gear",
        "Transfers actuator movement to the front shift mechanism.",
      ],
      frontSwitch: [
        "Front indicator switch",
        "Reports front lock travel on equipped axles.",
      ],
      lamps: [
        "Position indicators",
        "A flashing request can mean incomplete mesh or an unmet interlock. Verify feedback before diagnosing a motor.",
      ],
    },
  },
} satisfies Record<
  string,
  {
    name: string;
    scope: string;
    refs: string[];
    parts: Record<string, [string, string]>;
  }
>;
type Pair = (
  from: string,
  relation: string,
  to: string,
  inverse: string,
) => void;
export function linkDriveline(pair: Pair) {
  pair("manual.case", "Details", "gearbox.case", "Manual layout");
  pair("manual.input", "Enters through", "gearbox.bell", "Surrounds");
  pair("manual.input", "Via clutch from", "bottom.flywheel", "Via clutch to");
  pair("manual.input", "Drives", "manual.counter", "Driven by");
  pair("manual.front", "Supports", "manual.input", "Runs in");
  pair("manual.front", "Seats in", "manual.case", "Holds");
  pair("manual.pilot", "Run inside", "manual.input", "Supports");
  pair("manual.pilot", "Guide", "manual.output", "Runs in");
  pair("manual.output", "Drives", "transfer.input", "Receives manual drive");
  pair("manual.third", "Meshes with", "manual.counter", "Drives");
  pair("manual.third", "Seats", "manual.ring3", "Brakes");
  pair("manual.ring3", "Indexed by", "manual.hub2", "Indexes");
  pair("manual.hub2", "Splined to", "manual.output", "Carries");
  pair("manual.hub2", "Couples in fourth", "manual.input", "Coupled by");
  pair("manual.hub2", "Moved by", "manual.forks", "Select");
  pair("manual.fourth", "Brakes", "manual.input", "Cones against");
  pair("manual.fourth", "Indexes to", "manual.hub2", "Indexes");
  pair("manual.second", "Meshes with", "manual.counter", "Drives");
  pair("manual.second", "Seats", "manual.ring2", "Brakes");
  pair("manual.ring2", "Located by", "manual.hub1", "Indexes");
  pair("manual.hub1", "Splined to", "manual.output", "Carries");
  pair("manual.hub1", "Locates", "manual.keys", "Slide in");
  pair("manual.sleeve1", "Slides on", "manual.hub1", "Guides");
  pair("manual.sleeve1", "Moved by", "manual.forks", "Select");
  pair("manual.sleeve1", "Loaded by", "manual.keys", "Centre");
  pair("manual.keys", "Index", "manual.ring1", "Indexed by");
  pair("manual.keys", "Index", "manual.ring2", "Indexed by");
  pair("manual.ring1", "Brakes", "manual.first", "Seats");
  pair("manual.ring1", "Located by", "manual.hub1", "Indexes");
  pair("manual.first", "Meshes with", "manual.counter", "Drives");
  pair("manual.first", "Runs on", "manual.needles", "Support");
  pair("manual.needles", "Run on", "manual.output", "Supports");
  pair("manual.needles", "Support", "manual.second", "Runs on");
  pair("manual.needles", "Support", "manual.third", "Runs on");
  pair("manual.needles", "Support", "manual.fifth", "Runs on");
  pair("manual.plate", "Bolts to", "manual.case", "Joins");
  pair("manual.plate", "Retains", "manual.rear", "Seats in");
  pair("manual.plate", "Locates", "manual.lays", "Seat in");
  pair("manual.rear", "Supports", "manual.output", "Runs in");
  pair("manual.fifth", "Meshes with", "manual.counter", "Drives");
  pair("manual.fifth", "Seats", "manual.ring5", "Brakes");
  pair("manual.ring5", "Indexes to", "manual.hub3", "Indexes");
  pair("manual.hub3", "Splined to", "manual.output", "Carries");
  pair("manual.hub3", "Moved by", "manual.forks", "Select");
  pair("manual.counter", "Runs in", "manual.lays", "Support");
  pair("manual.lays", "Seat in", "manual.case", "Supports");
  pair("manual.reverse", "Selected by", "manual.hub4", "Engages");
  pair("manual.reverse", "Drives", "manual.idler", "Driven by");
  pair("manual.hub4", "Couples to", "manual.counter", "Carries");
  pair("manual.hub4", "Moved by", "manual.forks", "Select");
  pair("manual.idler", "Located by", "manual.plate", "Supports");
  pair("manual.idler", "Reverses", "manual.output", "Reversed by");
  pair("manual.forks", "Held by", "manual.detent", "Locates");
  pair("manual.forks", "Guided by", "manual.case", "Guides");
  pair("manual.pump", "Lubricates", "manual.case", "Houses");
  pair("automatic.converter", "Bolts to", "bottom.plate", "Turns");
  pair("automatic.converter", "Housed in", "gearbox.bell", "Surrounds");
  pair("automatic.converter", "Turns", "automatic.pump", "Driven by");
  pair(
    "automatic.converter",
    "Fluid drives",
    "automatic.turbine",
    "Receives flow from",
  );
  pair(
    "automatic.stator",
    "Redirects return from",
    "automatic.turbine",
    "Returns through",
  );
  pair("automatic.turbine", "Turns", "automatic.input", "Driven by");
  pair("automatic.lockup", "Clamps to", "automatic.converter", "Locked by");
  pair("automatic.lockup", "Couples to", "automatic.input", "Coupled by");
  pair("automatic.pump", "Draws through", "automatic.strainer", "Feeds");
  pair(
    "automatic.valve",
    "Contains",
    "automatic.manualValve",
    "Selects range in",
  );
  pair(
    "automatic.valve",
    "Switches flow with",
    "automatic.spools",
    "Control flow in",
  );
  pair("automatic.pump", "Supplies", "automatic.valve", "Fed by");
  pair("automatic.input", "Turns", "automatic.od", "Driven by");
  pair("automatic.od", "Mesh with", "automatic.sun", "Meshes with");
  pair("automatic.od", "Drive", "automatic.annulus", "Driven by");
  pair("automatic.sun", "Held by", "automatic.b0", "Holds");
  pair("automatic.sun", "Coupled by", "automatic.c0", "Couples");
  pair("automatic.sun", "Restrained by", "automatic.f0", "Acts on");
  pair("automatic.annulus", "Feeds", "automatic.c1", "Driven by");
  pair("automatic.annulus", "Feeds", "automatic.c2", "Driven by");
  pair("automatic.c0", "Couples", "automatic.od", "Coupled by");
  pair("automatic.c0", "Applied by", "automatic.valve", "Applies");
  pair("automatic.b0", "Reacts against", "automatic.case", "Anchors");
  pair("automatic.b0", "Applied by", "automatic.valve", "Applies");
  pair("automatic.f0", "Acts on", "automatic.od", "Restrained by");
  pair("automatic.c1", "Drives", "automatic.intermediate", "Driven by");
  pair("automatic.c1", "Applied by", "automatic.valve", "Applies");
  pair("automatic.c2", "Drives", "automatic.shared", "Driven by");
  pair("automatic.c2", "Applied by", "automatic.valve", "Applies");
  pair("automatic.intermediate", "Drives", "automatic.frontRing", "Driven by");
  pair("automatic.shared", "Mesh with", "automatic.front", "Mesh with");
  pair("automatic.shared", "Mesh with", "automatic.back", "Mesh with");
  pair("automatic.frontRing", "Meshes with", "automatic.front", "Mesh with");
  pair("automatic.front", "Turns", "automatic.output", "Driven by");
  pair("automatic.back", "Mesh with", "automatic.backRing", "Meshes with");
  pair("automatic.back", "Held by", "automatic.b3", "Holds");
  pair("automatic.back", "Restrained by", "automatic.f2", "Acts on");
  pair("automatic.backRing", "Drives", "automatic.output", "Driven by");
  pair("automatic.b2", "Holds", "automatic.shared", "Held by");
  pair("automatic.b2", "Applied by", "automatic.valve", "Applies");
  pair("automatic.b3", "Applied by", "automatic.valve", "Applies");
  pair("automatic.f2", "Reacts against", "automatic.case", "Anchors");
  pair(
    "automatic.output",
    "Drives",
    "transfer.input",
    "Receives automatic drive",
  );
  pair("automatic.case", "Details", "gearbox.case", "Automatic layout");
  pair("automatic.case", "Locates", "automatic.pump", "Seats in");
  pair("automatic.case", "Feeds through", "automatic.valve", "Seals against");
  pair("automatic.valve", "Sealed by", "automatic.gaskets", "Seal");
  pair("automatic.valve", "Modulated by", "automatic.cable", "Acts on");
  pair(
    "automatic.valve",
    "Receives speed signal from",
    "automatic.governor",
    "Signals",
  );
  pair("automatic.governor", "Driven by", "automatic.output", "Drives");
  for (const section of ["frontBody", "rearBody", "lowerBody"]) {
    pair("automatic.valve", "Contains", "automatic." + section, "Part of");
    pair("automatic." + section, "Locates", "automatic.spools", "Slide in");
    pair(
      "automatic." + section,
      "Seals against",
      "automatic.separator",
      "Separates",
    );
    pair("automatic.setBolts", "Clamp", "automatic." + section, "Fastened by");
  }
  pair("automatic.bodyBolts", "Secure", "automatic.valve", "Mounted by");
  pair("automatic.bodyBolts", "Thread into", "automatic.case", "Receives");
  pair("automatic.strainer", "Sealed by", "automatic.pickupSeal", "Seals");
  pair("automatic.pickupSeal", "Seats on", "automatic.lowerBody", "Supports");
  pair("automatic.pickupBolts", "Clamp", "automatic.strainer", "Fastened by");
  pair(
    "automatic.pickupBolts",
    "Thread into",
    "automatic.lowerBody",
    "Receives",
  );
  pair("automatic.pan", "Sealed by", "automatic.panSeal", "Seals");
  pair("automatic.panSeal", "Seats against", "automatic.case", "Supports");
  pair("automatic.panBolts", "Clamp", "automatic.pan", "Fastened by");
  pair("automatic.panBolts", "Thread into", "automatic.case", "Receives");
  pair("automatic.pan", "Drains through", "automatic.drain", "Seals");
  pair("automatic.strainer", "Draws from", "automatic.pan", "Supplies");
  pair("automatic.pan", "Seals to", "automatic.case", "Carries");
  pair(
    "automatic.sender",
    "Monitors fluid at",
    "automatic.case",
    "Monitored by",
  );
  pair("transfer.case", "Details", "gearbox.transfer", "Contains");
  pair(
    "manual.first",
    "Coupled in first by",
    "manual.sleeve1",
    "Selects first on",
  );
  pair(
    "manual.second",
    "Coupled in second by",
    "manual.sleeve1",
    "Selects second on",
  );
  pair(
    "manual.third",
    "Coupled in third by",
    "manual.hub2",
    "Selects third on",
  );
  pair(
    "manual.fifth",
    "Coupled in fifth by",
    "manual.hub3",
    "Selects fifth on",
  );
  pair("transfer.input", "Turns", "transfer.inputGear", "Driven by");
  pair("transfer.input", "Runs in", "transfer.bearings", "Support");
  pair("transfer.bearings", "Seat in", "transfer.case", "Supports");
  pair("transfer.inputGear", "Meshes with", "transfer.idler", "Driven by");
  pair("transfer.pto", "Splined to", "transfer.input", "Can drive");
  pair("transfer.idler", "Runs in", "transfer.tapers", "Support");
  pair("transfer.idler", "Drives", "transfer.high", "Driven by");
  pair("transfer.tapers", "Seat in", "transfer.case", "Supports");
  pair("transfer.idlerLow", "Runs on", "transfer.idler", "Carries");
  pair("transfer.idlerLow", "Coupled by", "transfer.lowSleeve", "Selects");
  pair("transfer.lowSleeve", "Slides on", "transfer.idler", "Guides");
  pair("transfer.lowSleeve", "Moved with", "transfer.rangeFork", "Positions");
  pair("transfer.high", "Braked by", "transfer.sync", "Brakes");
  pair("transfer.high", "Runs on", "transfer.needles", "Support");
  pair("transfer.sync", "Indexed by", "transfer.hub", "Indexes");
  pair("transfer.hub", "Guides", "transfer.range", "Slides on");
  pair("transfer.range", "Engages", "transfer.high", "Selected by");
  pair("transfer.range", "Shifted by", "transfer.rangeFork", "Moves");
  pair("transfer.rangeFork", "Guided by", "transfer.case", "Guides");
  pair("transfer.carrier", "Driven by", "transfer.hub", "Turns");
  pair("transfer.carrier", "Carries", "transfer.spider", "Rotates with");
  pair("transfer.carrier", "Low drive from", "transfer.idlerLow", "Drives");
  pair("transfer.spider", "Meshes with", "transfer.frontSide", "Meshes with");
  pair("transfer.spider", "Meshes with", "transfer.rearSide", "Meshes with");
  pair("transfer.frontSide", "Turns", "transfer.front", "Driven by");
  pair("transfer.rearSide", "Turns", "transfer.rear", "Driven by");
  pair("transfer.centre", "Locks to", "transfer.carrier", "Locked by");
  pair("transfer.centre", "Engages", "transfer.driveHub", "Coupled by");
  pair("transfer.centre", "Moved by", "transfer.selector", "Shifts");
  pair("transfer.low", "Driven by", "transfer.idler", "Drives");
  pair("transfer.low", "Selected by", "transfer.range", "Selects");
  pair("transfer.low", "Runs on", "transfer.solid", "Supports");
  pair("transfer.solid", "Driven by", "transfer.hub", "Turns");
  pair("transfer.solid", "Feeds", "transfer.rear", "Driven by");
  pair("transfer.dog", "Locks to", "transfer.solid", "Coupled by");
  pair("transfer.dog", "Engages", "transfer.driveHub", "Coupled by");
  pair("transfer.dog", "Moved by", "transfer.selector", "Shifts");
  pair("transfer.selector", "Guided by", "transfer.case", "Guides");
  pair("transfer.driveHub", "Splined to", "transfer.front", "Carries");
  pair(
    "transfer.front",
    "Via front prop to",
    "frontAxle.flange",
    "Via front prop from",
  );
  pair("transfer.front", "Sealed by", "transfer.seals", "Seal");
  pair("transfer.rear", "Drives", "axles.prop", "Driven by");
  pair("transfer.rear", "Sealed by", "transfer.seals", "Seal");
  for (const side of ["front", "rear"]) {
    const housing = "transfer." + side + "Housing";
    pair(housing, "Supports", "transfer." + side, "Supported by");
    pair(housing, "Bolts to", "transfer.case", "Locates");
    pair(housing, "Houses", "transfer.seals", "Seat in");
  }
  pair("transfer.pumpCover", "Retains", "transfer.pump", "Retained by");
  pair("transfer.pumpCover", "Fastens to", "transfer.rearHousing", "Receives");
  pair("transfer.snapRings", "Locate", "transfer.bearings", "Retained by");
  pair("transfer.snapRings", "Fit", "transfer.input", "Locates");
  pair("transfer.rear", "Turns", "transfer.speed", "Driven by");
  pair("transfer.rear", "Turns", "transfer.pump", "Driven by");
  pair("transfer.seals", "Seat in", "transfer.case", "Houses");
  pair("transfer.pump", "Draws through", "transfer.strainer", "Feeds");
  pair("transfer.pump", "Regulated by", "transfer.relief", "Regulates");
  pair("transfer.strainer", "Draws from", "transfer.case", "Houses");
  pair("rearDiff.housing", "Bolts into", "axles.rear", "Carries");
  pair("rearDiff.housing", "Details", "axles.diff", "Rear layout");
  pair("rearDiff.nut", "Clamps", "rearDiff.flange", "Clamped by");
  pair("rearDiff.flange", "Driven by", "axles.prop", "Drives");
  pair("rearDiff.flange", "Turns", "rearDiff.pinion", "Driven by");
  pair("rearDiff.seal", "Run on", "rearDiff.flange", "Sealed by");
  pair("rearDiff.seal", "Seat in", "rearDiff.housing", "Houses");
  pair("rearDiff.front", "Supports", "rearDiff.pinion", "Runs in");
  pair("rearDiff.front", "Seats in", "rearDiff.housing", "Holds");
  pair("rearDiff.spacer", "Spaces", "rearDiff.front", "Spaced by");
  pair("rearDiff.spacer", "Spaces", "rearDiff.rear", "Spaced by");
  pair("rearDiff.rear", "Supports", "rearDiff.pinion", "Runs in");
  pair("rearDiff.rear", "Seats in", "rearDiff.housing", "Holds");
  pair("rearDiff.depth", "Positions", "rearDiff.rear", "Positioned by");
  pair("rearDiff.pinion", "Drives", "rearDiff.ring", "Driven by");
  pair(
    "rearDiff.pinion",
    "Check ratio against",
    "frontAxle.pinion",
    "Check ratio against",
  );
  pair("rearDiff.ring", "Turns", "rearDiff.case", "Driven by");
  pair("rearDiff.ring", "Retained by", "rearDiff.bolts", "Fasten");
  pair("rearDiff.bolts", "Thread into", "rearDiff.case", "Receives");
  pair("rearDiff.case", "Runs in", "rearDiff.cones", "Support");
  pair("rearDiff.cones", "Run in", "rearDiff.cups", "Support");
  pair("rearDiff.cups", "Held by", "rearDiff.caps", "Retain");
  pair("rearDiff.cups", "Seat in", "rearDiff.housing", "Supports");
  pair("rearDiff.caps", "Bolt to", "rearDiff.housing", "Locates");
  pair("rearDiff.adjust", "Position", "rearDiff.cups", "Positioned by");
  pair("rearDiff.plates", "Position", "rearDiff.cups", "Positioned by");
  pair("rearDiff.shaft", "Located by", "rearDiff.case", "Carries");
  pair("rearDiff.shaft", "Supports", "rearDiff.spiders", "Run on");
  pair("rearDiff.cross", "Located by", "rearDiff.case", "Carries");
  pair("rearDiff.cross", "Support", "rearDiff.spiders", "Run on");
  pair("rearDiff.cross", "Support", "rearDiff.extra", "Run on");
  pair("rearDiff.spiders", "Mesh with", "rearDiff.left", "Meshes with");
  pair("rearDiff.spiders", "Mesh with", "rearDiff.right", "Meshes with");
  pair("rearDiff.extra", "Mesh with", "rearDiff.left", "Meshes with");
  pair("rearDiff.extra", "Mesh with", "rearDiff.right", "Meshes with");
  pair("rearDiff.left", "Drives", "rearDiff.axle", "Driven by");
  pair("rearDiff.left", "Bears on", "rearDiff.washers", "Support");
  pair("rearDiff.right", "Drives", "rearDiff.axle", "Driven by");
  pair("rearDiff.right", "Bears on", "rearDiff.washers", "Support");
  pair("rearDiff.washers", "React against", "rearDiff.case", "Supports");
  pair("rearDiff.axle", "Run inside", "axles.rear", "Houses");
  pair("rearDiff.lsdSpider", "Driven by", "rearDiff.case", "Turns");
  pair("rearDiff.lsdSpider", "Supports", "rearDiff.spiders", "Run on");
  pair("rearDiff.clutches", "Alternate with", "rearDiff.washers", "Separate");
  pair("rearDiff.clutches", "Bias", "rearDiff.left", "Biased by");
  pair("rearDiff.clutches", "Bias", "rearDiff.right", "Biased by");
  pair("rearDiff.springs", "Located in", "rearDiff.lsdSpider", "Houses");
  pair("rearDiff.springs", "Preload", "rearDiff.clutches", "Loaded by");
  pair("rearDiff.shims", "Position", "rearDiff.clutches", "Positioned by");
  pair("rearDiff.sleeve", "Locks to", "rearDiff.case", "Locked by");
  pair("rearDiff.sleeve", "Splined to", "rearDiff.axle", "Carries");
  pair("rearDiff.sleeve", "Shifted by", "rearDiff.fork", "Moves");
  pair("rearDiff.fork", "Guided in", "rearDiff.housing", "Houses");
  pair("locks.button", "Requests", "locks.relay", "Commanded by");
  pair("locks.range", "Senses", "transfer.rangeFork", "Positions");
  pair("locks.range", "Signals", "locks.relay", "Triggered by");
  pair("locks.relay", "Commands", "locks.motor", "Driven by");
  pair("locks.motor", "Moves", "transfer.selector", "Moved by");
  pair("locks.position", "Senses", "transfer.selector", "Indicated by");
  pair("locks.position", "Enables", "locks.ecu", "Checks");
  pair("locks.position", "Signals", "locks.lamps", "Indicate");
  pair("locks.knob", "Requests", "locks.ecu", "Commanded by");
  pair("locks.ecu", "Connects through", "locks.loom", "Links");
  pair("locks.speed", "Signals", "locks.ecu", "Monitors");
  pair("locks.speed", "Trace drive to", "transfer.speed", "Speed source for");
  pair("locks.rear", "Powered through", "locks.loom", "Feeds");
  pair("locks.rear", "Moves", "locks.shaft", "Driven by");
  pair("locks.shaft", "Moves", "rearDiff.fork", "Driven by");
  pair("locks.cover", "Encloses", "locks.shaft", "Behind");
  pair("locks.guard", "Shields", "locks.rear", "Guarded by");
  pair("locks.tube", "Vents", "locks.rear", "Vented by");
  pair("locks.rearSwitch", "Senses", "rearDiff.fork", "Indicated by");
  pair("locks.rearSwitch", "Signals", "locks.lamps", "Indicate");
  pair("locks.front", "Details", "frontAxle.actuator", "Control path");
  pair("locks.front", "Powered through", "locks.loom", "Feeds");
  pair("locks.pinion", "Driven by", "locks.front", "Drives");
  pair("locks.pinion", "Shifts via fork", "frontAxle.sleeve", "Shifted by");
  pair("locks.frontSwitch", "Senses", "frontAxle.sleeve", "Indicated by");
  pair("locks.frontSwitch", "Signals", "locks.lamps", "Indicate");
}

// Functional groups for the two engine drives and the solid front axle.
// Links describe mating surfaces, power transmission and fluid flow.
const pistons: Record<string, [string, string]> = {};
for (let n = 1; n <= 6; n++)
  pistons["piston" + n] = [
    "No. " + n + " piston",
    "Direct-injection bowl and skirt for cylinder " +
      n +
      ". Follow this cylinder to its valves and injection line.",
  ];
export const mechanicalGroups = {
  bottom: {
    name: "Engine bottom end",
    scope:
      "Six throws in three pairs, seven mains and a common bearing cap. Isolate a cylinder to unpack its ring pack and rod. Rear drive options depend on gearbox.",
    refs: ["EM-84", "EM-91", "EM-104", "EM-109"],
    parts: {
      ...pistons,
      block: [
        "Cylinder block & bores",
        "Guides each piston and locates the upper main shells.",
      ],
      crank: [
        "Crankshaft & webs",
        "Joins six offset crankpins to seven main journals. Throws 1 and 6, 2 and 5, 3 and 4 move in pairs.",
      ],
      upper: [
        "Upper main shells",
        "Grooved halves distribute oil from the block to the main journals.",
      ],
      lower: [
        "Lower main shells",
        "The lower halves carry load into the common bearing cap.",
      ],
      thrust: [
        "No. 4 thrust washers",
        "Limit axial movement on both faces of the fourth main journal.",
      ],
      bridge: [
        "Main bearing cap",
        "One lower casting carries the seven main bearing positions. Keep its orientation with the block.",
      ],
      bolts: [
        "Main cap bolts",
        "Clamp the common cap. Check condition and the applicable tightening procedure independently.",
      ],
      rear: [
        "Rear seal retainer",
        "Supports the crank seal concentric with the rear flange.",
      ],
      seal: [
        "Rear crank seal",
        "Separates engine oil from the bell housing. Check the sealing surface and leak origin.",
      ],
      flywheel: [
        "Flywheel · manual",
        "Stores energy and carries the clutch friction surface on a manual transmission.",
      ],
      plate: [
        "Drive plate · automatic",
        "Connects the crank flange to the torque converter on an automatic transmission.",
      ],
      topRing: [
        "First compression rings",
        "Seal combustion gas at the upper groove. Each ring belongs to its own bore.",
      ],
      second: [
        "Second compression rings",
        "Back up gas sealing and help control oil below the first groove.",
      ],
      oilRing: [
        "Oil rings & expanders",
        "Meter oil on the cylinder wall and return excess through the piston.",
      ],
      pin: [
        "Piston pins",
        "Hollow pins pivot in the rod small ends and transfer combustion load.",
      ],
      clips: [
        "Pin snap rings",
        "Retain each pin axially within its piston bosses.",
      ],
      bush: [
        "Small-end bushes",
        "Support the piston pin in each rod. Compare matched diameters.",
      ],
      rod: [
        "Connecting rods",
        "Link each pin to its crankpin. Keep rods, caps and shells identified by cylinder.",
      ],
      bearing: [
        "Big-end shells",
        "Paired shells run on the corresponding crankpin and receive oil through the crank.",
      ],
      cap: [
        "Rod caps",
        "Complete the big-end bore with the original rod. Maintain orientation.",
      ],
      rodBolts: [
        "Rod bolts",
        "Clamp the split big end. Check for reduced diameter at the specified section.",
      ],
    },
  },
  timing: {
    name: "Timing gears & belt",
    scope:
      "Two linked drives. Follow the crank gear through the idler to the injection pump, then the belt up to the cam. Tooth counts and positions are illustrative. Never time the engine from this model.",
    refs: ["EM-32", "EM-42", "EM-50", "EM-40"],
    parts: {
      case: [
        "Timing gear case",
        "Carries the oil pump and supports the front drive components.",
      ],
      crankGear: [
        "Crankshaft timing gear",
        "Transfers crank rotation to the gear idler.",
      ],
      key: [
        "Crank gear key",
        "Indexes the timing gear to the nose of the crank.",
      ],
      idler: [
        "Timing idler gear",
        "Relays crank rotation to the injection pump gear. Check both meshes.",
      ],
      shaft: ["Idler shaft", "Supports the idler bore on a film of oil."],
      thrust: ["Idler thrust plate", "Locates the gear axially on its shaft."],
      pumpGear: [
        "Injection pump drive gear",
        "Drives the rotary pump and lower timing pulley on the same axis.",
      ],
      pumpBearing: [
        "Pump gear bearing",
        "Supports the injection pump drive gear in the front case.",
      ],
      cover: [
        "Timing gear cover",
        "Separates the oil-wet gear train from the dry belt.",
      ],
      frontSeal: [
        "Front crank seal",
        "Retains oil around the crank nose at the front cover.",
      ],
      pumpSeal: [
        "Pump drive seal",
        "Keeps oil away from the lower belt pulley.",
      ],
      lower: [
        "No. 2 timing pulley",
        "Lower toothed pulley turns with the pump drive. It is separate from the accessory pulley.",
      ],
      upper: [
        "No. 1 timing pulley",
        "Upper timing pulley indexes the camshaft.",
      ],
      belt: [
        "Toothed timing belt",
        "Synchronises the upper cam pulley with the lower pump drive pulley.",
      ],
      roller: [
        "Belt idler pulley",
        "Applies tension to the belt span via the pivot and spring. Check the idler revision against build month.",
      ],
      spring: [
        "Idler tension spring",
        "Establishes tension through the idler mechanism during adjustment.",
      ],
      shield: [
        "Belt cover & gasket",
        "Excludes grit and debris from the dry belt path.",
      ],
      damper: [
        "Crank accessory pulley",
        "Drives the external belts. Verify the pulley configuration before selection.",
      ],
      pumpDrive: [
        "Oil pump drive shaft gear",
        "Separate gear keyed to the crank nose ahead of the crank timing gear.",
      ],
      oilGear: [
        "Oil pump gear",
        "Drives the inner pump rotor through the front case.",
      ],
    },
  },
  oil: {
    name: "Lubrication system",
    scope:
      "Follow the suction path, trochoid pump, cooler and full-flow filter to the main gallery. The 80 Series sump profile and the oil passages are simplified.",
    refs: ["LU-2", "LU-8", "LU-15", "LU-20"],
    parts: {
      pan: [
        "Oil pan",
        "Collects gravity return oil below the engine. Confirm the deep section and pickup together.",
      ],
      plug: ["Drain plug & washer", "Seal the drain opening in the deep sump."],
      pickup: [
        "Strainer & suction pipe",
        "Screens oil drawn from the deep section of the pan. Verify the pickup revision by build date.",
      ],
      gasket: [
        "Pickup flange gasket",
        "Seals the suction joint against air entry.",
      ],
      housing: [
        "Pump body & cover",
        "Forms the rotor recess in the front timing case.",
      ],
      drive: [
        "Drive rotor",
        "Driven through the oil pump gear pair, the lobed rotor moves the outer rotor.",
      ],
      outer: [
        "Driven rotor",
        "Off-centre internal lobes vary the chamber volume to move oil.",
      ],
      relief: [
        "Pump relief plunger",
        "Diverts excess pump output toward the inlet when pressure rises.",
      ],
      spring: [
        "Regulator spring & plug",
        "Hold the pump plunger closed until pressure overcomes spring force.",
      ],
      cooler: [
        "Oil cooler core",
        "Exchanges heat between engine oil and coolant.",
      ],
      cover: [
        "Cooler cover & gasket",
        "Closes the core recess and supports the filter connection.",
      ],
      bypass: [
        "Cooler relief valve",
        "Provides an alternate oil path at the cooler. Distinguish it from the pump regulator.",
      ],
      check: [
        "Cover check valve",
        "Controls flow at the cooler cover. Keep separate from the piston jet valves.",
      ],
      filter: [
        "Spin-on oil filter",
        "Routes oil through a full-flow paper element.",
      ],
      media: [
        "Pleated oil element",
        "Traps particles before oil enters the main feed.",
      ],
      gallery: [
        "Main oil gallery",
        "Distributes pressurised oil through internal drillings. Routing is schematic.",
      ],
      sender: [
        "Oil pressure sender",
        "Senses pressure at the test port. A warning needs independent pressure confirmation.",
      ],
      jetValve: [
        "Oil jet check valves",
        "Open the piston cooling feeds when gallery pressure permits.",
      ],
      jets: [
        "Piston cooling jets",
        "Six directed jets deliver oil beneath the piston crowns.",
      ],
      stick: [
        "Dipstick & guide",
        "Provide a level reference for the fitted sump and guide configuration.",
      ],
      filterValve: [
        "Filter bypass",
        "Allows flow around obstructed media. Bypassed oil can carry particles to the bearings.",
      ],
    },
  },
  frontAxle: {
    name: "Front axle & differential",
    scope:
      "Beam axle and removable differential carrier. The open two-pinion and locking four-pinion layouts are alternatives. Confirm the actual carrier before comparing parts.",
    refs: ["SA-38", "SA-41", "SA-42", "SA-62", "SA-64"],
    parts: {
      slinger: [
        "Pinion oil slinger",
        "Diverts oil at the pinion nose. Separate from the lip seal.",
      ],
      deflector: [
        "Flange dust deflector",
        "Shields the outer lip at the companion flange.",
      ],
      flangeNut: [
        "Pinion flange nut",
        "Retains the flange on the drive pinion. Preload is a separate measurement.",
      ],
      depthWasher: [
        "Pinion depth washer",
        "Locates the pinion relative to the ring gear. Keep the bearing and washer positions distinct.",
      ],
      ringBolts: [
        "Ring gear bolts",
        "Clamp the ring gear to the case through the flange.",
      ],
      adjustLock: [
        "Bearing adjuster locks",
        "Restrain the adjusters after bearing and mesh checks.",
      ],
      pinShaft: [
        "Differential pinion shaft",
        "Carries the opposed pinion gears across the carrier axis.",
      ],
      pinWashers: [
        "Pinion thrust washers",
        "Back the internal differential pinions against the case.",
      ],
      sideWashers: [
        "Side gear thrust washers",
        "Seat behind the side gears. Compare side-gear play separately from the final drive.",
      ],
      leftGear: [
        "LH side gear teeth",
        "The left bevel drives the splined centre of the left inner shaft.",
      ],
      rightGear: [
        "RH side gear teeth",
        "The right bevel drives the splined centre of the right inner shaft.",
      ],
      spiderCross: [
        "Additional spider arm · locking",
        "Represents the perpendicular axis of the four-pinion spider.",
      ],
      fork: [
        "Shift fork · locking",
        "Moves the dog sleeve. The fork stays stationary as the sleeve rotates.",
      ],
      dog: [
        "Locking dog teeth",
        "Transmit rotation between the engaged sleeve and differential case.",
      ],
      beam: [
        "Front axle housing",
        "Supports the axle ends and contains differential lubricant. Housing offset is schematic.",
      ],
      carrier: [
        "Differential carrier",
        "Supports the pinion and both case bearings inside the removable third member.",
      ],
      flange: [
        "Companion flange",
        "Transfers front propeller shaft torque to the pinion.",
      ],
      seal: [
        "Pinion oil seal",
        "Contains gear oil where the companion flange enters the carrier.",
      ],
      pinion: [
        "Drive pinion",
        "Turns the ring gear through a right angle. Keep the matched gear pair together.",
      ],
      nose: [
        "Front pinion bearing",
        "Supports the flange end of the drive pinion.",
      ],
      tail: [
        "Rear pinion bearing",
        "Supports the toothed end near the depth setting washer.",
      ],
      spacer: [
        "Pinion bearing spacer",
        "Separates the two pinion bearing cones and affects preload.",
      ],
      ring: [
        "Ring gear",
        "Bolts to the differential case. Check runout separately from tooth backlash.",
      ],
      case: [
        "Differential case",
        "Carries the internal gears between the side bearings.",
      ],
      bearings: [
        "Differential side bearings",
        "Locate the rotating case laterally relative to the pinion.",
      ],
      adjusters: [
        "Side adjusters & locks",
        "Position the case for backlash and side bearing preload.",
      ],
      caps: [
        "Side bearing caps",
        "Retain the matched carrier bearing positions.",
      ],
      sides: [
        "Side gears · splined centres",
        "Compare the two splined centres or select the LH and RH bevels independently.",
      ],
      spiders: [
        "Differential pinion gears",
        "Opposed internal gears allow different wheel speeds.",
      ],
      extra: [
        "Additional pinions · locking",
        "A second pair of case pinions is shown for the four-pinion locking reference.",
      ],
      sleeve: [
        "Locking sleeve",
        "Engages a side with the case on the locking type only.",
      ],
      actuator: [
        "Lock actuator & switch",
        "The motor shifts the fork. The switch reports engagement independently.",
      ],
      left: [
        "LH inner shaft",
        "Transmits drive to the left Birfield joint. Identify from the driver’s seating direction.",
      ],
      right: [
        "RH inner shaft",
        "Transmits drive to the right Birfield joint. Compare actual shaft lengths by side.",
      ],
      innerSeals: [
        "Axle housing oil seals",
        "Keep differential oil out of the greased knuckles at both shaft entries.",
      ],
    },
  },
  knuckle: {
    name: "Steering knuckle & Birfield",
    scope:
      "One representative front corner. Pivot shims and bearing pairs belong to their original side and position. The steering arm arrangement varies by side.",
    refs: ["SA-23", "SA-26", "SA-27", "SA-29", "SA-30"],
    parts: {
      ball: [
        "Axle ball end",
        "Spherical housing end supports the two pivot bearings. Inspect the wiper track.",
      ],
      body: [
        "Steering knuckle",
        "Pivots around the housing ball and supports the spindle.",
      ],
      top: [
        "Upper pivot bearing",
        "Upper tapered bearing and race carry steering loads.",
      ],
      bottom: [
        "Lower pivot bearing",
        "Lower tapered bearing and race support the knuckle at the arm.",
      ],
      cap: [
        "Upper bearing cap",
        "Locates the upper pivot. Check whether the alternate third arm is fitted.",
      ],
      arm: [
        "Lower knuckle arm",
        "Transfers steering linkage motion into the knuckle.",
      ],
      topShim: [
        "Upper adjusting shims",
        "Index the upper stack by side. The two shim packs jointly determine preload.",
      ],
      lowShim: [
        "Lower adjusting shims",
        "Keep the lower stack separate when checking centring and bearing drag.",
      ],
      felt: [
        "Felt dust seal",
        "Excludes grit from the spherical wiping surface.",
      ],
      wiper: [
        "Rubber knuckle seal",
        "Retains grease around the pivoting housing ball.",
      ],
      retainer: [
        "Steel ring & retainers",
        "Clamp the rubber and felt seals against the back of the knuckle.",
      ],
      race: [
        "Birfield inner race",
        "Splines onto the inner shaft and carries the inner tracks.",
      ],
      clips: [
        "Inner shaft snap rings",
        "Retain the inner shaft at the joint. Distinct from the outer hub snap ring.",
      ],
      cage: [
        "Birfield ball cage",
        "Spaces the six balls as the steering angle changes.",
      ],
      balls: [
        "Six Birfield balls",
        "Transfer torque between opposing tracks through steering articulation.",
      ],
      bell: [
        "Outer joint & stub shaft",
        "Integral bell and outer shaft carry torque out through the spindle.",
      ],
      spindle: [
        "Knuckle spindle",
        "Fixed spindle carries the two wheel bearings around the rotating stub.",
      ],
      bush: [
        "Spindle bush",
        "Supports the stub within the spindle. Bush wear can mimic other wheel-end play.",
      ],
      shield: [
        "Dust cover & seal",
        "Backs the disc and seals around the spindle mounting face.",
      ],
    },
  },
  hub: {
    name: "Front hub & bearings",
    scope:
      "One front wheel end. Compare fixed drive flange and manual free-wheel hub in Variants. Confirm which coupling is present on each corner.",
    refs: ["SA-15", "SA-18", "SA-20", "SA-21", "SA-6"],
    parts: {
      barrel: [
        "Wheel hub body",
        "Carries wheel studs and both bearing cups. Turns around the fixed spindle.",
      ],
      disc: [
        "Front rotor",
        "Fastens behind the wheel hub and runs between the pads.",
      ],
      studs: ["Wheel studs", "Secure the wheel to the hub flange."],
      seal: [
        "Inner grease seal",
        "Retains wheel bearing grease at the back of the hub.",
      ],
      inner: [
        "Inner bearing cone",
        "Inboard tapered rollers support the hub behind the wheel flange.",
      ],
      inCup: [
        "Inner bearing cup",
        "Outer race for the inboard roller set. Inspect for pitting and loose seating.",
      ],
      outer: [
        "Outer bearing cone",
        "Outboard rollers support the hub next to the thrust washer.",
      ],
      outCup: ["Outer bearing cup", "Opposes the inner cup in the hub bore."],
      washer: [
        "Thrust washer",
        "Transmits adjusting nut load to the outer cone.",
      ],
      adjust: [
        "Bearing adjusting nut",
        "Sets wheel bearing preload. Check drag again after locking.",
      ],
      tab: [
        "Lock washer",
        "Locks the adjusting nut and locknut once the bearing setting is correct.",
      ],
      lock: [
        "Spindle locknut",
        "Secures the bearing adjustment on the threaded spindle.",
      ],
      flange: [
        "Fixed drive flange",
        "Continuously couples the splined outer axle shaft to the hub when fitted.",
      ],
      clutch: [
        "Free-wheel clutch & body",
        "Manual hub alternative with a sliding coupling between shaft and wheel.",
      ],
      dial: [
        "Free-wheel selector",
        "Selects the free or locked position on a manual hub. Independent of differential lock.",
      ],
      cone: [
        "Cone washers & fasteners",
        "Centre and secure the fitted outer coupling on its studs.",
      ],
      snap: [
        "Outer shaft snap ring",
        "Locates the outer shaft at the fitted coupling.",
      ],
      cap: [
        "Flange dust cap",
        "Covers the outer shaft end on the fixed flange version.",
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
export function linkMechanicalParts(pair: Pair) {
  for (let n = 1; n <= 6; n++) {
    const p = "bottom.piston" + n;
    pair(p, "Runs in", "bottom.block", "Guides");
    pair(p, "Loads", "bottom.pin", "Connect to");
    pair(p, "Same cylinder as", "pipes.line" + n, "Same cylinder as");
    pair(p, "Admits via", "valvetrain.intake" + n, "Fills cylinder above");
    pair(p, "Exhausts via", "valvetrain.exhaust" + n, "Vents cylinder above");
    pair(p, "Cooled by", "oil.jets", "Cool");
    for (const ring of ["topRing", "second", "oilRing"])
      pair(p, "Carries", "bottom." + ring, "Seal");
  }
  pair("bottom.block", "Details", "engine.block", "Explore bores");
  pair("bottom.crank", "Details", "engine.crank", "Explore crank train");
  pair("bottom.crank", "Turns", "timing.crankGear", "Keyed to");
  pair("bottom.upper", "Seat in", "bottom.block", "Locates");
  pair("bottom.upper", "Support", "bottom.crank", "Runs in");
  pair("bottom.upper", "Fed by", "oil.gallery", "Feeds");
  pair("bottom.lower", "Support", "bottom.crank", "Runs in");
  pair("bottom.lower", "Pair with", "bottom.upper", "Pair with");
  pair(
    "bottom.thrust",
    "Control end float of",
    "bottom.crank",
    "Located axially by",
  );
  pair("bottom.thrust", "Seat in", "bottom.block", "Locates");
  pair("bottom.bridge", "Holds", "bottom.lower", "Seated in");
  pair("bottom.bridge", "Clamps to", "bottom.block", "Mates with");
  pair("bottom.bridge", "Above", "oil.pan", "Below");
  pair("bottom.bolts", "Clamp", "bottom.bridge", "Secured by");
  pair("bottom.rear", "Bolts to", "bottom.block", "Locates");
  pair("bottom.seal", "Seals against", "bottom.crank", "Sealed by");
  pair("bottom.seal", "Pressed into", "bottom.rear", "Holds");
  pair("bottom.seal", "Faces", "gearbox.bell", "Adjacent to");
  pair("bottom.flywheel", "Bolts to", "bottom.crank", "Turns");
  pair("bottom.flywheel", "Inside", "gearbox.bell", "Surrounds");
  pair("bottom.plate", "Bolts to", "bottom.crank", "Turns");
  pair("bottom.plate", "Inside", "gearbox.bell", "Surrounds");
  pair("bottom.topRing", "Seal against", "bottom.block", "Contains");
  pair("bottom.second", "Below", "bottom.topRing", "Above");
  pair("bottom.oilRing", "Below", "bottom.second", "Above");
  pair("bottom.oilRing", "Wipe", "bottom.block", "Lubricated by");
  pair("bottom.pin", "Pivot in", "bottom.bush", "Support");
  pair("bottom.clips", "Retain", "bottom.pin", "Secured by");
  pair("bottom.bush", "Pressed into", "bottom.rod", "Carries");
  pair("bottom.rod", "Mate with", "bottom.cap", "Match");
  pair("bottom.rod", "Pivot on", "bottom.pin", "Link");
  pair("bottom.bearing", "Run on", "bottom.crank", "Carries");
  pair("bottom.bearing", "Seat in", "bottom.rod", "Locates");
  pair("bottom.bearing", "Seat in", "bottom.cap", "Retains");
  pair("bottom.cap", "Held by", "bottom.rodBolts", "Clamp");
  pair("bottom.rodBolts", "Secure", "bottom.rod", "Clamped by");
  pair("timing.case", "Mounted to", "bottom.block", "Supports");
  pair("timing.case", "Contains", "oil.housing", "Built into");
  pair("timing.crankGear", "Keyed to", "engine.crank", "Drives");
  pair("timing.crankGear", "Meshes with", "timing.idler", "Driven by");
  pair("timing.key", "Locates", "timing.crankGear", "Indexed by");
  pair("timing.idler", "Meshes with", "timing.pumpGear", "Driven by");
  pair("timing.idler", "Runs on", "timing.shaft", "Carries");
  pair("timing.shaft", "Located in", "timing.case", "Supports");
  pair("timing.shaft", "Receives oil from", "oil.gallery", "Lubricates");
  pair("timing.thrust", "Retains", "timing.idler", "Located by");
  pair("timing.thrust", "Fastens to", "timing.shaft", "Carries");
  pair("timing.pumpGear", "Drives", "pump.shaft", "Driven by");
  pair("timing.pumpGear", "Supported by", "timing.pumpBearing", "Supports");
  pair("timing.pumpGear", "Turns", "timing.lower", "Driven by");
  pair("timing.pumpBearing", "Located in", "timing.case", "Houses");
  pair("timing.cover", "Closes", "timing.case", "Closed by");
  pair("timing.frontSeal", "Pressed into", "timing.cover", "Holds");
  pair("timing.frontSeal", "Seals", "bottom.crank", "Sealed by");
  pair("timing.pumpSeal", "Pressed into", "timing.cover", "Holds");
  pair("timing.pumpSeal", "Seals", "timing.pumpGear", "Sealed by");
  pair("timing.lower", "Drives", "timing.belt", "Driven by");
  pair("timing.upper", "Turns", "valvetrain.cam", "Driven by");
  pair("timing.upper", "Driven by", "timing.belt", "Turns");
  pair("timing.belt", "Tensioned by", "timing.roller", "Contacts");
  pair("timing.roller", "Loaded by", "timing.spring", "Pulls");
  pair("timing.spring", "Anchored at", "timing.case", "Supports");
  pair("timing.shield", "Protects", "timing.belt", "Covered by");
  pair("timing.shield", "Outside", "timing.cover", "Behind");
  pair("timing.damper", "Details", "engine.pulley", "Explore front drive");
  pair("timing.damper", "Turns with", "bottom.crank", "Drives");
  pair("timing.damper", "Drives via belt", "radiator.pulley", "Driven from");
  pair(
    "timing.pumpDrive",
    "Shares crank axis with",
    "timing.crankGear",
    "Behind",
  );
  pair("timing.pumpDrive", "Keyed to", "bottom.crank", "Drives");
  pair("timing.pumpDrive", "Meshes with", "timing.oilGear", "Driven by");
  pair("timing.oilGear", "Turns", "oil.drive", "Driven by");
  pair("oil.pan", "Details", "engine.sump", "Explore oil circuit");
  pair("oil.plug", "Seal", "oil.pan", "Drains via");
  pair("oil.pickup", "Draws from", "oil.pan", "Supplies");
  pair("oil.pickup", "Supplies", "oil.housing", "Draws through");
  pair("oil.gasket", "Seals", "oil.pickup", "Sealed by");
  pair("oil.gasket", "Seats on", "oil.housing", "Accepts");
  pair("oil.housing", "Encloses", "oil.outer", "Runs in");
  pair("oil.drive", "Drives", "oil.outer", "Driven by");
  pair("oil.outer", "Delivers oil to", "oil.cooler", "Supplied by");
  pair("oil.relief", "Slides in", "oil.housing", "Contains");
  pair("oil.relief", "Loaded by", "oil.spring", "Loads");
  pair("oil.spring", "Seat in", "oil.housing", "Retains");
  pair("oil.cooler", "Feeds", "oil.filter", "Receives cooled oil from");
  pair("oil.cooler", "Mounted behind", "oil.cover", "Encloses");
  pair(
    "oil.cooler",
    "Faces water jacket of",
    "bottom.block",
    "Exchanges heat via",
  );
  pair("oil.cover", "Seals to", "bottom.block", "Sealed by");
  pair("oil.bypass", "Bypasses", "oil.cooler", "Protected by");
  pair("oil.bypass", "Installed in", "oil.cover", "Houses");
  pair("oil.check", "Seats in", "oil.cover", "Contains");
  pair("oil.filter", "Contains", "oil.media", "Inside");
  pair("oil.filter", "Threads onto", "oil.cover", "Supports");
  pair("oil.media", "Supplies", "oil.gallery", "Fed through");
  pair("oil.gallery", "Feeds", "turbo.oil", "Draws from");
  pair("oil.gallery", "Lubricates", "valvetrain.cam", "Supplied from");
  pair("oil.gallery", "Supplies", "oil.jetValve", "Fed from");
  pair("oil.sender", "Senses pressure in", "oil.gallery", "Monitored by");
  pair("oil.jetValve", "Meter flow to", "oil.jets", "Fed via");
  pair("oil.jets", "Mounted in", "bottom.block", "Locates");
  pair("oil.jets", "Cool", "engine.pistons", "Cooled by");
  pair("oil.stick", "Measures level in", "oil.pan", "Checked with");
  pair("oil.stick", "Passes through", "oil.cover", "Locates");
  pair("oil.filterValve", "Bypasses", "oil.media", "Protected by");
  pair(
    "oil.filterValve",
    "Discharges to",
    "oil.gallery",
    "Receives bypass flow from",
  );
  pair("frontAxle.slinger", "Turns with", "frontAxle.flange", "Carries");
  pair("frontAxle.deflector", "Pressed onto", "frontAxle.flange", "Carries");
  pair("frontAxle.flangeNut", "Clamps", "frontAxle.flange", "Retained by");
  pair("frontAxle.depthWasher", "Locates", "frontAxle.tail", "Located by");
  pair("frontAxle.ringBolts", "Fasten", "frontAxle.ring", "Fastened by");
  pair("frontAxle.adjustLock", "Secure", "frontAxle.adjusters", "Held by");
  pair("frontAxle.pinShaft", "Supports", "frontAxle.spiders", "Turn on");
  pair("frontAxle.pinWashers", "Back", "frontAxle.spiders", "Run against");
  pair("frontAxle.sideWashers", "Back", "frontAxle.sides", "Run against");
  pair("frontAxle.leftGear", "Drive", "frontAxle.left", "Driven by");
  pair("frontAxle.rightGear", "Drive", "frontAxle.right", "Driven by");
  pair("frontAxle.spiderCross", "Supports", "frontAxle.extra", "Turn on");
  pair("frontAxle.fork", "Shifts", "frontAxle.sleeve", "Shifted by");
  pair("frontAxle.dog", "Engage", "frontAxle.sleeve", "Engages");
  pair("frontAxle.leftGear", "Meshes with", "frontAxle.spiders", "Drive");
  pair("frontAxle.leftGear", "Turns with", "frontAxle.sides", "Splined to");
  pair("frontAxle.leftGear", "Meshes with", "frontAxle.extra", "Drive");
  pair("frontAxle.rightGear", "Meshes with", "frontAxle.spiders", "Drive");
  pair("frontAxle.rightGear", "Turns with", "frontAxle.sides", "Splined to");
  pair("frontAxle.rightGear", "Meshes with", "frontAxle.extra", "Drive");
  pair("frontAxle.pinShaft", "Turns with", "frontAxle.case", "Carries");
  pair("frontAxle.fork", "Shifted by", "frontAxle.actuator", "Moves");
  pair("frontAxle.dog", "Turns with", "frontAxle.case", "Carries");
  pair("frontAxle.ringBolts", "Thread into", "frontAxle.case", "Secured by");
  pair("frontAxle.beam", "Details", "axles.front", "Explore front axle");
  pair("frontAxle.beam", "Ends at", "knuckle.ball", "Part of");
  pair("frontAxle.carrier", "Bolts to", "frontAxle.beam", "Houses");
  pair("frontAxle.carrier", "Details", "axles.diff", "Explore carrier");
  pair("frontAxle.flange", "Driven by", "axles.prop", "Drives");
  pair("frontAxle.flange", "Splined to", "frontAxle.pinion", "Turns with");
  pair("frontAxle.seal", "Run on", "frontAxle.flange", "Sealed by");
  pair("frontAxle.seal", "Seat in", "frontAxle.carrier", "Locates");
  pair("frontAxle.pinion", "Meshes with", "frontAxle.ring", "Driven by");
  pair("frontAxle.nose", "Supports", "frontAxle.pinion", "Runs in");
  pair("frontAxle.nose", "Seats in", "frontAxle.carrier", "Holds");
  pair("frontAxle.tail", "Supports", "frontAxle.pinion", "Runs in");
  pair("frontAxle.tail", "Seats in", "frontAxle.carrier", "Holds");
  pair("frontAxle.spacer", "Spaces", "frontAxle.nose", "Located by");
  pair("frontAxle.spacer", "Spaces", "frontAxle.tail", "Located by");
  pair("frontAxle.ring", "Turns", "frontAxle.case", "Driven by");
  pair("frontAxle.case", "Houses", "frontAxle.sides", "Turn in");
  pair("frontAxle.case", "Supported by", "frontAxle.bearings", "Support");
  pair("frontAxle.bearings", "Seat in", "frontAxle.carrier", "Locates");
  pair("frontAxle.bearings", "Set by", "frontAxle.adjusters", "Set preload on");
  pair("frontAxle.adjusters", "Located by", "frontAxle.caps", "Hold");
  pair("frontAxle.caps", "Belong to", "frontAxle.carrier", "Matched to");
  pair("frontAxle.caps", "Retain", "frontAxle.bearings", "Held by");
  pair("frontAxle.sides", "Drive", "frontAxle.left", "Driven by");
  pair("frontAxle.sides", "Drive", "frontAxle.right", "Driven by");
  pair("frontAxle.spiders", "Mesh with", "frontAxle.sides", "Mesh with");
  pair("frontAxle.spiders", "Supported in", "frontAxle.case", "Houses");
  pair("frontAxle.extra", "Mesh with", "frontAxle.sides", "Mesh with");
  pair("frontAxle.extra", "Supported in", "frontAxle.case", "Houses");
  pair("frontAxle.sleeve", "Engage", "frontAxle.case", "Locked by");
  pair("frontAxle.sleeve", "Moved by", "frontAxle.actuator", "Shifts");
  pair("frontAxle.actuator", "Mount on", "frontAxle.carrier", "Accepts");
  pair("frontAxle.left", "Splined to", "knuckle.race", "Receives drive from");
  pair("frontAxle.right", "Splined to", "knuckle.race", "Receives drive from");
  pair("frontAxle.innerSeals", "Pressed into", "frontAxle.beam", "Houses");
  pair("frontAxle.innerSeals", "Seal", "frontAxle.left", "Sealed by");
  pair("frontAxle.innerSeals", "Seal", "frontAxle.right", "Sealed by");
  pair(
    "frontAxle.innerSeals",
    "Distinct from",
    "knuckle.wiper",
    "Distinct from",
  );
  pair("knuckle.ball", "Wiped by", "knuckle.wiper", "Contacts");
  pair("knuckle.body", "Swivels around", "knuckle.ball", "Surrounded by");
  pair("knuckle.body", "Pivots on", "axles.front", "Carries");
  pair("knuckle.top", "Seats on", "knuckle.ball", "Locates");
  pair("knuckle.top", "Retained by", "knuckle.cap", "Locates");
  pair("knuckle.top", "Supports", "knuckle.body", "Pivots on");
  pair("knuckle.bottom", "Seats on", "knuckle.ball", "Locates");
  pair("knuckle.bottom", "Retained by", "knuckle.arm", "Locates");
  pair("knuckle.bottom", "Supports", "knuckle.body", "Pivots on");
  pair("knuckle.cap", "Bolts to", "knuckle.body", "Carries");
  pair("knuckle.arm", "Steers", "knuckle.body", "Moved by");
  pair("knuckle.arm", "Moved by", "steering.rods", "Move");
  pair("knuckle.topShim", "Under", "knuckle.cap", "Seats on");
  pair("knuckle.topShim", "Set preload on", "knuckle.top", "Set by");
  pair("knuckle.lowShim", "Above", "knuckle.arm", "Seats against");
  pair("knuckle.lowShim", "Set preload on", "knuckle.bottom", "Set by");
  pair("knuckle.felt", "Protects", "knuckle.wiper", "Shielded by");
  pair("knuckle.wiper", "Attached to", "knuckle.body", "Carries");
  pair("knuckle.retainer", "Retain", "knuckle.felt", "Held by");
  pair("knuckle.retainer", "Retain", "knuckle.wiper", "Held by");
  pair("knuckle.retainer", "Fasten to", "knuckle.body", "Carries");
  pair("knuckle.race", "Drives", "knuckle.balls", "Run on");
  pair("knuckle.clips", "Locate", "knuckle.race", "Retained by");
  pair("knuckle.cage", "Locates", "knuckle.balls", "Spaced by");
  pair("knuckle.cage", "Surrounds", "knuckle.race", "Inside");
  pair("knuckle.balls", "Drive", "knuckle.bell", "Driven by");
  pair("knuckle.bell", "Passes through", "knuckle.spindle", "Surrounds");
  pair("knuckle.bell", "Drives", "hub.flange", "Splined to");
  pair("knuckle.bell", "Drives when engaged", "hub.clutch", "Couples to");
  pair("knuckle.spindle", "Mounts to", "knuckle.body", "Locates");
  pair("knuckle.spindle", "Carries", "hub.inner", "Runs on");
  pair("knuckle.spindle", "Carries", "hub.outer", "Runs on");
  pair("knuckle.bush", "Pressed into", "knuckle.spindle", "Holds");
  pair("knuckle.bush", "Supports", "knuckle.bell", "Runs in");
  pair("knuckle.shield", "Bolts at", "knuckle.spindle", "Locates");
  pair("knuckle.shield", "Shields", "brakes.disc", "Backed by");
  pair("hub.barrel", "Details", "wheels.hub", "Explore bearings");
  pair("hub.disc", "Bolts to", "hub.barrel", "Carries");
  pair("hub.disc", "Details", "brakes.disc", "Explore mounting");
  pair("hub.studs", "Seat in", "hub.barrel", "Holds");
  pair("hub.studs", "Engage", "wheels.nuts", "Thread onto");
  pair("hub.seal", "Pressed into", "hub.barrel", "Holds");
  pair("hub.seal", "Runs on", "knuckle.spindle", "Sealed by");
  pair("hub.inner", "Runs in", "hub.inCup", "Supports");
  pair("hub.inCup", "Seats in", "hub.barrel", "Houses");
  pair("hub.outer", "Runs in", "hub.outCup", "Supports");
  pair("hub.outCup", "Seats in", "hub.barrel", "Houses");
  pair("hub.washer", "Bears on", "hub.outer", "Loaded via");
  pair("hub.adjust", "Loads", "hub.washer", "Loaded by");
  pair("hub.adjust", "Threads onto", "knuckle.spindle", "Carries");
  pair("hub.tab", "Secures", "hub.adjust", "Locked by");
  pair("hub.tab", "Trapped by", "hub.lock", "Traps");
  pair("hub.lock", "Threads onto", "knuckle.spindle", "Carries");
  pair("hub.flange", "Drives", "hub.barrel", "Driven by");
  pair("hub.clutch", "Engages", "hub.barrel", "Coupled by");
  pair("hub.dial", "Selects", "hub.clutch", "Controlled by");
  pair("hub.cone", "Secure", "hub.flange", "Mounted with");
  pair("hub.cone", "Secure", "hub.clutch", "Mounted with");
  pair("hub.snap", "Retains", "knuckle.bell", "Located by");
  pair("hub.snap", "At", "hub.flange", "Located by");
  pair("hub.snap", "At", "hub.clutch", "Located by");
  pair("hub.cap", "Closes", "hub.flange", "Covered by");
}

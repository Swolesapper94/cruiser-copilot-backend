// RM184E reference assemblies. Edges describe function, not fitment.
export const bodyGroups = {
  headlamp: {
    name: "Headlamps",
    scope:
      "One front corner. Compare aero and four-rectangular hardware separately from market wiring, daytime running equipment, beam pattern and levelling. Confirm the lamp markings before ordering.",
    refs: ["BE-14", "BE-15", "BE-16", "BE-17", "BE-24", "BE-30"],
    parts: {
      bucket: ["Mounting bucket", "Locates the lamp on the front support."],
      pivot: ["Ball pivot", "Fixed reference for both adjustment axes."],
      aim: ["Aim screws and springs", "Move the optical unit about its pivot."],
      reflector: [
        "Main reflector",
        "Collects light around the source. Coating damage changes the beam.",
      ],
      lamp: [
        "Main beam source",
        "Representative replaceable bulb. Confirm the actual bulb or sealed unit and wattage.",
      ],
      clip: [
        "Bulb retainer",
        "Sets the indexed flange against the reflector seat.",
      ],
      boot: ["Dust boot", "Seals the rear opening without obscuring the vent."],
      plug: [
        "Headlamp socket",
        "A heat-marked contact can drop voltage at a single lamp.",
      ],
      seal: ["Lens perimeter seal", "Separates the optical cavity from spray."],
      aero: ["Aero lens", "Broad fluted lens from the aero-style comparison."],
      inner: [
        "Inboard high beam unit",
        "Separate inner optic on the four-rectangular front.",
      ],
      outer: [
        "Outboard rectangular lens",
        "Outboard optic on the four-rectangular example.",
      ],
      bezel: ["Finisher and clips", "Locates the outer trim around the lamp."],
      level: ["Levelling motor", "Moves the reflector on equipped models."],
    },
  },
  bodyLamps: {
    name: "Rear lamps and signals",
    scope:
      "One combination lamp and nearby light circuits shown separately. Lens order and reversing lamp position vary. Confirm rear fog, entry delay and tailgate equipment.",
    refs: [
      "BE-14",
      "BE-15",
      "BE-18",
      "BE-19",
      "BE-22",
      "BE-29",
      "BE-32",
      "BE-33",
    ],
    parts: {
      housing: ["Lamp housing", "Carries the chambers at the rear corner."],
      gasket: ["Body gasket", "Compresses against the rear quarter aperture."],
      divider: [
        "Reflector partitions",
        "Keep stop and turn light in separate chambers.",
      ],
      lens: [
        "Prismatic lens",
        "Coloured bands diffuse the sources behind them.",
      ],
      carrier: ["Socket carrier", "Removable backing for the bulb holders."],
      tail: ["Tail filament", "Lower intensity position lamp element."],
      stop: [
        "Stop filament",
        "High intensity stop element. Compare both sides with the pedal input.",
      ],
      turn: ["Turn bulb", "One corner of the turn and hazard circuits."],
      reverse: [
        "Reversing bulb",
        "Lit by a gearbox-dependent reverse request.",
      ],
      plug: [
        "Rear lamp connector",
        "Feed and return contacts can fail independently.",
      ],
      fog: ["Rear fog unit", "Optional high intensity rear lamp."],
      courtesy: [
        "Courtesy lamp",
        "Interior light responds to local and door commands.",
      ],
      timer: [
        "Entry delay controller",
        "Holds the cabin light briefly on equipped vehicles.",
      ],
    },
  },
  switchgear: {
    name: "Combination switch and relays",
    scope:
      "Column assembly, dash controls and remote relays are separated for tracing. Confirm steering side and connector drawings. No steering wheel removal or airbag work is implied.",
    refs: [
      "BE-15",
      "BE-16",
      "BE-25",
      "BE-26",
      "BE-27",
      "BE-28",
      "BE-29",
      "BE-30",
      "BE-41",
    ],
    parts: {
      frame: [
        "Column switch body",
        "Locates stalk pivots around the steering shaft.",
      ],
      light: [
        "Lighting stalk",
        "Requests park or head lighting independently of beam selection.",
      ],
      cam: [
        "Detent cam and ball",
        "Indexes stalk positions and provides tactile feedback.",
      ],
      dip: [
        "Beam and flash contacts",
        "Select the main and dipped beam commands.",
      ],
      turn: ["Turn contacts", "Select one side through the flasher circuit."],
      horn: ["Horn brush", "Stationary contact against the horn ring."],
      wipe: [
        "Wiper stalk",
        "Combines wash, intermittent and continuous requests.",
      ],
      plug: ["Column connectors", "Terminal locks retain the stalk harnesses."],
      relay: ["Headlamp relay", "Controls the headlight supply branch."],
      dimmer: [
        "Dimmer relay",
        "Relay-based selection on the European reference.",
      ],
      drl: ["Daytime light control", "Dedicated daytime circuit where fitted."],
      tail: ["Tail relay", "Controls the position light branch."],
      fog: [
        "Rear fog switch",
        "Works with the lighting interlock on equipped vehicles.",
      ],
      level: ["Beam height wheel", "Selects the levelling command."],
      direct: [
        "Direct dip circuit",
        "Non-European direct switching reference. Confirm lamp polarity and market diagram.",
      ],
    },
  },
  meters: {
    name: "Combination meter",
    scope:
      "Early instrument pack comparison. Confirm tachometer, market scale, speed input and gauge versus warning switch. Illustration uses symbolic scales only.",
    refs: [
      "BE-47",
      "BE-48",
      "BE-63",
      "BE-49",
      "BE-50",
      "BE-51",
      "BE-52",
      "BE-55",
      "BE-56",
      "BE-57",
      "BE-60",
      "BE-61",
      "BE-62",
      "BE-67",
      "BE-68",
    ],
    parts: {
      case: ["Cluster shell", "Positions the instruments behind the dash."],
      board: [
        "Printed circuit",
        "Distributes power and signals across the instrument pack.",
      ],
      sockets: [
        "Meter connectors",
        "Four housings on BE-49 and BE-50. The BE-51 GCC layout differs. Verify connector faces and terminal population against the fitted cluster.",
      ],
      speed: [
        "Speedometer",
        "Compare roller speed to indication before diagnosing the head.",
      ],
      voltage: [
        "Voltmeter",
        "Indicates electrical system voltage on the gauge-equipped reference. Compare with an independent meter and the correct cluster diagram.",
      ],
      odo: ["Odometer drums", "Distance mechanism shares the speed input."],
      tach: [
        "Tachometer",
        "Compares engine speed with the diesel pickup signal.",
      ],
      pickup: [
        "Diesel speed pickup",
        "Inductive speed signal at the injection pump on the reference diesel.",
      ],
      blank: [
        "Non-tachometer insert",
        "Alternative face layout. GCC and other non-tachometer circuits differ.",
      ],
      fuel: [
        "Fuel gauge",
        "Gauge response depends on the receiver and float circuit.",
      ],
      temp: [
        "Coolant temperature gauge",
        "Indicates the engine sender signal independently of HVAC sensing.",
      ],
      sender: [
        "Coolant sender",
        "Senses engine coolant for the combination meter.",
      ],
      pressure: [
        "Oil pressure gauge",
        "Gauge sender and warning switch are different parts.",
      ],
      warning: [
        "Warning lamp bank",
        "Charge, filter and other telltales share a panel. Verify installed symbols.",
      ],
      boost: [
        "Turbo indicator lamps",
        "Low and high switches operate separate indications on the 1HD-T reference.",
      ],
      switches: [
        "Turbo pressure switches",
        "Sense charge pressure through a hose separate from the electrical loom.",
      ],
      bulbs: [
        "Meter illumination bulbs",
        "Twist-in holders backlight the scales.",
      ],
      rheostat: [
        "Panel rheostat",
        "Varies instrument illumination with lights on.",
      ],
      mask: ["Instrument mask", "Isolates dial and telltale apertures."],
      lens: ["Clear shield", "Keeps debris off the pointers."],
    },
  },
  wash: {
    name: "Wipers and washers",
    scope:
      "Front drive and rear motor examples. Lift-up and swing-out rear doors have different park and relay circuits. Confirm side before selecting a motor.",
    refs: [
      "BE-36",
      "BE-38",
      "BE-39",
      "BE-40",
      "BE-41",
      "BE-42",
      "BE-43",
      "BE-44",
      "BE-45",
      "BE-46",
    ],
    parts: {
      relay: ["Interval relay", "Times the intermittent front wipe request."],
      motor: [
        "Front wiper motor",
        "Multi-speed motor driving the cowl linkage.",
      ],
      worm: ["Worm shaft", "Steps down the high motor speed."],
      wheel: [
        "Reduction wheel",
        "Transfers rotation into the eccentric crank.",
      ],
      park: [
        "Park track and brush",
        "Keeps the drive running to its stop position.",
      ],
      cover: ["Gearbox cover", "Locates the insulated park contacts."],
      crank: [
        "Eccentric crank",
        "Turns the wheel rotation into reciprocating motion.",
      ],
      links: [
        "Link rods and sockets",
        "Transfer crank stroke between pivot posts.",
      ],
      pivots: [
        "Splined pivot posts",
        "Transmit linkage oscillation to the arms.",
      ],
      arms: [
        "Front arms and blades",
        "Spring pressure holds the rubber edges against the glass.",
      ],
      bottle: ["Washer reservoir", "Supplies fluid to the pump."],
      pump: [
        "Washer pump",
        "Separates motor operation from hose and jet flow.",
      ],
      jets: ["Hose and jets", "Distribute washer fluid to the screen."],
      rear: [
        "Lift-up rear motor",
        "Single tailgate motor with its own park circuit.",
      ],
      left: [
        "Swing door left motor",
        "Left door motor. Check its side-specific relay behaviour.",
      ],
      right: [
        "Swing door right motor",
        "Right door motor has a separate stop sequence.",
      ],
    },
  },
  blower: {
    name: "Blower and intake",
    scope:
      "Representative front centrifugal blower. Confirm steering side, market wiring and fitted speed controller. Rear heater and cooler fans are separate.",
    refs: ["AC-4", "AC-15", "AC-69", "AC-70", "AC-71", "AC-72", "AC-73"],
    parts: {
      shell: ["Scroll housing", "Collects radial discharge from the fan."],
      door: ["Fresh air flap", "Selects outside or recirculated air."],
      inlet: ["Inlet ring", "Guides incoming air into the fan eye."],
      relay: ["Heater relay", "Switches the blower supply branch."],
      motor: [
        "Blower motor",
        "Rotates the fan independently of compressor engagement.",
      ],
      cap: ["Brush end cap", "Carries the electrical brush gear."],
      shaft: ["Fan shaft", "Transmits torque to the wheel hub."],
      wheel: ["Squirrel cage", "Forward-curved blades move air radially."],
      nut: ["Hub retainer", "Locates the wheel on its shaft."],
      resistor: [
        "Speed resistor pack",
        "Stepped resistors use duct airflow for cooling.",
      ],
      transistor: [
        "Power transistor",
        "Electronic fan control on applicable automatic systems.",
      ],
      socket: [
        "Motor feed connector",
        "High-current terminals can overheat under load.",
      ],
    },
  },
  heater: {
    name: "Heater and air distribution",
    scope:
      "Coolant heater and representative air doors. Rear heat and rear cooling are independent options. Confirm piping, control cables and actuators.",
    refs: [
      "AC-4",
      "AC-15",
      "AC-56",
      "AC-57",
      "AC-58",
      "AC-69",
      "AC-70",
      "AC-73",
    ],
    parts: {
      case: [
        "Heater case",
        "Supports the heat exchanger and distribution flaps.",
      ],
      valve: [
        "Water valve",
        "Controls hot coolant entering the heater circuit.",
      ],
      feed: ["Inlet hose", "Carries coolant to the heater matrix."],
      core: [
        "Heater core",
        "Transfers heat from the coolant to the air stream.",
      ],
      return: ["Outlet hose", "Returns coolant to the engine circuit."],
      mix: ["Air mix door", "Blends bypass and heated air."],
      mode: [
        "Outlet mode flap",
        "Selects screen, fascia or footwell discharge.",
      ],
      vent: ["Fascia register", "Directional vanes control the cabin outlet."],
      screen: ["Demister duct", "Feeds the windscreen outlets."],
      rear: [
        "Rear heater matrix",
        "Separate coolant heat exchanger in equipped vehicles.",
      ],
      fan: [
        "Rear heater fan",
        "Rear heater motor is independent of the cooler fan.",
      ],
    },
  },
  cooler: {
    name: "Refrigerant circuit",
    scope:
      "Closed loop with optional parallel rear branch. Refrigerant, hoses, receiver and oil must match the installed system. No charge quantity inferred. Licensed service only.",
    refs: [
      "AC-4",
      "AC-26",
      "AC-27",
      "AC-42",
      "AC-43",
      "AC-45",
      "AC-46",
      "AC-48",
      "AC-52",
      "AC-54",
      "AC-55",
      "AC-75",
    ],
    parts: {
      hot: ["Discharge pipe", "Carries hot compressed gas to the condenser."],
      condenser: [
        "Condenser",
        "Rejects refrigerant heat ahead of the radiator.",
      ],
      fan: ["Condenser fan", "Supports heat rejection at low road speeds."],
      receiver: ["Receiver drier", "Filters and dries liquid refrigerant."],
      glass: [
        "Sight glass",
        "Visual inspection point on applicable receivers. Bubbles alone do not determine charge.",
      ],
      liquid: ["Liquid pipe", "Feeds the metering branch."],
      valve: ["Expansion valve", "Meters liquid into the evaporator."],
      evap: [
        "Front evaporator",
        "Absorbs heat and condenses moisture from the air stream.",
      ],
      probe: [
        "Evaporator thermistor",
        "Senses core temperature for freeze protection.",
      ],
      pan: [
        "Condensate drain pan",
        "Collects water under the front cooling unit.",
      ],
      suction: [
        "Suction hose",
        "Returns low-pressure vapour to the compressor.",
      ],
      solenoid: [
        "Rear cooler magnetic valve",
        "Controls the rear liquid branch.",
      ],
      rearValve: [
        "Rear expansion valve",
        "Meters flow into the rear cooling unit.",
      ],
      rear: [
        "Rear evaporator",
        "Rear core returns vapour through a parallel branch.",
      ],
      fanRear: [
        "Rear cooler blower",
        "Circulates air over the rear evaporator.",
      ],
    },
  },
  compressor: {
    name: "Compressor and clutch",
    scope:
      "Early belt drive comparison. Confirm compressor label and conversion history. Internal plates explain function, with no bore count, service order or shim stack implied.",
    refs: [
      "AC-25",
      "AC-28",
      "AC-29",
      "AC-32",
      "AC-35",
      "AC-36",
      "AC-37",
      "AC-40",
      "AC-68",
    ],
    parts: {
      belt: ["Compressor belt", "Transfers crankshaft rotation."],
      rotor: [
        "Grooved clutch rotor",
        "Freewheels with the belt until the plate engages.",
      ],
      bearing: ["Pulley bearing", "Allows independent pulley rotation."],
      coil: ["Clutch stator", "Fixed winding attracts the pressure plate."],
      plate: [
        "Clutch pressure plate",
        "Transfers torque by friction when attracted.",
      ],
      shims: ["Clearance shims", "Set the released plate air gap."],
      bolt: ["Shaft bolt", "Retains the plate hub."],
      shaft: [
        "Compressor shaft",
        "Transfers clutch torque into the compression mechanism.",
      ],
      seal: ["Shaft seal", "Contains refrigerant around the drive shaft."],
      body: [
        "Cylinder body",
        "Receives suction vapour and discharges compressed refrigerant.",
      ],
      reed: [
        "Valve and reed plates",
        "Control suction and discharge through the cylinder ports.",
      ],
      head: [
        "Rear head and ports",
        "Separates discharge and suction galleries.",
      ],
    },
  },
  climate: {
    name: "Climate controls",
    scope:
      "Lever, push-button, speed controller and rear equipment are independent comparisons. Check the control head, electrical diagram and fitted options.",
    refs: [
      "AC-5",
      "AC-7",
      "AC-8",
      "AC-10",
      "AC-12",
      "AC-57",
      "AC-58",
      "AC-59",
      "AC-66",
      "AC-68",
      "AC-69",
      "AC-72",
      "AC-75",
      "AC-76",
    ],
    parts: {
      panel: ["Control head", "Holds the temperature, mode and fan controls."],
      lever: ["Temperature lever", "Positions the heater cable."],
      cable: [
        "Bowden cables",
        "Transmit lever motion to the valve and air mix flap.",
      ],
      keys: ["Push-button bank", "Requests electronic mode selection."],
      servo: [
        "Air mix servo",
        "Motor and feedback mechanism operate the flap.",
      ],
      speed: ["Fan speed switch", "Selects blower operation."],
      ac: [
        "A/C request switch",
        "Requests cooling subject to protective cutouts.",
      ],
      amp: [
        "A/C amplifier",
        "Evaluates cooling demand and permitted operation.",
      ],
      pressure: [
        "Triple pressure switch",
        "Refrigerant pressure input for protection and fan control.",
      ],
      cut: [
        "Water temperature cut switch",
        "Can inhibit compressor operation under high coolant temperature.",
      ],
      relay: [
        "Clutch relay",
        "Switches clutch current under control of the A/C circuit.",
      ],
      room: [
        "Room temperature sensor",
        "Automatic control input measuring cabin air.",
      ],
      ambient: [
        "Ambient sensor",
        "Measures outside air for the equipped control system.",
      ],
      sun: ["Solar sensor", "Responds to solar load on automatic systems."],
      rear: ["Rear cooler panel", "Commands the optional rear cooling branch."],
    },
  },
  accessory: {
    name: "Audio, clock and defogger",
    scope:
      "Separate dashboard and rear glass circuits. Check radio modifications, antenna type, defogger timer and glass configuration before testing.",
    refs: [
      "BE-71",
      "BE-72",
      "BE-73",
      "BE-74",
      "BE-129",
      "BE-130",
      "BE-137",
      "BE-157",
      "BE-158",
      "BE-160",
      "BE-162",
    ],
    parts: {
      acc: ["Accessory feed", "Switched accessory supply to the dash."],
      memory: ["Constant feed", "Protected supply for memory and timekeeping."],
      radio: [
        "Radio chassis",
        "Needs supply, return and signal paths. Verify security requirements before power loss.",
      ],
      face: ["Tuner face and knobs", "Select audio source and volume."],
      cone: [
        "Speaker and surround",
        "Converts audio current to diaphragm motion.",
      ],
      coax: [
        "Antenna coax",
        "Carries the RF signal. Shield damage may add interference.",
      ],
      mast: [
        "Antenna mast",
        "Receives radio signals independent of extension motor operation.",
      ],
      drive: [
        "Power antenna drive",
        "Reels the toothed mast cable on equipped vehicles.",
      ],
      clock: [
        "Dash clock",
        "Constant and switched supplies have different functions.",
      ],
      timer: ["Defogger switch and timer", "Timed rear glass heating command."],
      tabs: [
        "Glass bus tabs",
        "Bonded contacts distribute current across parallel heater traces.",
      ],
      grid: [
        "Rear defogger grid",
        "Each horizontal element heats one strip of glass.",
      ],
    },
  },
  doorPack: {
    name: "Power door equipment",
    scope:
      "Representative front door. Confirm power equipment, steering side and modifications. Keep clear of the regulator and glass. Manual equipment has separate mechanisms.",
    refs: [
      "BE-32",
      "BE-75",
      "BE-76",
      "BE-78",
      "BE-79",
      "BE-83",
      "BE-84",
      "BE-86",
      "BE-88",
      "BE-95",
      "BE-96",
      "BO-10",
    ],
    parts: {
      loom: ["Door hinge loom", "Flex section between pillar and door."],
      pin: [
        "Door courtesy switch",
        "Reports open position for courtesy lighting.",
      ],
      master: [
        "Window master switch",
        "Driver control and lockout for the power window circuit.",
      ],
      rockers: [
        "Window switch rockers",
        "Pivot against the reversible motor contacts.",
      ],
      motor: ["Window motor", "Reversible motor with internal protection."],
      gear: [
        "Reduction gear",
        "Drives the regulator through a reduction train.",
      ],
      lift: [
        "Regulator and channel",
        "Translates drive motion into window travel.",
      ],
      lock: ["Lock switch", "Sends lock or unlock requests."],
      relay: ["Door lock relay", "Commands the reversible actuators."],
      actuator: [
        "Lock actuator",
        "Moves the latch linkage independently of the window.",
      ],
      mirror: ["Mirror direction switch", "Selects side and adjustment axis."],
      tilt: ["Mirror actuator", "Two directions tilt the glass carrier."],
    },
  },
  earth: {
    name: "Chassis grounds and bonds",
    scope:
      "Functional return paths only. Locations, straps, splice membership and fastener order are illustrative. The body and frame may be insulated by mounts. Confirm each actual bond by inspection and a matching wiring diagram.",
    refs: ["BE-2", "BE-5", "BE-6", "BE-11", "BE-15", "BE-50", "BE-76"],
    parts: {
      body: [
        "Body sheet metal",
        "Conductive body return network, independent of the isolated frame.",
      ],
      rail: [
        "Frame rail",
        "Frame continuity to body or battery requires verification.",
      ],
      strap: [
        "Engine braid",
        "Representative flexible engine-to-body connection where installed.",
      ],
      frameBond: [
        "Frame bond",
        "Example of an additional verified bond. Do not assume a body mount conducts.",
      ],
      bolt: ["Earth fastener", "Clamps the lug to the contact patch."],
      washer: [
        "Contact washer",
        "Illustrative retainer. Confirm the original stack.",
      ],
      lug: [
        "Ring terminal",
        "Transfers current between conductor and prepared metal.",
      ],
      crimp: ["Crimp barrel", "Compressed joint between strands and lug."],
      wire: [
        "Return conductor",
        "Strands can fracture inside intact insulation.",
      ],
      front: [
        "Front lighting return",
        "Functional return for the lighting branch. Check switched earth logic before testing.",
      ],
      dash: [
        "Instrument return",
        "Dash harness return path. Confirm each circuit separately.",
      ],
      rear: [
        "Rear lighting return",
        "Check each rear ground independently under normal load.",
      ],
      glass: [
        "Defogger return",
        "High-current heated glass return, separate until verified.",
      ],
      fan: [
        "Blower circuit return",
        "May include a switched resistor or transistor before body ground.",
      ],
      door: [
        "Door circuit return",
        "Check the loom return independently of hinge continuity.",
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
export function linkBody(pair: Pair) {
  pair("headlamp.bucket", "Behind", "grille.lights", "Mounted ahead of");
  pair("headlamp.pivot", "Seats in", "headlamp.bucket", "Locates");
  pair("headlamp.aim", "Thread into", "headlamp.bucket", "Guides");
  pair("headlamp.reflector", "Swings on", "headlamp.pivot", "Supports");
  pair("headlamp.reflector", "Positioned by", "headlamp.aim", "Position");
  pair("headlamp.lamp", "Centred in", "headlamp.reflector", "Focuses");
  pair("headlamp.clip", "Secures", "headlamp.lamp", "Held by");
  pair("headlamp.boot", "Seals", "headlamp.reflector", "Sealed by");
  pair("headlamp.plug", "Powers", "headlamp.lamp", "Fed by");
  pair("headlamp.plug", "Passes through", "headlamp.boot", "Surrounds");
  pair("headlamp.seal", "Seats on", "headlamp.bucket", "Supports");
  pair("headlamp.aero", "Compresses", "headlamp.seal", "Seals");
  pair("headlamp.inner", "Mounted to", "headlamp.bucket", "Supports");
  pair("headlamp.outer", "Compresses", "headlamp.seal", "Seals");
  pair("headlamp.bezel", "Clips to", "headlamp.bucket", "Retains");
  pair("headlamp.level", "Tilts", "headlamp.reflector", "Tilted by");
  pair("bodyLamps.housing", "Part of", "cabin.lights", "Includes");
  pair("bodyLamps.gasket", "Seals", "bodyLamps.housing", "Sealed by");
  pair("bodyLamps.divider", "Fit in", "bodyLamps.housing", "Contains");
  pair("bodyLamps.lens", "Covers", "bodyLamps.divider", "Behind");
  pair("bodyLamps.carrier", "Locks into", "bodyLamps.housing", "Locates");
  pair("bodyLamps.tail", "Supported by", "bodyLamps.carrier", "Holds");
  pair(
    "bodyLamps.stop",
    "Shares bulb with",
    "bodyLamps.tail",
    "Shares bulb with",
  );
  pair("bodyLamps.stop", "Commanded by", "pedal.switch", "Commands");
  pair("bodyLamps.stop", "Held by", "bodyLamps.carrier", "Supports");
  pair("bodyLamps.turn", "Seats in", "bodyLamps.carrier", "Locates");
  pair("bodyLamps.reverse", "Seats in", "bodyLamps.carrier", "Locates");
  pair(
    "bodyLamps.plug",
    "Connects to",
    "bodyLamps.carrier",
    "Supplied through",
  );
  pair("bodyLamps.fog", "Requested by", "switchgear.fog", "Requests");
  pair("bodyLamps.courtesy", "Triggered by", "doorPack.pin", "Triggers");
  pair("bodyLamps.timer", "Controls", "bodyLamps.courtesy", "Timed by");
  pair("switchgear.frame", "Clamped to", "steering.column", "Carries");
  pair("switchgear.light", "Pivots in", "switchgear.frame", "Supports");
  pair("switchgear.cam", "Indexes", "switchgear.light", "Indexed by");
  pair("switchgear.dip", "Operated by", "switchgear.light", "Moves");
  pair("switchgear.turn", "Held by", "switchgear.frame", "Carries");
  pair("switchgear.turn", "Signals", "bodyLamps.turn", "Selected by");
  pair("switchgear.horn", "Clips to", "switchgear.frame", "Retains");
  pair("switchgear.wipe", "Mounts in", "switchgear.frame", "Carries");
  pair("switchgear.plug", "Connected to", "harness.dash", "Serves");
  pair(
    "switchgear.plug",
    "Carries signal from",
    "switchgear.light",
    "Connects through",
  );
  pair("switchgear.relay", "Requested by", "switchgear.light", "Requests");
  pair("switchgear.relay", "Fed by", "distribution.junction", "Feeds");
  pair(
    "switchgear.relay",
    "Controls supply to",
    "headlamp.plug",
    "Supplied via",
  );
  pair("switchgear.dimmer", "Controlled by", "switchgear.dip", "Controls");
  pair(
    "switchgear.dimmer",
    "Selects beam at",
    "headlamp.plug",
    "Beam selected by",
  );
  pair("switchgear.drl", "Interacts with", "switchgear.relay", "Linked to");
  pair("switchgear.tail", "Requested by", "switchgear.light", "Requests");
  pair("switchgear.tail", "Fed by", "distribution.junction", "Feeds");
  pair("switchgear.tail", "Supplies", "bodyLamps.tail", "Fed by");
  pair("switchgear.fog", "Enabled via", "switchgear.tail", "Enables");
  pair("switchgear.level", "Controls", "headlamp.level", "Controlled by");
  pair("meters.case", "Fits into", "cabin.dashboard", "Houses");
  // RM184E BE-50. Endpoints of the tachometer-equipped drawing.
  // No wire route, physical ground location or Japanese pin assignment.
  pair(
    "distribution.gauge",
    "Feeds meter via",
    "meters.sockets",
    "Instrument feed from",
  );
  pair(
    "meters.pickup",
    "Signal via",
    "meters.sockets",
    "Receives diesel signal from",
  );
  pair("meters.voltage", "Returns via", "earth.dash", "Instrument return for");
  pair("meters.board", "Clips behind", "meters.case", "Carries");
  pair("meters.sockets", "Terminate at", "meters.board", "Connected via");
  pair("meters.sockets", "Connect to", "harness.dash", "Serves");
  pair("meters.speed", "Receives drive from", "transfer.speed", "Drives");
  pair("meters.speed", "Mounted on", "meters.board", "Supports");
  pair("meters.voltage", "Mounted on", "meters.board", "Supports");
  pair("meters.odo", "Driven by", "meters.speed", "Drives");
  pair("meters.tach", "Mounted on", "meters.board", "Supports");
  pair("meters.pickup", "Sends pulses to", "meters.tach", "Reads");
  pair("meters.pickup", "Fitted to", "pump.body", "Carries");
  pair("meters.blank", "Occupies", "meters.case", "Accommodates");
  pair("meters.fuel", "Reads", "tank.sender", "Signals");
  pair("meters.fuel", "Mounted on", "meters.board", "Supports");
  pair("meters.temp", "Mounted on", "meters.board", "Supports");
  pair("meters.sender", "Signals", "meters.temp", "Reads");
  pair("meters.sender", "Monitors", "engine.head", "Measured by");
  pair("meters.pressure", "Reads", "oil.sender", "Signals");
  pair("meters.pressure", "Mounted on", "meters.board", "Supports");
  pair("meters.warning", "Clips to", "meters.board", "Carries");
  pair("meters.warning", "Includes", "harness.lamp", "Displays through");
  pair("meters.warning", "Indicates", "filter.switch", "Reported at");
  pair("meters.warning", "Includes", "locks.lamps", "Displayed in");
  pair("meters.boost", "Part of", "meters.warning", "Includes");
  pair("meters.switches", "Sample pressure at", "turbo.elbow", "Feeds");
  pair("meters.switches", "Signal", "meters.boost", "Controlled by");
  pair("meters.bulbs", "Twist into", "meters.board", "Holds");
  pair("meters.rheostat", "Adjusts", "meters.bulbs", "Dimmed by");
  pair("meters.rheostat", "Enabled by", "switchgear.tail", "Enables");
  pair("meters.mask", "Clips into", "meters.case", "Retains");
  pair("meters.lens", "Seats against", "meters.mask", "Supports");
  pair("wash.relay", "Triggered by", "switchgear.wipe", "Controls");
  pair("wash.motor", "Timed by", "wash.relay", "Controls");
  pair(
    "wash.motor",
    "Speed selected by",
    "switchgear.wipe",
    "Selects speed of",
  );
  pair("wash.worm", "Driven by", "wash.motor", "Drives");
  pair("wash.wheel", "Meshed with", "wash.worm", "Drives");
  pair("wash.park", "Indexed by", "wash.wheel", "Indexes");
  pair("wash.park", "Controls stop of", "wash.motor", "Parked by");
  pair("wash.cover", "Supports", "wash.park", "Held by");
  pair("wash.crank", "Driven by", "wash.wheel", "Drives");
  pair("wash.links", "Moved by", "wash.crank", "Moves");
  pair("wash.pivots", "Driven by", "wash.links", "Drive");
  pair("wash.arms", "Clamped to", "wash.pivots", "Drive");
  pair("wash.arms", "Part of", "cabin.wipers", "Includes");
  pair("wash.bottle", "Supplies", "wash.pump", "Draws from");
  pair("wash.pump", "Commanded by", "switchgear.wipe", "Requests");
  pair("wash.jets", "Supplied by", "wash.pump", "Feeds");
  pair("wash.rear", "Mounted on", "cabin.backDoor", "Carries");
  pair("wash.rear", "Requested by", "switchgear.wipe", "Requests");
  pair("wash.left", "Mounted on", "cabin.backDoor", "Carries");
  pair("wash.left", "Requested by", "switchgear.wipe", "Requests");
  pair("wash.right", "Mounted on", "cabin.backDoor", "Carries");
  pair("wash.right", "Requested by", "switchgear.wipe", "Requests");
  pair("blower.shell", "Behind", "cabin.dashboard", "Houses");
  pair("blower.door", "Swings in", "blower.shell", "Locates");
  pair("blower.inlet", "Receives air from", "blower.door", "Admits air to");
  pair("blower.relay", "Fed by", "distribution.junction", "Feeds");
  pair("blower.motor", "Powered via", "blower.relay", "Feeds");
  pair("blower.cap", "Closes", "blower.motor", "Closed by");
  pair("blower.shaft", "Driven by", "blower.motor", "Drives");
  pair("blower.wheel", "Driven by", "blower.shaft", "Drives");
  pair("blower.wheel", "Draws through", "blower.inlet", "Feeds");
  pair("blower.wheel", "Discharges into", "blower.shell", "Collects from");
  pair("blower.nut", "Secures", "blower.wheel", "Held by");
  pair("blower.resistor", "Regulates", "blower.motor", "Speed controlled by");
  pair("blower.transistor", "Regulates", "blower.motor", "Speed controlled by");
  pair("blower.socket", "Connects to", "blower.motor", "Connected via");
  pair("heater.case", "Behind", "cabin.dashboard", "Houses");
  pair("heater.case", "Downstream of", "blower.shell", "Feeds");
  pair("heater.valve", "Receives coolant from", "engine.head", "Supplies");
  pair("heater.feed", "Fed by", "heater.valve", "Feeds");
  pair("heater.core", "Receives coolant from", "heater.feed", "Supplies");
  pair("heater.core", "Slides into", "heater.case", "Holds");
  pair("heater.return", "Returns from", "heater.core", "Drains to");
  pair(
    "heater.return",
    "Returns toward",
    "radiator.inlet",
    "Receives coolant from",
  );
  pair("heater.mix", "Blends air from", "heater.core", "Heats air for");
  pair("heater.mix", "Swings in", "heater.case", "Locates");
  pair("heater.mode", "Receives air from", "heater.mix", "Feeds");
  pair("heater.vent", "Fed by", "heater.mode", "Directs air to");
  pair("heater.screen", "Fed by", "heater.mode", "Directs air to");
  pair("heater.screen", "Clears", "cabin.glass", "Cleared by");
  pair(
    "heater.rear",
    "Shares circuit with",
    "heater.feed",
    "Shares circuit with",
  );
  pair("heater.fan", "Blows through", "heater.rear", "Ventilated by");
  pair("cooler.hot", "Receives gas from", "compressor.body", "Discharges to");
  pair("cooler.condenser", "Fed by", "cooler.hot", "Feeds");
  pair("cooler.condenser", "In front of", "radiator.core", "Behind");
  pair("cooler.fan", "Moves air across", "cooler.condenser", "Cooled by");
  pair("cooler.receiver", "Fed by", "cooler.condenser", "Feeds");
  pair("cooler.glass", "Mounted on", "cooler.receiver", "Carries");
  pair("cooler.liquid", "Fed by", "cooler.receiver", "Feeds");
  pair("cooler.valve", "Fed by", "cooler.liquid", "Feeds");
  pair("cooler.evap", "Fed by", "cooler.valve", "Feeds");
  pair("cooler.evap", "Receives air from", "blower.shell", "Feeds");
  pair("cooler.evap", "Supplies air to", "heater.mix", "Receives air from");
  pair("cooler.probe", "Monitors", "cooler.evap", "Measured by");
  pair("cooler.pan", "Collects water from", "cooler.evap", "Drains into");
  pair("cooler.suction", "Returns from", "cooler.evap", "Discharges to");
  pair("cooler.suction", "Returns vapour to", "compressor.body", "Draws from");
  pair("cooler.solenoid", "Fed by", "cooler.liquid", "Feeds");
  pair("cooler.rearValve", "Fed by", "cooler.solenoid", "Feeds");
  pair("cooler.rear", "Fed by", "cooler.rearValve", "Feeds");
  pair(
    "cooler.rear",
    "Returns through",
    "cooler.suction",
    "Receives vapour from",
  );
  pair("cooler.fanRear", "Blows through", "cooler.rear", "Ventilated by");
  pair("compressor.belt", "Driven by", "engine.pulley", "Drives");
  pair("compressor.rotor", "Driven by", "compressor.belt", "Drives");
  pair("compressor.bearing", "Supports", "compressor.rotor", "Runs on");
  pair("compressor.coil", "Secured to", "compressor.body", "Carries");
  pair("compressor.plate", "Couples to", "compressor.rotor", "Drives");
  pair("compressor.plate", "Attracted by", "compressor.coil", "Attracts");
  pair("compressor.shims", "Space", "compressor.plate", "Spaced by");
  pair("compressor.bolt", "Retains", "compressor.plate", "Held by");
  pair("compressor.shaft", "Driven by", "compressor.plate", "Drives");
  pair("compressor.seal", "Seals", "compressor.shaft", "Sealed by");
  pair("compressor.body", "Driven by", "compressor.shaft", "Drives");
  pair("compressor.body", "Locates", "compressor.bearing", "Seats in");
  pair("compressor.reed", "Seal", "compressor.body", "Sealed by");
  pair("compressor.head", "Clamps", "compressor.reed", "Held by");
  pair("climate.panel", "Mounted in", "cabin.dashboard", "Carries");
  pair("climate.lever", "Slides in", "climate.panel", "Guides");
  pair("climate.cable", "Moved by", "climate.lever", "Moves");
  pair("climate.cable", "Positions", "heater.mix", "Moved by");
  pair("climate.cable", "Positions", "heater.valve", "Moved by");
  pair("climate.keys", "Mounted on", "climate.panel", "Carries");
  pair("climate.servo", "Positions", "heater.mix", "Moved by");
  pair("climate.servo", "Selected via", "climate.keys", "Requests");
  pair("climate.speed", "Mounted in", "climate.panel", "Carries");
  pair("climate.speed", "Requests", "blower.relay", "Requested by");
  pair("climate.speed", "Selects", "blower.resistor", "Selected by");
  pair("climate.speed", "Commands", "blower.transistor", "Controlled by");
  pair("climate.ac", "Mounted in", "climate.panel", "Carries");
  pair("climate.amp", "Requested by", "climate.ac", "Requests");
  pair("climate.amp", "Monitors", "cooler.probe", "Signals");
  pair("climate.pressure", "Inhibits", "climate.amp", "Protected by");
  pair(
    "climate.pressure",
    "Senses pressure near",
    "cooler.receiver",
    "Monitored by",
  );
  pair("climate.pressure", "Requests", "cooler.fan", "Controlled via");
  pair("climate.cut", "Inhibits", "climate.amp", "Protected by");
  pair("climate.relay", "Controlled via", "climate.amp", "Commands");
  pair("climate.relay", "Feeds", "compressor.coil", "Powered via");
  pair("climate.room", "Signals", "climate.amp", "Reads");
  pair("climate.ambient", "Signals", "climate.amp", "Reads");
  pair("climate.sun", "Signals", "climate.amp", "Reads");
  pair("climate.rear", "Requests", "cooler.solenoid", "Controlled via");
  pair("climate.rear", "Controls", "cooler.fanRear", "Controlled via");
  pair("accessory.acc", "Controlled by", "startControl.switch", "Selects");
  pair("accessory.acc", "Routed through", "harness.dash", "Carries");
  pair("accessory.memory", "Fed by", "distribution.junction", "Supplies");
  pair("accessory.radio", "Powered via", "accessory.acc", "Supplies");
  pair("accessory.radio", "Maintained by", "accessory.memory", "Supplies");
  pair("accessory.face", "Controls", "accessory.radio", "Operated via");
  pair("accessory.cone", "Driven by", "accessory.radio", "Drives");
  pair("accessory.coax", "Feeds", "accessory.radio", "Receives signal from");
  pair("accessory.mast", "Feeds", "accessory.coax", "Connected to");
  pair("accessory.drive", "Extends", "accessory.mast", "Raised by");
  pair("accessory.drive", "Commanded by", "accessory.radio", "Requests");
  pair("accessory.clock", "Maintained by", "accessory.memory", "Supplies");
  pair("accessory.clock", "Wakes via", "accessory.acc", "Supplies");
  pair("accessory.timer", "Connected to", "harness.dash", "Carries");
  pair("accessory.tabs", "Switched via", "accessory.timer", "Controls");
  pair("accessory.grid", "Fed by", "accessory.tabs", "Supply");
  pair("accessory.grid", "Bonded to", "cabin.glass", "Carries");
  pair("doorPack.loom", "Branches from", "harness.dash", "Supplies");
  pair("doorPack.loom", "Enters", "cabin.frontDoors", "Contains");
  pair("doorPack.pin", "Signals", "bodyLamps.timer", "Reads");
  pair("doorPack.master", "Fed through", "doorPack.loom", "Carries");
  pair("doorPack.rockers", "Operate", "doorPack.master", "Operated by");
  pair("doorPack.motor", "Controlled by", "doorPack.master", "Controls");
  pair("doorPack.gear", "Driven by", "doorPack.motor", "Drives");
  pair("doorPack.lift", "Driven by", "doorPack.gear", "Drives");
  pair("doorPack.lift", "Moves", "cabin.glass", "Raised by");
  pair("doorPack.lock", "Connected via", "doorPack.loom", "Carries");
  pair("doorPack.relay", "Controlled by", "doorPack.lock", "Commands");
  pair("doorPack.actuator", "Driven by", "doorPack.relay", "Drives");
  pair("doorPack.actuator", "Linked to", "cabin.handles", "Linked to");
  pair("doorPack.mirror", "Connected via", "doorPack.loom", "Carries");
  pair("doorPack.tilt", "Controlled by", "doorPack.mirror", "Commands");
  pair("doorPack.tilt", "Positions", "cabin.mirrors", "Moved by");
  pair("earth.body", "Bonded via", "battery.bond", "Bonds");
  pair("earth.body", "Part of", "cabin.shell", "Includes");
  pair("earth.rail", "Part of", "chassis.rails", "Includes");
  pair("earth.strap", "Bonds", "engine.block", "Bonded via");
  pair("earth.strap", "Bonds", "earth.body", "Bonded via");
  pair("earth.frameBond", "Bonds", "earth.rail", "Bonded via");
  pair("earth.frameBond", "Bonds", "earth.body", "Bonded via");
  pair("earth.bolt", "Clamps", "earth.lug", "Secured by");
  pair("earth.washer", "Under", "earth.bolt", "Clamps");
  pair("earth.lug", "Contacts", "earth.body", "Contacted by");
  pair("earth.crimp", "Part of", "earth.lug", "Includes");
  pair("earth.wire", "Terminated by", "earth.crimp", "Retains");
  pair("earth.front", "Returns from", "headlamp.plug", "Returns via");
  pair("earth.front", "Returns through", "earth.body", "Collects");
  pair("earth.dash", "Returns from", "meters.board", "Returns via");
  pair("earth.dash", "Returns from", "accessory.radio", "Returns via");
  pair("earth.dash", "Returns from", "accessory.clock", "Returns via");
  pair("earth.dash", "Returns through", "harness.earth", "Connects");
  pair("earth.rear", "Returns from", "bodyLamps.plug", "Returns via");
  pair("earth.rear", "Returns through", "earth.body", "Collects");
  pair("earth.glass", "Returns from", "accessory.grid", "Returns via");
  pair("earth.glass", "Returns through", "earth.body", "Collects");
  pair("earth.fan", "Returns from", "blower.motor", "Returns via");
  pair("earth.fan", "Returns through", "earth.body", "Collects");
  pair("earth.door", "Returns from", "doorPack.loom", "Returns via");
  pair("earth.door", "Returns through", "earth.body", "Collects");
  pair("switchgear.dip", "Selects", "switchgear.direct", "Selected by");
  pair(
    "switchgear.direct",
    "Selects beam at",
    "headlamp.plug",
    "Beam selected by",
  );
}

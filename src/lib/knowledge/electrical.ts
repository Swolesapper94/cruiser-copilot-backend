// RM172E and RM184E reference assemblies. Edges describe function, not fitment.
export const electricalGroups = {
  battery: {
    name: "Battery & cables",
    scope:
      "Representative flooded battery and cable ends. Confirm post orientation, case code, chemistry and interconnection. A second battery may be auxiliary, parallel or part of a starting changeover.",
    refs: ["CH-5", "ST-13", "ST-14", "BE-11"],
    parts: {
      tray: ["Battery tray", "Supports the case above the body panel."],
      case: [
        "Battery case",
        "Six isolated compartments shown in a single serviceable 12 V example.",
      ],
      plates: [
        "Plate packs",
        "Alternating plates exchange charge through the electrolyte. Internal view for identification only.",
      ],
      separators: [
        "Cell separators",
        "Porous barriers keep opposite plates apart.",
      ],
      bridges: [
        "Intercell straps",
        "Join successive cell groups in series inside the battery.",
      ],
      lid: ["Top cover", "Locates the posts and vent ports."],
      caps: [
        "Cell vent caps",
        "Serviceable type shown. Never open sealed or maintenance-free batteries.",
      ],
      posts: [
        "Terminal posts",
        "Lead posts conduct current to both cable clamps. Check polarity marks rather than cable colour.",
      ],
      positive: [
        "Positive clamp",
        "High-current feed to the starter and protected distribution branches.",
      ],
      negative: [
        "Negative clamp",
        "Return connection. A changeover bank must be identified before interpreting a ground reading.",
      ],
      boot: [
        "Positive terminal cover",
        "Insulates the live clamp from tools and bodywork.",
      ],
      feed: [
        "Starter supply cable",
        "Insulated heavy cable with crimped ring lug. Routing depends on the battery arrangement.",
      ],
      ground: [
        "Engine return cable",
        "Carries motor current back to the battery.",
      ],
      bond: [
        "Body bonding strap",
        "Flexible braided link maintains a common reference across moving mounts.",
      ],
      clamp: [
        "Hold-down",
        "Captures the case without bearing on the vent caps.",
      ],
      hooks: ["J bolts and nuts", "Tension the retaining bar at each end."],
    },
  },
  starter: {
    name: "Starter motor",
    scope:
      "Offset reduction starter with a magnetic switch, intermediate gear and overrunning clutch. Check the voltage stamp before comparing performance.",
    refs: [
      "ST-13",
      "ST-14",
      "ST-15",
      "ST-16",
      "ST-17",
      "ST-18",
      "ST-19",
      "ST-20",
      "ST-21",
      "ST-22",
      "ST-23",
      "ST-24",
      "ST-25",
    ],
    parts: {
      switch: [
        "Magnetic switch",
        "Pull-in and hold-in circuits operate the plunger. A click alone cannot establish motor current.",
      ],
      b: ["Terminal 30", "Battery supply stud. Live even when the key is out."],
      s: ["Terminal 50", "Crank command input at the magnetic switch."],
      contacts: [
        "Contact bridge and studs",
        "Carry motor current when the plunger closes the bridge.",
      ],
      plunger: [
        "Switch plunger",
        "Moves the drive and closes the high-current contact bridge.",
      ],
      return: [
        "Return spring",
        "Returns the drive after the crank request ends.",
      ],
      ball: [
        "Steel thrust ball",
        "Transfers plunger load into the clutch shaft.",
      ],
      shaft: [
        "Clutch shaft",
        "Supports axial movement of the drive inside the nose.",
      ],
      spring: ["Clutch compression spring", "Loads the clutch on its shaft."],
      clutch: [
        "Overrunning clutch",
        "Transfers torque during cranking and allows overrun when the engine fires.",
      ],
      nose: [
        "Starter housing",
        "Locates the parallel drive axes relative to the ring gear.",
      ],
      buffer: [
        "Pinion compression spring",
        "Cushions the pinion as the teeth engage.",
      ],
      retainer: ["Spring retainer", "Supports the pinion-side spring."],
      pinion: ["Pinion gear", "Meshes with the engine ring gear."],
      collar: [
        "Stop collar and snap ring",
        "Limit pinion travel on the shaft.",
      ],
      idler: [
        "Idler gear",
        "Transfers speed and torque from the armature gear to the larger clutch gear.",
      ],
      rollers: [
        "Idler needle rollers",
        "Support the idler independently of the clutch shaft.",
      ],
      washer: [
        "Idler thrust washer",
        "Controls the axial contact face at the gear.",
      ],
      field: [
        "Field frame and coils",
        "Stationary windings surround the rotating core.",
      ],
      armature: [
        "Armature core and shaft",
        "Rotating laminated core carries the windings and integral drive gear.",
      ],
      windings: [
        "Armature windings",
        "Copper conductors pass through core slots and terminate on the commutator.",
      ],
      commutator: [
        "Commutator segments",
        "Insulated copper bars switch armature current as the shaft turns.",
      ],
      front: ["Front armature bearing", "Carries the drive end of the shaft."],
      rear: ["Rear armature bearing", "Supports the commutator end."],
      brushes: [
        "Brush holder",
        "Keeps the positive and negative brush circuits insulated.",
      ],
      carbon: [
        "Four carbon brushes",
        "Sliding contacts transfer current between the holder and commutator.",
      ],
      springs: ["Brush springs", "Maintain brush pressure through wear."],
      cap: [
        "End cover and felt washer",
        "Closes the commutator end and supports its bearing.",
      ],
      bolts: [
        "Through bolts and seals",
        "Clamp the frame, end cover and housing.",
      ],
    },
  },
  startControl: {
    name: "Start request & relay",
    scope:
      "Follow the key request separately from the heavy motor feed. The automatic path includes a neutral start switch. The manual path represents the direct branch drawn in ST-13 and ST-14.",
    refs: ["ST-13", "ST-14", "ST-26", "BE-11", "BE-12", "BE-13"],
    parts: {
      key: [
        "Ignition lock barrel",
        "Mechanical drive into the electrical switch.",
      ],
      switch: [
        "Starter switch",
        "Selects run and start contacts. Confirm the fitted switch and harness.",
      ],
      run: [
        "Ignition contacts",
        "Supply the run circuits independently of the momentary request.",
      ],
      start: [
        "Start contacts",
        "Momentary ST request. Observe normal key operation only.",
      ],
      neutral: [
        "Automatic neutral start switch",
        "Permits the starter request in the specified selector positions. Never bypass the interlock.",
      ],
      manual: [
        "Manual start branch",
        "Direct command branch in the reference drawing. Check local interlocks and modifications.",
      ],
      coil: [
        "Starter relay coil",
        "ST and E operate the relay independently of its B and MG path.",
      ],
      armature: [
        "Relay armature",
        "Moves the power contact as the coil operates.",
      ],
      contact: [
        "Relay power contact",
        "Passes the magnetic switch command through the B and MG path.",
      ],
      plug12: [
        "12 V starter relay leads",
        "Two paired leads in the conventional ST-26 example.",
      ],
      plug24: [
        "24 V starter relay leads",
        "Separate lead layout for the switchover installation. Relay control voltage must be identified independently.",
      ],
      cover: [
        "Starter relay case",
        "Seals the mechanism against contamination.",
      ],
      bracket: [
        "Relay mounting bracket",
        "Restrains the relay and loom near the left engine bay on the reference vehicle.",
      ],
    },
  },
  changeover: {
    name: "24 V start changeover",
    scope:
      "HDJ80 24 V starter option. The timer, power relay and hold warning relay perform different functions. A 24 V starter does not establish a 24 V charging or glow system. Never bridge or manually energise the changeover.",
    refs: ["ST-14", "ST-26", "ST-28", "ST-29", "ST-30", "BE-11"],
    parts: {
      second: [
        "Switched battery",
        "Second starting battery in the reference changeover circuit. Do not infer its return path from the case position.",
      ],
      cables: [
        "Changeover power cables",
        "Separate battery and starter paths carry high current.",
      ],
      relay: [
        "Voltage converter relay",
        "Power switching assembly changes the battery connections for starting.",
      ],
      studs: [
        "Insulated main studs",
        "Separate the heavy current terminals from the metal shell.",
      ],
      coil: [
        "Changeover control coil",
        "Actuates the relay independently of the heavy contacts.",
      ],
      timer: [
        "Voltage converter timer",
        "Monitors key state and coordinates the changeover. Confirm passenger-side cowl location.",
      ],
      socket: [
        "Timer harness connector",
        "ST-28 identifies the harness-side view. Verify the lock and orientation before identifying a cavity.",
      ],
      stlink: [
        "Starter relay fusible link",
        "Protection in the starter relay supply on the changeover circuit.",
      ],
      hold: [
        "24 V hold warning relay",
        "Separate warning relay on the driver side. Confirm it before attributing a warning to the alternator.",
      ],
      holder: ["Hold relay socket", "Locates the warning circuit terminals."],
    },
  },
  alternator: {
    name: "Alternator",
    scope:
      "IC-regulated alternator. CH-8 distinguishes Type A and Type B rear hardware. Record the nameplate voltage and current separately from the starter and brush style.",
    refs: [
      "CH-2",
      "CH-3",
      "CH-5",
      "CH-6",
      "CH-7",
      "CH-8",
      "CH-9",
      "CH-10",
      "CH-11",
      "CH-12",
      "CH-13",
      "CH-14",
      "CH-15",
      "CH-16",
      "CH-17",
      "CH-18",
      "CH-19",
    ],
    parts: {
      belts: [
        "Matched drive belts",
        "Paired drive transfers crankshaft power. Check the specified span and belt age.",
      ],
      pulley: ["Twin groove pulley", "Drives the rotor through its shaft."],
      nut: ["Pulley locknut", "Retains the pulley against the drive end."],
      frame: [
        "Drive end frame",
        "Vented casting locates the bearing and supports the stator.",
      ],
      front: ["Front ball bearing", "Carries belt loads."],
      retainer: ["Bearing retainer", "Keeps the front bearing in its seat."],
      stator: [
        "Stator laminations",
        "The slotted stationary core and windings are serviced with the drive frame in CH-12.",
      ],
      windings: [
        "Three-phase windings",
        "Stationary conductors produce AC as the rotor field sweeps the slots.",
      ],
      rotor: [
        "Claw pole rotor",
        "Interleaved pole fingers carry the rotating field around the shaft.",
      ],
      field: ["Field winding", "Rotor current sets magnetic strength."],
      rings: [
        "Slip rings",
        "Continuous copper tracks feed the field through the brushes.",
      ],
      rear: ["Rear ball bearing", "Supports the slip-ring end of the shaft."],
      end: [
        "Rectifier end frame",
        "Vented casting and bearing seat underneath the rectifier.",
      ],
      insulators: [
        "Four rubber insulators",
        "Protect phase connections through the end frame.",
      ],
      seal: [
        "Type A seal plate",
        "Separate Type A part under the rectifier holder.",
      ],
      rectifier: [
        "Rectifier holder",
        "Conducts rectified current to the insulated output terminal.",
      ],
      diodes: [
        "Positive and negative diode banks",
        "Opposed rectifier paths convert the stator output to DC.",
      ],
      regulator: [
        "IC regulator",
        "Modulates field current using the sense and ignition feeds.",
      ],
      holder: [
        "Brush holder",
        "Positions two brushes over the slip rings. Confirm service type at the rear frame.",
      ],
      brushA: [
        "Type A brush cartridge",
        "Brushes and holder are serviced together on this version.",
      ],
      brushB: [
        "Type B carbon brushes",
        "Individual brushes with flexible leads.",
      ],
      springs: [
        "Type B brush springs",
        "Apply pressure to the individual Type B brushes.",
      ],
      shield: [
        "Type A holder cover",
        "Small brush holder cover under the rear end cover.",
      ],
      cover: [
        "Rear end cover",
        "Protects the regulator and rectifier. Vent slots allow airflow.",
      ],
      output: [
        "B output stud",
        "Insulated heavy DC connection to the charge lead.",
      ],
      bush: ["Terminal insulator", "Isolates B from the grounded housing."],
      condenser: [
        "Suppression condenser",
        "HDJ lead and case near the rear cover. Identify connections before removal.",
      ],
      sense: ["S sense terminal", "Samples protected battery voltage."],
      ign: ["IG supply terminal", "Ignition-switched regulator input."],
      lamp: [
        "L warning terminal",
        "Shared charging status signal. Compare the lamp and preheat timer before condemning either.",
      ],
    },
  },
  glow: {
    name: "Glow plugs",
    scope:
      "Six separate cold-start heater stations. One representative plug is separated into terminal, insulator, shell and heater for inspection. The internal section is illustrative and is not a rebuild procedure.",
    refs: ["ST-2", "ST-7", "ST-9", "ST-10", "EM-14", "EM-15", "EM-16"],
    parts: {
      rail: [
        "Connecting bar",
        "Links the six glow plug terminals. Check the feed joint separately from individual plug continuity.",
      ],
      nuts: [
        "Terminal nuts and washers",
        "Secure the connecting bar to the insulated stems.",
      ],
      stem: [
        "Insulated terminal stem",
        "Conducts current into the heater element.",
      ],
      insulator: [
        "Terminal insulator",
        "Keeps the live stem isolated from the grounded shell.",
      ],
      bodies: [
        "Threaded plug bodies",
        "Seat in the cylinder head and provide the return path.",
      ],
      seat: [
        "Taper seat",
        "Locates the heater in the head and seals combustion pressure.",
      ],
      element: [
        "Heater winding",
        "Representative internal resistive element. Do not energise a loose plug.",
      ],
      tips: [
        "Heater tips",
        "Sheathed pipes project into each combustion chamber. Avoid impact and contamination.",
      ],
      plug1: [
        "Cylinder 1 glow plug",
        "Heater station 1 of six. Compare its isolated result with the other five and with fuel delivery at this cylinder.",
      ],
      plug2: [
        "Cylinder 2 glow plug",
        "Heater station 2 of six. Compare its isolated result with the other five and with fuel delivery at this cylinder.",
      ],
      plug3: [
        "Cylinder 3 glow plug",
        "Heater station 3 of six. Compare its isolated result with the other five and with fuel delivery at this cylinder.",
      ],
      plug4: [
        "Cylinder 4 glow plug",
        "Heater station 4 of six. Compare its isolated result with the other five and with fuel delivery at this cylinder.",
      ],
      plug5: [
        "Cylinder 5 glow plug",
        "Heater station 5 of six. Compare its isolated result with the other five and with fuel delivery at this cylinder.",
      ],
      plug6: [
        "Cylinder 6 glow plug",
        "Heater station 6 of six. Compare its isolated result with the other five and with fuel delivery at this cylinder.",
      ],
    },
  },
  preheat: {
    name: "Preheat controls",
    scope:
      "Compare Super Glow for Europe and Australia with the fixed-delay HDJ80 circuit for other markets. Confirm timer and relays on an HDJ81V or a converted engine.",
    refs: [
      "ST-2",
      "ST-3",
      "ST-4",
      "ST-5",
      "ST-6",
      "ST-7",
      "ST-8",
      "ST-9",
      "ST-10",
      "EM-14",
      "BE-11",
    ],
    parts: {
      super: [
        "Super Glow timer",
        "Controls two relay branches and the glow indicator using temperature and operating state.",
      ],
      fixed: [
        "Fixed-delay timer",
        "One glow relay in the ST-9 HDJ80 circuit. Indication and heating intervals differ.",
      ],
      connector: [
        "Timer harness plug",
        "Compare the connector lock and viewing side with the applicable timer diagram.",
      ],
      sensor: [
        "Water temperature sensor",
        "Temperature input to the Super Glow timer. Confirm the specific sender against ST-8.",
      ],
      main: ["No. 1 glow relay", "Main Super Glow heating path."],
      feedback: [
        "Super Glow monitoring link",
        "Small protected branch at the plug rail in ST-2.",
      ],
      sub: [
        "No. 2 glow relay",
        "The HDJ80 Super Glow drawing shows the No. 2 relay supplying the rail through the glow plug resistor.",
      ],
      resistor: [
        "Glow plug resistor",
        "In series with the No. 2 relay output on the HDJ80 Super Glow circuit. The No. 1 output feeds the rail directly. See RM172E ST-2 and ST-7.",
      ],
      single: [
        "Fixed-delay glow relay",
        "Single heavy relay in the fixed-delay circuit.",
      ],
      indicator: [
        "Glow indicator",
        "Lamp timing is not a direct rail-voltage measurement.",
      ],
    },
  },
  distribution: {
    name: "Fuses & power distribution",
    scope:
      "Diesel power distribution laid out by function. Fuse block, links and relay block are physically separate. Verify actual lid legend, market and fuse type. Positions and colours here are illustrative.",
    refs: [
      "BE-7",
      "BE-8",
      "BE-9",
      "BE-11",
      "BE-12",
      "CH-3",
      "CH-5",
      "ST-2",
      "ST-9",
      "ST-14",
    ],
    parts: {
      main: [
        "Main fusible link",
        "Protects the primary body feed. Confirm the diagram branch for the actual starting configuration.",
      ],
      junction: [
        "Power junction",
        "Distributes protected power into separate branches.",
      ],
      am1: [
        "AM1 protection",
        "Feed to the starter switch circuit. Follow the matching diesel diagram.",
      ],
      am2: ["AM2 switch feed", "Second switch feed to the ignition contacts."],
      glow: [
        "Glow fusible link",
        "Separate high-current protection for the heater circuit.",
      ],
      chg: [
        "CHG warning-lamp fuse",
        "RM172E CH-3 places this fuse between the discharge warning lamp and alternator L. The S input uses the AM1 branch.",
      ],
      ign: [
        "IGN fuse",
        "Switched feed shared by the regulator and indicator circuits.",
      ],
      engine: [
        "ENGINE fuse",
        "Supplies the glow indicator on the HDJ80 ST-2 and ST-9 diagrams. Check the applicable market sheet.",
      ],
      gauge: [
        "GAUGE fuse",
        "Instrument and changeover timer supply where fitted. The station-wagon wiring sheet 4 also shows a glow indicator supply here.",
      ],
      block: [
        "Engine bay relay block",
        "Houses separate relay and protected branches. Confirm the diesel lid legend.",
      ],
      cover: [
        "Relay block cover",
        "Protects the cavities and carries the fitted legend.",
      ],
      canRelay: [
        "Round relay cans",
        "Round relay envelope in the engine bay reference. Verify the stamped function and fitted contacts before tracing.",
      ],
      cubeRelay: [
        "Rectangular plug-in relays",
        "Rectangular housings with removable blade terminals. The shape cannot identify the circuit or pinout.",
      ],
      sockets: ["Relay sockets", "Spring contacts retain relay blades."],
      panel: ["Cabin fuse block", "Interior low-current branch protection."],
      bus: [
        "Fuse bus strips",
        "Separate conductors on the reverse of the block. Do not assume all cavities are common.",
      ],
    },
  },
  harness: {
    name: "Wiring harnesses",
    scope:
      "Functional loom map with a representative sealed connector. Routing, branch lengths, insulation colours and cavities are illustrative. Use the matching market and build wiring diagram for connector IDs and pin numbers.",
    refs: [
      "BE-2",
      "BE-3",
      "BE-4",
      "BE-5",
      "BE-6",
      "BE-7",
      "BE-11",
      "CH-3",
      "ST-14",
      "ST-2",
      "ST-9",
    ],
    parts: {
      trunk: [
        "Engine bay harness",
        "Protected bundle between the cowl, engine branches and relay block.",
      ],
      wrap: [
        "Split conduit and tape",
        "Corrugated covering protects the bundle against contact and heat.",
      ],
      clips: [
        "Harness clips",
        "Keep branches clear of vibration, belts and hot surfaces.",
      ],
      grommet: [
        "Firewall grommet",
        "Seals the cowl passage and prevents chafing at the sheet metal.",
      ],
      dash: [
        "Instrument panel loom",
        "Connects switch, warning lamp and timer branches.",
      ],
      lamp: [
        "Discharge warning lamp",
        "Indicates a charging circuit condition. Compare key-on and running states.",
      ],
      earth: [
        "Body earth eyelet",
        "Bolted return at the body. Inspect the eyelet, crimp and mating surface separately.",
      ],
      charge: [
        "B charge cable",
        "Heavy charging path to the battery junction. Check joints independently of voltage sense.",
      ],
      reg: [
        "Regulator branch",
        "Small-signal connector for the regulator. Confirm plug orientation against the actual wiring diagram.",
      ],
      trigger: [
        "Terminal 50 lead",
        "Crank command lead between the relay and magnetic switch.",
      ],
      glow: [
        "Glow rail lead",
        "High-current insulated branch terminating at the connecting bar.",
      ],
      stop: [
        "Fuel stop solenoid branch",
        "Check an electrical stop fault separately from cranking and preheat. Verify the solenoid voltage independently.",
      ],
      shell: [
        "Connector housing",
        "Representative keyed female shell. This example does not identify a specific vehicle pinout.",
      ],
      lock: ["Secondary lock", "Limits terminal back-out after insertion."],
      seal: [
        "Wire seals",
        "Individual seals limit water ingress behind the terminals.",
      ],
      terminal: [
        "Female terminals",
        "Folded spring receptacles contact their mating pins.",
      ],
      crimp: [
        "Conductor and insulation crimps",
        "Separate conductor grip from strain support.",
      ],
      wire: [
        "Stranded conductors",
        "Strands can fail inside apparently intact insulation.",
      ],
      mate: [
        "Mating connector and pins",
        "Key and latch alignment must agree before connecting.",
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
export function linkElectrical(pair: Pair) {
  pair(
    "battery.tray",
    "Supported through body by",
    "chassis.rails",
    "Supports",
  );
  pair("battery.case", "Rests in", "battery.tray", "Carries");
  pair("battery.plates", "Contained in", "battery.case", "Encloses");
  pair("battery.separators", "Separate", "battery.plates", "Insulated by");
  pair("battery.bridges", "Join", "battery.plates", "Linked by");
  pair("battery.lid", "Seals", "battery.case", "Closed by");
  pair("battery.caps", "Seat in", "battery.lid", "Locates");
  pair("battery.posts", "Connect to", "battery.bridges", "Feed");
  pair("battery.posts", "Located by", "battery.lid", "Locates");
  pair("battery.positive", "Clamps to", "battery.posts", "Feeds");
  pair("battery.negative", "Clamps to", "battery.posts", "Returns through");
  pair("battery.boot", "Shields", "battery.positive", "Protected by");
  pair("battery.feed", "Draws from", "battery.positive", "Feeds");
  pair("battery.feed", "Supplies", "starter.b", "Fed by");
  pair("battery.ground", "Returns through", "battery.negative", "Clamps");
  pair("battery.ground", "Bonds", "engine.block", "Returns via");
  pair(
    "battery.bond",
    "Shares return with",
    "battery.ground",
    "Shares return with",
  );
  pair("battery.bond", "Bonds", "harness.earth", "Grounded by");
  pair("battery.clamp", "Secures", "battery.case", "Restrained by");
  pair("battery.hooks", "Hook into", "battery.tray", "Anchors");
  pair("battery.hooks", "Retain", "battery.clamp", "Pulled by");
  pair("starter.b", "Supplies", "starter.switch", "Fed by");
  pair("starter.s", "Commands", "starter.switch", "Triggered by");
  pair("starter.s", "Receives command from", "harness.trigger", "Commands");
  pair("starter.contacts", "Switch", "starter.b", "Switched by");
  pair("starter.contacts", "Energise", "starter.field", "Fed through");
  pair("starter.plunger", "Drawn into", "starter.switch", "Pulls");
  pair("starter.plunger", "Closes", "starter.contacts", "Closed by");
  pair("starter.return", "Retracts", "starter.plunger", "Returned by");
  pair("starter.ball", "Loaded by", "starter.plunger", "Pushes");
  pair("starter.ball", "Pushes", "starter.shaft", "Moved by");
  pair("starter.spring", "Surrounds", "starter.shaft", "Guides");
  pair("starter.spring", "Loads", "starter.clutch", "Loaded by");
  pair("starter.clutch", "Runs on", "starter.shaft", "Supports");
  pair("starter.nose", "Supports", "starter.shaft", "Runs in");
  pair("starter.nose", "Mounted to", "engine.block", "Locates");
  pair("starter.buffer", "Loads", "starter.pinion", "Loaded by");
  pair("starter.retainer", "Captures", "starter.buffer", "Held by");
  pair("starter.pinion", "Driven by", "starter.clutch", "Drives");
  pair(
    "starter.pinion",
    "Meshes on manual with",
    "bottom.flywheel",
    "Cranked by",
  );
  pair(
    "starter.pinion",
    "Meshes on automatic with",
    "bottom.plate",
    "Cranked by",
  );
  pair("starter.collar", "Limit", "starter.pinion", "Retained by");
  pair("starter.idler", "Drives", "starter.clutch", "Driven by");
  pair("starter.rollers", "Support", "starter.idler", "Turns on");
  pair("starter.rollers", "Carried by", "starter.nose", "Carries");
  pair("starter.washer", "Locates", "starter.idler", "Located by");
  pair("starter.field", "Surrounds", "starter.armature", "Runs within");
  pair("starter.armature", "Drives", "starter.idler", "Driven by");
  pair("starter.windings", "Turn", "starter.armature", "Carries");
  pair("starter.commutator", "Feed", "starter.windings", "Fed by");
  pair("starter.front", "Supports", "starter.armature", "Runs in");
  pair("starter.front", "Seated in", "starter.nose", "Locates");
  pair("starter.rear", "Supports", "starter.armature", "Runs in");
  pair("starter.rear", "Seated in", "starter.cap", "Locates");
  pair("starter.brushes", "Located against", "starter.field", "Locates");
  pair("starter.carbon", "Slide in", "starter.brushes", "Guides");
  pair("starter.carbon", "Contact", "starter.commutator", "Fed by");
  pair("starter.carbon", "Connected to", "starter.field", "Feeds");
  pair("starter.springs", "Load", "starter.carbon", "Pressed by");
  pair("starter.cap", "Covers", "starter.brushes", "Protected by");
  pair("starter.bolts", "Clamp", "starter.cap", "Held by");
  pair("starter.bolts", "Anchor in", "starter.nose", "Receives");
  pair("startControl.key", "Turns", "startControl.switch", "Turned by");
  pair("startControl.switch", "Supplied by", "distribution.am1", "Supplies");
  pair("startControl.run", "Selected by", "startControl.switch", "Selects");
  pair("startControl.run", "Feed", "distribution.ign", "Switched by");
  pair("startControl.start", "Selected by", "startControl.switch", "Selects");
  pair(
    "startControl.neutral",
    "Receives request from",
    "startControl.start",
    "Requests via",
  );
  pair("startControl.neutral", "Located at", "automatic.case", "Carries");
  pair("startControl.neutral", "Permits", "startControl.coil", "Enabled by");
  pair(
    "startControl.manual",
    "Receives request from",
    "startControl.start",
    "Requests via",
  );
  pair("startControl.manual", "Commands", "startControl.coil", "Triggered by");
  pair("startControl.coil", "Pulls", "startControl.armature", "Pulled by");
  pair("startControl.armature", "Closes", "startControl.contact", "Closed by");
  pair("startControl.contact", "Feeds", "harness.trigger", "Switched by");
  pair(
    "startControl.plug12",
    "Connect to",
    "startControl.contact",
    "Connected by",
  );
  pair("startControl.plug12", "Draw from", "battery.positive", "Feeds");
  pair(
    "startControl.plug24",
    "Connect to",
    "startControl.contact",
    "Connected by",
  );
  pair("startControl.plug24", "Fed via", "changeover.stlink", "Feeds");
  pair("startControl.cover", "Encloses", "startControl.coil", "Housed in");
  pair("startControl.bracket", "Supports", "startControl.cover", "Mounted on");
  pair("changeover.second", "Switched by", "changeover.relay", "Reconfigures");
  pair("changeover.cables", "Connect to", "changeover.second", "Feeds through");
  pair("changeover.cables", "Link to", "battery.positive", "Feeds");
  pair("changeover.cables", "Supply", "starter.b", "Fed through");
  pair("changeover.relay", "Switch", "changeover.cables", "Switched by");
  pair("changeover.studs", "Mounted on", "changeover.relay", "Carries");
  pair("changeover.studs", "Terminate", "changeover.cables", "Bolted to");
  pair("changeover.coil", "Operates", "changeover.relay", "Actuated by");
  pair("changeover.timer", "Controls", "changeover.coil", "Commanded by");
  pair("changeover.timer", "Plugs into", "changeover.socket", "Connects");
  pair("changeover.socket", "Fed via", "distribution.gauge", "Supplies");
  pair(
    "changeover.socket",
    "Coordinates",
    "startControl.coil",
    "Coordinated by",
  );
  pair("changeover.stlink", "Fed by", "changeover.second", "Supplies");
  pair("changeover.hold", "Monitors", "changeover.relay", "Monitored by");
  pair(
    "changeover.hold",
    "Shares warning circuit with",
    "alternator.lamp",
    "Shares warning circuit with",
  );
  pair("changeover.holder", "Connects", "changeover.hold", "Plugs into");
  pair("changeover.holder", "Part of", "harness.dash", "Carries");
  pair("alternator.belts", "Drive", "alternator.pulley", "Driven by");
  pair("alternator.belts", "Driven by", "engine.pulley", "Drives");
  pair("alternator.pulley", "Drives", "alternator.rotor", "Driven by");
  pair("alternator.nut", "Secures", "alternator.pulley", "Retained by");
  pair("alternator.frame", "Mounted to", "engine.block", "Supports");
  pair("alternator.front", "Seated in", "alternator.frame", "Locates");
  pair("alternator.front", "Supports", "alternator.rotor", "Runs in");
  pair("alternator.retainer", "Retains", "alternator.front", "Secured by");
  pair("alternator.stator", "Carried by", "alternator.frame", "Carries");
  pair("alternator.windings", "Wound through", "alternator.stator", "Locates");
  pair(
    "alternator.windings",
    "Induced by",
    "alternator.rotor",
    "Induces AC in",
  );
  pair(
    "alternator.windings",
    "Feed",
    "alternator.rectifier",
    "Rectifies AC from",
  );
  pair("alternator.field", "Magnetises", "alternator.rotor", "Excited by");
  pair("alternator.field", "Fed by", "alternator.rings", "Supply");
  pair("alternator.rings", "Turn with", "alternator.rotor", "Carries");
  pair("alternator.rear", "Supports", "alternator.rotor", "Runs in");
  pair("alternator.rear", "Located by", "alternator.end", "Supports");
  pair("alternator.insulators", "Seat in", "alternator.end", "Locates");
  pair(
    "alternator.insulators",
    "Isolate",
    "alternator.rectifier",
    "Isolated by",
  );
  pair("alternator.seal", "Seats against", "alternator.end", "Carries");
  pair("alternator.rectifier", "Bolts to", "alternator.end", "Carries");
  pair("alternator.rectifier", "Feeds", "alternator.output", "Fed by");
  pair("alternator.diodes", "Part of", "alternator.rectifier", "Contains");
  pair(
    "alternator.regulator",
    "Connects to",
    "alternator.holder",
    "Controlled by",
  );
  pair("alternator.holder", "Mounted on", "alternator.end", "Supports");
  pair("alternator.brushA", "Part of", "alternator.holder", "Carries");
  pair("alternator.brushA", "Contact", "alternator.rings", "Fed by");
  pair("alternator.brushB", "Slide in", "alternator.holder", "Guides");
  pair("alternator.brushB", "Contact", "alternator.rings", "Fed by");
  pair("alternator.springs", "Load", "alternator.brushB", "Pressed by");
  pair("alternator.shield", "Shields", "alternator.holder", "Protected by");
  pair("alternator.cover", "Fastens to", "alternator.end", "Carries");
  pair("alternator.cover", "Protects", "alternator.regulator", "Under");
  pair("alternator.output", "Supplies", "harness.charge", "Fed by");
  pair("alternator.bush", "Insulates", "alternator.output", "Isolated by");
  pair(
    "alternator.condenser",
    "Connected to",
    "alternator.output",
    "Filtered by",
  );
  pair(
    "alternator.sense",
    "Reference for",
    "alternator.regulator",
    "Senses via",
  );
  pair(
    "alternator.sense",
    "Fed through",
    "distribution.am1",
    "Supplies sense input",
  );
  pair("alternator.ign", "Enables", "alternator.regulator", "Powered via");
  pair("alternator.ign", "Fed through", "distribution.ign", "Supplies");
  pair("alternator.lamp", "Driven by", "alternator.regulator", "Signals via");
  pair(
    "alternator.lamp",
    "Connected through",
    "distribution.chg",
    "Connects to L",
  );
  pair("glow.rail", "Powered by", "harness.glow", "Supplies");
  pair("glow.nuts", "Clamp", "glow.rail", "Held by");
  pair("glow.stem", "Contacts", "glow.rail", "Feeds");
  pair("glow.insulator", "Isolates", "glow.stem", "Insulated by");
  pair("glow.seat", "Part of", "glow.bodies", "Includes");
  pair("glow.seat", "Seats in", "engine.head", "Locates");
  pair("glow.element", "Fed by", "glow.stem", "Feeds");
  pair("glow.element", "Heats", "glow.tips", "Heated by");
  pair("glow.tips", "Supported by", "glow.bodies", "Support");
  pair("preheat.super", "Powered via", "distribution.ign", "Supplies");
  pair("preheat.super", "Monitors", "alternator.lamp", "Signals");
  pair("preheat.super", "Drives", "preheat.indicator", "Controlled by");
  pair("preheat.fixed", "Powered via", "distribution.ign", "Supplies");
  pair("preheat.fixed", "Monitors", "alternator.lamp", "Signals");
  pair("preheat.fixed", "Drives", "preheat.indicator", "Controlled by");
  pair("preheat.connector", "Connects to", "preheat.super", "Uses");
  pair("preheat.connector", "Connects to", "preheat.fixed", "Uses");
  pair("preheat.connector", "Joins", "harness.dash", "Carries");
  pair("preheat.sensor", "Reports to", "preheat.super", "Reads");
  pair("preheat.main", "Controlled by", "preheat.super", "Commands");
  pair("preheat.main", "Power from", "distribution.glow", "Supplies");
  pair("preheat.main", "Feeds", "harness.glow", "Powered by");
  pair("preheat.feedback", "Reports to", "preheat.super", "Monitors via");
  pair("preheat.feedback", "Samples", "glow.rail", "Monitored by");
  pair("preheat.sub", "Controlled by", "preheat.super", "Commands");
  pair("preheat.sub", "Power from", "distribution.glow", "Supplies");
  pair("preheat.sub", "Feeds through", "preheat.resistor", "Supplied by");
  pair("preheat.resistor", "Feeds", "harness.glow", "Second stage via");
  pair("preheat.single", "Controlled by", "preheat.fixed", "Commands");
  pair("preheat.single", "Power from", "distribution.glow", "Supplies");
  pair("preheat.single", "Feeds", "harness.glow", "Powered by");
  pair(
    "preheat.indicator",
    "Fed via ST-2 / ST-9",
    "distribution.engine",
    "Feeds indicator in ST-2 / ST-9",
  );
  pair(
    "preheat.indicator",
    "Fed via W/G 4",
    "distribution.gauge",
    "Feeds indicator in W/G 4",
  );
  pair("distribution.main", "Draws from", "battery.positive", "Feeds");
  pair("distribution.junction", "Supplied by", "distribution.main", "Feeds");
  pair("distribution.am1", "Draws from", "distribution.junction", "Supplies");
  pair("distribution.am2", "Supplies", "startControl.run", "Powered by");
  pair("distribution.am2", "Supplied via", "distribution.am1", "Feeds switch");
  pair(
    "distribution.am1",
    "Protected branch from",
    "battery.positive",
    "Supplies AM1 branch",
  );
  pair(
    "distribution.main",
    "Feeds relay via",
    "startControl.plug12",
    "Supplied via",
  );
  pair(
    "harness.charge",
    "Protected by",
    "distribution.main",
    "Protects output lead",
  );
  pair("distribution.ign", "Feeds fuel cut via", "harness.stop", "Fed through");
  pair(
    "pump.solenoid",
    "Returns to EC on W/G 4",
    "engine.block",
    "Ground for fuel cut on W/G 4",
  );
  pair("distribution.glow", "Draws from", "battery.positive", "Feeds");
  pair("distribution.chg", "In series with", "harness.lamp", "Returns via");
  pair("distribution.ign", "Located in", "distribution.panel", "Holds");
  pair("distribution.engine", "Switched by", "startControl.run", "Supplies");
  pair("distribution.engine", "Located in", "distribution.panel", "Holds");
  pair("distribution.gauge", "Switched by", "startControl.run", "Supplies");
  pair("distribution.gauge", "Located in", "distribution.panel", "Holds");
  pair("distribution.block", "Connected to", "harness.trunk", "Serves");
  pair("distribution.cover", "Clips to", "distribution.block", "Closed by");
  pair(
    "distribution.canRelay",
    "Plugs into",
    "distribution.sockets",
    "Receive",
  );
  pair(
    "distribution.cubeRelay",
    "Plugs into",
    "distribution.sockets",
    "Receive",
  );
  pair("distribution.sockets", "Fit into", "distribution.block", "Locates");
  pair("distribution.panel", "Connected to", "harness.dash", "Feeds");
  pair("distribution.bus", "Located behind", "distribution.panel", "Supports");
  pair("harness.wrap", "Protects", "harness.trunk", "Wrapped by");
  pair("harness.clips", "Secure", "harness.trunk", "Retained by");
  pair("harness.grommet", "Protects", "harness.trunk", "Passes through");
  pair("harness.grommet", "Protects", "harness.dash", "Passes through");
  pair("harness.dash", "Joins", "harness.trunk", "Joins");
  pair("harness.dash", "Connects to", "startControl.switch", "Connected via");
  pair("harness.lamp", "Part of", "harness.dash", "Contains");
  pair("harness.lamp", "Fed by", "distribution.ign", "Supplies");
  pair("harness.earth", "Grounds", "harness.dash", "Returns through");
  pair("harness.charge", "Charges", "battery.positive", "Charged by");
  pair("harness.reg", "Branches from", "harness.trunk", "Includes");
  pair("harness.reg", "Connects", "alternator.ign", "Connected by");
  pair("harness.reg", "Connects", "alternator.sense", "Connected by");
  pair("harness.reg", "Connects", "alternator.lamp", "Connected by");
  pair("harness.trigger", "Branches from", "harness.trunk", "Includes");
  pair("harness.glow", "Routed along", "harness.trunk", "Routes");
  pair("harness.stop", "Branches from", "harness.trunk", "Includes");
  pair("harness.stop", "Supplies", "pump.solenoid", "Fed via");
  pair("harness.shell", "Terminates in", "harness.trunk", "Uses");
  pair("harness.lock", "Clips to", "harness.shell", "Carries");
  pair("harness.seal", "Seat in", "harness.shell", "Locates");
  pair("harness.terminal", "Latch into", "harness.shell", "Holds");
  pair("harness.crimp", "Part of", "harness.terminal", "Includes");
  pair("harness.crimp", "Grip", "harness.wire", "Held by");
  pair("harness.wire", "Pass through", "harness.seal", "Seal around");
  pair("harness.mate", "Mate with", "harness.terminal", "Receive");
  pair("harness.mate", "Locks to", "harness.shell", "Locks to");
  pair("glow.plug1", "Fed by", "glow.rail", "Feeds");
  pair("glow.plug1", "Uses shell design", "glow.bodies", "Used by");
  pair("glow.plug1", "Heated at", "glow.tips", "Heat");
  pair("glow.plug1", "Same cylinder as", "pipes.line1", "Same cylinder as");
  pair("glow.plug1", "Above", "bottom.piston1", "Heated by");
  pair("glow.plug2", "Fed by", "glow.rail", "Feeds");
  pair("glow.plug2", "Uses shell design", "glow.bodies", "Used by");
  pair("glow.plug2", "Heated at", "glow.tips", "Heat");
  pair("glow.plug2", "Same cylinder as", "pipes.line2", "Same cylinder as");
  pair("glow.plug2", "Above", "bottom.piston2", "Heated by");
  pair("glow.plug3", "Fed by", "glow.rail", "Feeds");
  pair("glow.plug3", "Uses shell design", "glow.bodies", "Used by");
  pair("glow.plug3", "Heated at", "glow.tips", "Heat");
  pair("glow.plug3", "Same cylinder as", "pipes.line3", "Same cylinder as");
  pair("glow.plug3", "Above", "bottom.piston3", "Heated by");
  pair("glow.plug4", "Fed by", "glow.rail", "Feeds");
  pair("glow.plug4", "Uses shell design", "glow.bodies", "Used by");
  pair("glow.plug4", "Heated at", "glow.tips", "Heat");
  pair("glow.plug4", "Same cylinder as", "pipes.line4", "Same cylinder as");
  pair("glow.plug4", "Above", "bottom.piston4", "Heated by");
  pair("glow.plug5", "Fed by", "glow.rail", "Feeds");
  pair("glow.plug5", "Uses shell design", "glow.bodies", "Used by");
  pair("glow.plug5", "Heated at", "glow.tips", "Heat");
  pair("glow.plug5", "Same cylinder as", "pipes.line5", "Same cylinder as");
  pair("glow.plug5", "Above", "bottom.piston5", "Heated by");
  pair("glow.plug6", "Fed by", "glow.rail", "Feeds");
  pair("glow.plug6", "Uses shell design", "glow.bodies", "Used by");
  pair("glow.plug6", "Heated at", "glow.tips", "Heat");
  pair("glow.plug6", "Same cylinder as", "pipes.line6", "Same cylinder as");
  pair("glow.plug6", "Above", "bottom.piston6", "Heated by");
}

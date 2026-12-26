// RM184E reference assemblies. Edges describe function, not fitment.
export const coachGroups = {
  panels: {
    name: "Body shell and outer panels",
    scope:
      "Representative side of the wagon and adjoining panels. Joined stampings separate to explain load paths. Confirm extension package and previous repairs. BO-99 and BO-100 describe frame checks only.",
    refs: [
      "BO-5",
      "BO-6",
      "BO-49",
      "BO-51",
      "BO-55",
      "BO-56",
      "BO-92",
      "BO-93",
      "BO-99",
      "BO-100",
    ],
    parts: {
      floor: [
        "Front floor and tunnel",
        "Carries reinforced seat and sill attachments.",
      ],
      cargo: [
        "Rear floor and crossmember",
        "Carries the rear seats and load opening.",
      ],
      sill: [
        "Inner and outer rocker",
        "Closes the lower edge of the door apertures.",
      ],
      apron: [
        "Front apron and cowl",
        "Inner support behind the removable fender.",
      ],
      postA: [
        "A pillar",
        "Supports the front door hinges and windscreen opening.",
      ],
      postB: [
        "B pillar",
        "Separates front and rear apertures. Carries the front striker and rear door hinges.",
      ],
      quarter: [
        "Rear quarter and wheelhouse",
        "Forms the rear door shut face and the fixed body-side window opening.",
      ],
      header: [
        "Rear pillars and header",
        "Surround the rear opening and transfer loads into the shell.",
      ],
      roof: [
        "Roof skin and bows",
        "Spans the side frames above the occupants.",
      ],
      fender: ["Front fender", "Detachable outer panel above the arch."],
      flare: [
        "Wheel opening extension",
        "Wider extension fitted with dedicated retainers on applicable bodies.",
      ],
      mud: ["Mud guard", "Shields the lower return from debris."],
      strip: [
        "Side protection moulding",
        "Adhesive and clip arrangements vary by trim.",
      ],
      step: [
        "Step and brackets",
        "External step supported below the sill. Inspect brackets separately from the rocker.",
      ],
      stops: [
        "Hood cushions",
        "Set the supported height of the closed hood edge.",
      ],
      stay: [
        "Hood damper stay",
        "Supports the open hood. Do not rely on a suspect stay.",
      ],
    },
  },
  frontDoor: {
    name: "Front side door",
    scope:
      "One front door, viewed from inside. Compare manual and powered regulators and semi or full trim. Glass, springs and hinges require supported workshop handling.",
    refs: [
      "BO-7",
      "BO-8",
      "BO-10",
      "BO-11",
      "BO-12",
      "BO-13",
      "BO-14",
      "BO-15",
      "BO-16",
      "BO-17",
    ],
    parts: {
      shell: [
        "Front door pressing",
        "Inner pressing carries the hinge, latch and service openings.",
      ],
      skin: [
        "Outer door skin",
        "Folded around the shell flange. Shown separately for seam inspection.",
      ],
      hinges: [
        "Upper and lower hinges",
        "Carry the door weight at the front pillar.",
      ],
      check: ["Door check", "Limits travel independently of hinge alignment."],
      striker: ["Front door striker", "Receives the latch at the B pillar."],
      latch: [
        "Front lock assembly",
        "Engages the striker and accepts lock and release inputs.",
      ],
      handle: ["Exterior pull", "Acts on the opening rod."],
      key: [
        "Key cylinder",
        "Moves the locking link independently of the exterior pull.",
      ],
      rods: [
        "Lock and release links",
        "Clipped rods transfer the handle and key movements.",
      ],
      inside: [
        "Interior release and bezel",
        "Pulls the opening link from inside.",
      ],
      run: [
        "Rubber glass run",
        "Guides the moving glass around the upper frame.",
      ],
      glass: [
        "Front drop glass",
        "Slides in the run and is supported by the lower channel.",
      ],
      channel: [
        "Lower channel and filler",
        "Cushions the lower glass edge and transfers regulator motion.",
      ],
      reg: [
        "Regulator arms and rollers",
        "Pivoting arms lift the channel. Keep hands clear of spring-loaded hardware.",
      ],
      crank: [
        "Window crank and snap ring",
        "Manual input shaft, handle and retaining clip.",
      ],
      motor: [
        "Front regulator motor",
        "Power window drive on the fitted regulator.",
      ],
      waist: [
        "Outer belt moulding and scraper",
        "Wipes the outside glass. Water can still enter the wet cavity.",
      ],
      drains: [
        "Lower drain slots",
        "Allow water to escape from inside the door.",
      ],
      film: [
        "Service hole cover",
        "Sealed moisture barrier behind the trim routes water back into the door.",
      ],
      card: [
        "Front trim board",
        "Retains armrest, switch and release openings according to trim.",
      ],
      arm: [
        "Armrest and switch base",
        "Mounting arrangement varies with window equipment.",
      ],
      mirror: [
        "Mirror and inner sail cover",
        "Fastens through the leading corner of the frame.",
      ],
    },
  },
  rearDoor: {
    name: "Rear side door",
    scope:
      "Rear passenger door with separate fixed quarter pane. This pane travels with the door and is distinct from the cargo-area quarter window.",
    refs: [
      "BO-18",
      "BO-19",
      "BO-20",
      "BO-21",
      "BO-22",
      "BO-23",
      "BO-24",
      "BO-25",
      "BO-26",
      "BO-27",
      "BO-28",
    ],
    parts: {
      shell: ["Rear door pressing", "Shaped around the rear wheel opening."],
      skin: ["Rear outer skin", "Hem and lower corner follow the wheel arch."],
      hinges: ["Rear hinges", "Support the leading edge of the rear door."],
      check: ["Rear door check", "Restrains opening travel."],
      striker: [
        "Rear side striker",
        "Locates the latch at the rear of the aperture.",
      ],
      latch: [
        "Rear lock and child control",
        "Check child lock position before diagnosing the inner release.",
      ],
      handle: ["Rear outside pull", "Acts on the outside release rod."],
      inside: ["Rear interior release", "Inside release via its own rod."],
      rods: [
        "Control rods and silencer",
        "Links and anti-rattle sleeve between the lock and handles.",
      ],
      division: [
        "Division bar",
        "Separates the moving pane from the small fixed pane.",
      ],
      fixed: ["Door quarter pane", "Small fixed pane behind the division bar."],
      rubber: [
        "Door quarter gasket",
        "Seals the small fixed pane to the rear door frame.",
      ],
      run: [
        "Rear glass run",
        "Guides the moving glass along the division bar.",
      ],
      glass: [
        "Rear drop glass",
        "Moves independently of the fixed quarter pane.",
      ],
      channel: [
        "Glass support channel",
        "Transfers regulator motion to the pane.",
      ],
      reg: ["Rear regulator", "Carries the moving glass through its travel."],
      crank: ["Rear manual crank", "Retained on the splined spindle."],
      motor: ["Rear regulator motor", "Local power window drive where fitted."],
      waist: [
        "Rear belt weatherstrips",
        "Inner and outer wiping lips at the waist.",
      ],
      film: [
        "Rear moisture barrier",
        "Seals the rear service openings behind the trim.",
      ],
      card: [
        "Rear trim board and armrest",
        "Full and semi-trim details vary at the belt edge.",
      ],
    },
  },
  liftGate: {
    name: "Split tailgate",
    scope:
      "Upper liftgate and lower tailboard. Compare against swing-out doors separately. Wiper equipment is independent. Support both leaves before workshop inspection.",
    refs: [
      "BO-29",
      "BO-30",
      "BO-31",
      "BO-32",
      "BO-33",
      "BO-34",
      "BO-35",
      "BO-36",
      "BO-37",
      "BO-67",
      "BO-68",
    ],
    parts: {
      upper: [
        "Upper liftgate frame",
        "Carries the heated backlight and lock mechanism.",
      ],
      hinges: ["Roof hinges", "Suspend the upper frame at the rear header."],
      stays: [
        "Liftgate damper stays",
        "Pair of pressurised stays supports the raised upper frame.",
      ],
      glass: ["Liftgate glass", "Upper backlight in the liftgate opening."],
      gasket: [
        "Backlight weatherstrip",
        "Seals the glazing edge separately from the door aperture seal.",
      ],
      wipe: [
        "Rear wiper spindle",
        "Shaft penetration and motor connection on equipped liftgates.",
      ],
      handle: [
        "Liftgate outside handle",
        "Transfers the release request through the upper lock control.",
      ],
      key: ["Liftgate cylinder", "Selects the lock state."],
      control: ["Upper lock control", "Receives key and handle movement."],
      rods: [
        "Upper release rods",
        "Transmit release travel across the upper frame.",
      ],
      lock: ["Upper latch", "Captures the striker on the lower leaf."],
      striker: [
        "Meeting-edge striker",
        "Joins the two leaves when both are closed.",
      ],
      lower: ["Lower tailboard", "Folds down at the load sill."],
      pivot: ["Lower hinges", "Locate the tailboard at the cargo threshold."],
      pull: [
        "Lower inside handle",
        "Drives the two release links through a central control.",
      ],
      links: ["Lower control links", "Transfer motion to the end locks."],
      ends: ["Lower side locks", "Retain the tailboard at both rear quarters."],
      seal: [
        "Meeting-edge weatherstrip",
        "Seals the joint between liftgate and tailboard.",
      ],
      trim: [
        "Upper and lower trim covers",
        "Shield the controls and service openings.",
      ],
    },
  },
  swingGate: {
    name: "Swing-out rear doors",
    scope:
      "Right and left refer to vehicle sides looking forward. The right leaf has upper and lower retention. Confirm lock arrangement, glass and wipers separately.",
    refs: [
      "BO-38",
      "BO-39",
      "BO-40",
      "BO-41",
      "BO-42",
      "BO-43",
      "BO-44",
      "BO-45",
      "BO-46",
      "BO-47",
    ],
    parts: {
      right: [
        "Right rear leaf",
        "Carries the upper and lower locking mechanism.",
      ],
      left: [
        "Left rear leaf",
        "Carries the exterior release and meeting-edge lock.",
      ],
      hinges: ["Outer hinge pairs", "Attach each leaf to its rear pillar."],
      checks: [
        "Door checks and stops",
        "Limit travel before the panels reach the body.",
      ],
      glass: [
        "Divided rear glass",
        "Separate panes move with their respective doors.",
      ],
      rubber: ["Glass surrounds", "Seal the two glazing perimeters."],
      pull: [
        "Right inside release",
        "Transfers an opening request to the remote control.",
      ],
      control: [
        "Right remote control",
        "Converts handle motion to the upper and lower link strokes.",
      ],
      links: [
        "Vertical lock links",
        "Connect the right remote to the two locks.",
      ],
      top: ["Right upper lock", "Engages at the rear header."],
      bottom: ["Right lower lock", "Engages at the cargo sill."],
      handle: [
        "Left outside handle and cylinder",
        "Moves the left opening and locking links.",
      ],
      rod: [
        "Left opening control link",
        "Connects the outside pull to the left latch.",
      ],
      latch: [
        "Left meeting-edge latch",
        "Captures the mating striker after the right leaf is secure.",
      ],
      seal: ["Centre seam strip", "Closes the vertical joint between leaves."],
      wipe: [
        "Twin wiper spindles",
        "Separate motor and park circuits on equipped doors.",
      ],
      trim: ["Rear door trim panels", "Close the two service apertures."],
    },
  },
  seals: {
    name: "Glazing and weather seals",
    scope:
      "Compare the early gasketed windscreen and fixed or sliding cargo quarter. Confirm actual glazing, replacement history and water entry independently. The first damp trim may be some distance from the leak.",
    refs: [
      "BO-7",
      "BO-18",
      "BO-48",
      "BO-57",
      "BO-60",
      "BO-61",
      "BO-62",
      "BO-65",
      "BO-66",
      "BO-67",
    ],
    parts: {
      screen: ["Windscreen", "Curved laminated glass in the front opening."],
      rubber: [
        "Windscreen weatherstrip",
        "Separate glass and body lips seal the glazing rebate.",
      ],
      reveal: [
        "Windscreen moulding",
        "External finisher on applicable windscreens.",
      ],
      cowl: ["Cowl louvre and seal", "Covers the plenum below the windscreen."],
      front: [
        "Front door perimeter rubber",
        "Compressed between door flange and front opening.",
      ],
      rear: [
        "Rear door perimeter rubber",
        "Continuous rear door seal including the wheel cutout.",
      ],
      back: [
        "Rear opening seal",
        "Check corners and the actual closure type before selecting the section.",
      ],
      fixed: [
        "Fixed cargo glass",
        "One-piece pane in the body quarter opening.",
      ],
      sash: [
        "Sliding quarter sash",
        "Supports the sliding window channels and two panes.",
      ],
      run: ["Sliding glass run", "Guides the overlapping panes in the sash."],
      slider: ["Sliding quarter panes", "Pair of overlapping window panes."],
      centre: [
        "Centre weatherstrip",
        "Seals the vertical overlap in the sliding assembly.",
      ],
      quarter: [
        "Quarter opening rubber",
        "Outer seal around fixed glass or the sliding sash.",
      ],
    },
  },
  roofSlide: {
    name: "Sliding roof",
    scope:
      "Optional factory sliding roof comparison. Check aftermarket openings separately. Keep clear of glass and cables. Drive timing and water tests require a supported assembly.",
    refs: [
      "BO-69",
      "BO-70",
      "BO-71",
      "BO-72",
      "BO-73",
      "BO-74",
      "BO-75",
      "BO-76",
      "BE-90",
      "BE-92",
    ],
    parts: {
      glass: [
        "Sliding roof glass",
        "Moving glass panel indexed to the roof skin.",
      ],
      shim: ["Height shims", "Set glass height on the moving supports."],
      tray: ["Roof drip channel", "Catches water below the glass perimeter."],
      rails: ["Guide rail pair", "Guide both sides of the moving roof."],
      shoes: [
        "Sliding links and shoes",
        "Translate cable movement into lift and slide motion.",
      ],
      cables: ["Drive cables", "Synchronise left and right links."],
      guide: [
        "Cable guide casing",
        "Contains both drive cables near the gear.",
      ],
      motor: [
        "Roof motor and drive gear",
        "Transfers torque to the cable pair.",
      ],
      switch: ["Roof switch", "Command input in the overhead panel."],
      relay: [
        "Roof control relay",
        "Controls motor power according to switch and limit inputs.",
      ],
      deflector: [
        "Wind deflector",
        "Raises at the leading edge of the open aperture.",
      ],
      shade: ["Sunshade and stops", "Slides below the moving glass."],
      bezel: ["Opening trim moulding", "Finishes the headlining edge."],
    },
  },
  trimPack: {
    name: "Cabin and cargo trim",
    scope:
      "Representative cabin side and cargo trim. Check the fitted number of rows, roof type and rear cooler duct before selecting panels or clips.",
    refs: [
      "BO-3",
      "BO-4",
      "BO-62",
      "BO-63",
      "BO-64",
      "BO-69",
      "BO-77",
      "BO-92",
      "BO-93",
    ],
    parts: {
      liner: [
        "Headlining and backing",
        "Covers the underside of the roof bows.",
      ],
      visor: ["Sun visor and holder", "Pivots at the front roof edge."],
      grab: [
        "Assist grip and covers",
        "Secures to reinforced points above the aperture.",
      ],
      aTrim: [
        "Front pillar garnish",
        "Covers the windscreen edge inside the cabin.",
      ],
      bTrim: [
        "Centre pillar garnish",
        "Surrounds the shoulder belt emergence.",
      ],
      dTrim: ["Rear pillar garnish", "Overlaps the quarter window surround."],
      quarter: [
        "Cargo quarter board",
        "Access panel below the body side glass.",
      ],
      vent: [
        "Quarter vent grille",
        "Allows cabin airflow through the trimmed quarter.",
      ],
      duct: [
        "Rear cooling duct",
        "Routes rear discharge air on equipped right-side layouts.",
      ],
      scuff: [
        "Sill scuff plate",
        "Retains the edge of the carpet at the aperture.",
      ],
      carpet: [
        "Floor carpet",
        "Water can migrate below the surface along the underlay.",
      ],
      pad: [
        "Silencer and underfelt",
        "Absorbs sound and can hold moisture against the pan.",
      ],
      clips: [
        "Board clips and grommets",
        "Stem and socket styles vary by location.",
      ],
    },
  },
  dashPanel: {
    name: "Instrument panel and console",
    scope:
      "Representative fascia and removable panels. Verify steering side, heater controls and switch apertures. Restraint-equipped revisions need their own service information.",
    refs: ["BO-77", "BO-78", "BO-79", "BO-80", "BO-81", "BO-82"],
    parts: {
      pad: [
        "Dashboard top pad",
        "Forms the upper fascia below the windscreen.",
      ],
      beam: [
        "Panel reinforcement",
        "Supports the fascia and lower mounting points.",
      ],
      hood: ["Meter hood", "Shields the instrument face from reflections."],
      mask: [
        "Cluster finish panel",
        "Retains switch openings around the instrument pack.",
      ],
      lower: [
        "Driver lower finish panel",
        "Lower fascia around the steering column.",
      ],
      box: ["Glove compartment", "Passenger-side storage bin and pivots."],
      catch: [
        "Glove compartment lock",
        "Secures the glove box to its striker.",
      ],
      centre: ["Centre finish panel", "Frames control and radio apertures."],
      vents: [
        "Centre register pair",
        "Outlet vanes direct air from the plenum.",
      ],
      duct: ["Demister plenum", "Carries discharge to the screen slots."],
      console: ["Floor console", "Covers the centre tunnel between the seats."],
    },
  },
  frontSeat: {
    name: "Front seat and runners",
    scope:
      "Representative front bucket. The manual identifies mountings. Foam, upholstery and latch internals are illustrative. Confirm the installed rails, drive and buckle anchorage. Do not occupy a loose seat.",
    refs: ["BO-83", "BE-97", "BE-98", "BE-99"],
    parts: {
      feet: [
        "Floor mounting feet",
        "Spread seat loads into the reinforced floor points.",
      ],
      bolts: [
        "Seat mounting bolts",
        "Clamp feet to the floor. Identify the exact diagram callout before any service.",
      ],
      fixed: ["Lower tracks", "Fixed channels carry the sliding seat."],
      slides: ["Upper runners", "Move longitudinally in the lower tracks."],
      pawls: ["Locking pawls", "Retain both runners at the selected position."],
      bar: ["Slide release handle", "Links the left and right manual latches."],
      drive: [
        "Power slide drive",
        "Optional motor and shaft system. Confirm actual mechanism and wiring.",
      ],
      pan: ["Cushion frame", "Transmits occupant load into both runners."],
      mat: ["Spring support mat", "Flexible support under the cushion pad."],
      foam: [
        "Cushion foam",
        "Bolsters distribute weight over the spring support.",
      ],
      cover: ["Upholstery and seams", "Cover panels tension over the foam."],
      hinge: ["Recliner pair", "Retains the seat back at the selected angle."],
      back: [
        "Seat back frame",
        "Carries the padded backrest and head restraint guides.",
      ],
      pad: ["Backrest upholstery", "Padded centre insert and side bolsters."],
      head: [
        "Head restraint and guides",
        "Posts locate in the backrest guide sleeves.",
      ],
      shield: ["Outer side shield", "Covers the recliner and seat hardware."],
    },
  },
  rearSeats: {
    name: "Second and third rows",
    scope:
      "Compare second-row sections and alternative third seats in RM184E. Verify every floor reinforcement, seat, belt and seating approval. Empty space is not evidence of an approved seating position.",
    refs: ["BO-84", "BO-85", "BO-88", "BO-89", "BO-90"],
    parts: {
      feet: [
        "Second-row floor feet",
        "Locate the second row at the rear floor.",
      ],
      base: ["Second-row cushion", "Spans the section mountings."],
      hinge: ["Second-row hinge plates", "Guide the folding backrest."],
      back: [
        "Second-row backrest",
        "Folding padded back with separate side hardware.",
      ],
      latch: [
        "Second-row retaining latch",
        "Retains the section in its occupied position.",
      ],
      covers: [
        "Hinge and foot covers",
        "Conceal mounting points and trim edges.",
      ],
      head: [
        "Second-row head restraints",
        "Fit in the installed guide sleeves.",
      ],
      jump: [
        "Individual third seat",
        "Representative separate rear seat with side hardware.",
      ],
      bracket: [
        "Third-seat pivot bracket",
        "Supports the individual rear seat on the body reinforcement.",
      ],
      leg: [
        "Folding support leg",
        "Supports the individual cushion when deployed.",
      ],
      strap: [
        "Stowage strap",
        "Retains the folded individual seat where fitted.",
      ],
      bench: [
        "Third-row bench",
        "Alternative bench layout shown in the chassis reference.",
      ],
      stand: [
        "Bench support frame",
        "Locates the alternative bench on its mounting points.",
      ],
    },
  },
  restraints: {
    name: "Seat belt anchorages",
    scope:
      "Reference belt assemblies. Installation angles, anchor locations and belt types are position specific. Never disassemble, modify or substitute a restraint. Keep affected seats unoccupied pending qualified assessment.",
    refs: ["BO-86", "BO-87", "BO-88", "BO-89", "BO-90", "BO-91", "BE-65"],
    parts: {
      reel: [
        "Emergency locking retractor",
        "Sealed assembly. Locking response depends on mounting angle.",
      ],
      guide: ["Shoulder guide", "Redirects upper webbing at the pillar."],
      web: [
        "Front webbing",
        "Carries restraint load through the guide to the anchorage.",
      ],
      tongue: [
        "Latch plate",
        "Slides along the front webbing and engages its matched buckle.",
      ],
      buckle: ["Buckle and stalk", "Positive tongue retention and release."],
      anchor: [
        "Outer lap anchor",
        "Lower attachment at the reinforced body point.",
      ],
      bolt: [
        "Shoulder fastener and spacer",
        "Position-specific shoulder anchor hardware.",
      ],
      cap: [
        "Upper anchor cover",
        "Cosmetic cover over the shoulder guide attachment.",
      ],
      row2: [
        "Second-row restraint",
        "Confirm the belt and anchorage at each occupied position.",
      ],
      lap: [
        "Manual lap belt",
        "Manual adjustment comparison where specified for that seating position.",
      ],
      row3: [
        "Third-row belt",
        "Use only with the confirmed seating and restraint arrangement.",
      ],
    },
  },
  mounts: {
    name: "Body-to-frame mounts",
    scope:
      "Japan HDJ81V-RNPEX catalogue group 52-51 supplies the cushion names. BO-99 and BO-100 cover frame measurement only. Locations and the enlarged No. 2 stack are illustrative. Confirm position, side, month and modifications before matching hardware.",
    refs: ["BO-99", "BO-100"],
    parts: {
      rails: [
        "Frame rails and outriggers",
        "Representative support locations viewed from above. The front is at the left.",
      ],
      front: [
        "Front mounting pair",
        "Front support cushion family. Compare the production break before selecting hardware.",
      ],
      frontBolt: [
        "No. 1 cushion bolts",
        "Through fasteners for the front support pair.",
      ],
      twoUpper: [
        "No. 2 upper cushions",
        "Separate the floor support from the frame bracket.",
      ],
      twoRight: [
        "No. 2 lower right",
        "Right-side listing changes during 1992. Verify the original part and build date.",
      ],
      twoLeft: [
        "No. 2 lower left",
        "Do not mirror the later right-side listing. Verify the left application separately.",
      ],
      three: [
        "No. 3 upper pair",
        "Intermediate floor support, separate from No. 4 despite shared catalogue numbers.",
      ],
      threeLow: ["No. 3 lower pair", "Lower cushions at the third location."],
      four: ["No. 4 upper pair", "Intermediate rear floor support."],
      fourLow: ["No. 4 lower pair", "Lower cushions at the fourth location."],
      rearR: [
        "Rear right cushion",
        "Handed rear support. Confirm fitted orientation and bracket.",
      ],
      rearL: [
        "Rear left cushion",
        "Left-specific rear support. Compare condition with the opposite side.",
      ],
      end: ["Rear end upper pair", "End supports under the load opening."],
      bracket: [
        "Outrigger section",
        "Enlarged support section for understanding the joint.",
      ],
      sleeve: [
        "Compression sleeve",
        "Illustrates a spacer through the rubber. Verify its actual position and length.",
      ],
      upper: [
        "Upper cushion section",
        "Isolates the body contact face from the support.",
      ],
      lower: [
        "Lower cushion section",
        "Opposes the upper isolator below the bracket.",
      ],
      cups: [
        "Retainers and washers",
        "Illustrative load spreading surfaces. Verify the exact stack at this station.",
      ],
      fastener: [
        "Through fastener",
        "Passes through the example joint. Never infer torque or lift clearance from this model.",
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
export function linkCoach(pair: Pair) {
  pair("panels.floor", "Part of", "cabin.shell", "Includes");
  pair("panels.cargo", "Joined to", "panels.floor", "Joined to");
  pair("panels.sill", "Joined to", "panels.floor", "Joined to");
  pair("panels.apron", "Meets", "panels.floor", "Joined to");
  pair("panels.apron", "Supports", "bonnet.hinges", "Mounted on");
  pair("panels.postA", "Rises from", "panels.sill", "Supports");
  pair("panels.postA", "Meets", "panels.apron", "Joined to");
  pair("panels.postB", "Rises from", "panels.sill", "Supports");
  pair("panels.quarter", "Joined to", "panels.cargo", "Joined to");
  pair("panels.quarter", "Meets", "panels.sill", "Joins");
  pair("panels.header", "Joined to", "panels.quarter", "Joined to");
  pair("panels.roof", "Supported by", "panels.postA", "Supports");
  pair("panels.roof", "Supported by", "panels.postB", "Supports");
  pair("panels.roof", "Meets", "panels.header", "Joins");
  pair("panels.roof", "Part of", "cabin.roof", "Includes");
  pair("panels.fender", "Fastened to", "panels.apron", "Supports");
  pair("panels.fender", "Part of", "cabin.fenders", "Includes");
  pair("panels.flare", "Clips to", "panels.fender", "Carries");
  pair("panels.flare", "Part of", "cabin.arches", "Includes");
  pair("panels.mud", "Fastens to", "panels.fender", "Carries");
  pair("panels.strip", "Attached to", "panels.quarter", "Carries");
  pair("panels.step", "Below", "panels.sill", "Above");
  pair("panels.step", "Part of", "cabin.steps", "Includes");
  pair("panels.stops", "Support", "bonnet.panel", "Rests on");
  pair("panels.stay", "Supports", "bonnet.panel", "Held by");
  pair("panels.stay", "Anchors at", "panels.apron", "Anchors");
  pair("frontDoor.shell", "Part of", "cabin.frontDoors", "Includes");
  pair("frontDoor.skin", "Hemmed to", "frontDoor.shell", "Retains");
  pair("frontDoor.hinges", "Fastened to", "panels.postA", "Supports");
  pair("frontDoor.hinges", "Support", "frontDoor.shell", "Hangs on");
  pair("frontDoor.check", "Restrains", "frontDoor.shell", "Limited by");
  pair("frontDoor.check", "Anchored at", "panels.postA", "Anchors");
  pair("frontDoor.striker", "Mounted to", "panels.postB", "Carries");
  pair("frontDoor.latch", "Engages", "frontDoor.striker", "Captured by");
  pair("frontDoor.latch", "Secured to", "frontDoor.shell", "Carries");
  pair("frontDoor.latch", "Moved by", "doorPack.actuator", "Operates");
  pair("frontDoor.handle", "Outside", "frontDoor.skin", "Carries");
  pair("frontDoor.handle", "Part of", "cabin.handles", "Includes");
  pair("frontDoor.key", "Mounted in", "frontDoor.handle", "Houses");
  pair("frontDoor.rods", "Moved by", "frontDoor.key", "Moves");
  pair("frontDoor.rods", "Moved by", "frontDoor.handle", "Moves");
  pair("frontDoor.rods", "Operate", "frontDoor.latch", "Controlled by");
  pair("frontDoor.inside", "Moves", "frontDoor.rods", "Moved by");
  pair("frontDoor.run", "Clips to", "frontDoor.shell", "Locates");
  pair("frontDoor.glass", "Guided by", "frontDoor.run", "Guides");
  pair("frontDoor.glass", "Part of", "cabin.glass", "Includes");
  pair("frontDoor.channel", "Supports", "frontDoor.glass", "Rests in");
  pair("frontDoor.reg", "Drives", "frontDoor.channel", "Lifted by");
  pair("frontDoor.reg", "Corresponds to", "doorPack.lift", "Shown at");
  pair("frontDoor.crank", "Drives", "frontDoor.reg", "Operated by");
  pair("frontDoor.motor", "Drives", "frontDoor.reg", "Operated by");
  pair("frontDoor.motor", "Detail in", "doorPack.motor", "Installed as");
  pair("frontDoor.waist", "Wipes", "frontDoor.glass", "Wiped by");
  pair("frontDoor.waist", "Clips to", "frontDoor.shell", "Retains");
  pair("frontDoor.drains", "Drain", "frontDoor.shell", "Drains via");
  pair("frontDoor.film", "Seals", "frontDoor.shell", "Sealed by");
  pair("frontDoor.card", "Covers", "frontDoor.film", "Behind");
  pair("frontDoor.card", "Surrounds", "frontDoor.inside", "Passes through");
  pair("frontDoor.arm", "Fastens to", "frontDoor.card", "Supports");
  pair("frontDoor.arm", "Houses", "doorPack.master", "Mounted in");
  pair("frontDoor.mirror", "Mounted to", "frontDoor.shell", "Carries");
  pair("frontDoor.mirror", "Part of", "cabin.mirrors", "Includes");
  pair("rearDoor.shell", "Part of", "cabin.rearDoors", "Includes");
  pair("rearDoor.skin", "Hemmed to", "rearDoor.shell", "Retains");
  pair("rearDoor.hinges", "Mounted to", "panels.postB", "Carries");
  pair("rearDoor.hinges", "Support", "rearDoor.shell", "Hangs on");
  pair("rearDoor.check", "Restrains", "rearDoor.shell", "Limited by");
  pair("rearDoor.check", "Anchored at", "panels.postB", "Anchors");
  pair("rearDoor.striker", "Mounted to", "panels.quarter", "Carries");
  pair("rearDoor.latch", "Engages", "rearDoor.striker", "Captured by");
  pair("rearDoor.latch", "Bolted to", "rearDoor.shell", "Carries");
  pair("rearDoor.handle", "Part of", "cabin.handles", "Includes");
  pair("rearDoor.inside", "Mounted through", "rearDoor.card", "Surrounds");
  pair("rearDoor.rods", "Moved by", "rearDoor.handle", "Moves");
  pair("rearDoor.rods", "Moved by", "rearDoor.inside", "Moves");
  pair("rearDoor.rods", "Operate", "rearDoor.latch", "Controlled by");
  pair("rearDoor.division", "Bolted to", "rearDoor.shell", "Carries");
  pair("rearDoor.fixed", "Retained by", "rearDoor.division", "Retains");
  pair("rearDoor.rubber", "Surrounds", "rearDoor.fixed", "Sealed by");
  pair("rearDoor.rubber", "Seats in", "rearDoor.shell", "Retains");
  pair("rearDoor.run", "Clips into", "rearDoor.division", "Locates");
  pair("rearDoor.glass", "Guided by", "rearDoor.run", "Guides");
  pair("rearDoor.glass", "Part of", "cabin.glass", "Includes");
  pair("rearDoor.channel", "Supports", "rearDoor.glass", "Rests in");
  pair("rearDoor.reg", "Drives", "rearDoor.channel", "Lifted by");
  pair("rearDoor.crank", "Drives", "rearDoor.reg", "Operated by");
  pair("rearDoor.motor", "Drives", "rearDoor.reg", "Operated by");
  pair("rearDoor.motor", "Controlled via", "doorPack.master", "Controls");
  pair("rearDoor.waist", "Wipe", "rearDoor.glass", "Wiped by");
  pair("rearDoor.film", "Seals", "rearDoor.shell", "Sealed by");
  pair("rearDoor.card", "Covers", "rearDoor.film", "Behind");
  pair("liftGate.upper", "Layout of", "cabin.backDoor", "Compare");
  pair("liftGate.hinges", "Mounted to", "panels.header", "Carries");
  pair("liftGate.hinges", "Support", "liftGate.upper", "Hangs on");
  pair("liftGate.stays", "Support", "liftGate.upper", "Held by");
  pair("liftGate.stays", "Anchored at", "panels.header", "Anchors");
  pair("liftGate.glass", "Carries", "accessory.grid", "Applied to");
  pair("liftGate.glass", "Mounted in", "liftGate.upper", "Surrounds");
  pair("liftGate.gasket", "Seals", "liftGate.glass", "Sealed by");
  pair("liftGate.gasket", "Seats in", "liftGate.upper", "Retains");
  pair("liftGate.wipe", "Driven by", "wash.rear", "Drives");
  pair("liftGate.wipe", "Passes through", "liftGate.upper", "Carries");
  pair("liftGate.handle", "Mounted on", "liftGate.upper", "Carries");
  pair("liftGate.key", "Mounted by", "liftGate.handle", "Carries");
  pair("liftGate.control", "Moved by", "liftGate.key", "Moves");
  pair("liftGate.control", "Moved by", "liftGate.handle", "Moves");
  pair("liftGate.rods", "Moved by", "liftGate.control", "Moves");
  pair("liftGate.lock", "Operated by", "liftGate.rods", "Operate");
  pair("liftGate.striker", "Engaged by", "liftGate.lock", "Engages");
  pair("liftGate.striker", "Attached to", "liftGate.lower", "Carries");
  pair("liftGate.lower", "Layout of", "cabin.backDoor", "Compare");
  pair("liftGate.pivot", "Support", "liftGate.lower", "Hangs on");
  pair("liftGate.pivot", "Fastened to", "panels.cargo", "Carries");
  pair("liftGate.pull", "Mounted in", "liftGate.lower", "Carries");
  pair("liftGate.links", "Moved by", "liftGate.pull", "Moves");
  pair("liftGate.ends", "Moved by", "liftGate.links", "Move");
  pair("liftGate.ends", "Latch to", "panels.header", "Retains");
  pair("liftGate.seal", "Contacts", "liftGate.upper", "Sealed by");
  pair("liftGate.seal", "Seats on", "liftGate.lower", "Carries");
  pair("liftGate.trim", "Attached to", "liftGate.lower", "Carries");
  pair("liftGate.trim", "Attached to", "liftGate.upper", "Carries");
  pair("swingGate.right", "Layout of", "cabin.backDoor", "Compare");
  pair("swingGate.left", "Layout of", "cabin.backDoor", "Compare");
  pair("swingGate.hinges", "Support", "swingGate.right", "Hangs on");
  pair("swingGate.hinges", "Support", "swingGate.left", "Hangs on");
  pair("swingGate.hinges", "Fastened to", "panels.header", "Carries");
  pair("swingGate.checks", "Restrain", "swingGate.right", "Limited by");
  pair("swingGate.checks", "Restrain", "swingGate.left", "Limited by");
  pair("swingGate.glass", "Mounted in", "swingGate.left", "Carries");
  pair("swingGate.glass", "Mounted in", "swingGate.right", "Carries");
  pair("swingGate.rubber", "Seal", "swingGate.glass", "Sealed by");
  pair("swingGate.pull", "Mounted on", "swingGate.right", "Carries");
  pair("swingGate.control", "Moved by", "swingGate.pull", "Moves");
  pair("swingGate.links", "Moved by", "swingGate.control", "Moves");
  pair("swingGate.top", "Moved by", "swingGate.links", "Move");
  pair("swingGate.top", "Engages", "panels.header", "Retains");
  pair("swingGate.bottom", "Moved by", "swingGate.links", "Move");
  pair("swingGate.bottom", "Engages", "panels.cargo", "Retains");
  pair("swingGate.handle", "Mounted on", "swingGate.left", "Carries");
  pair("swingGate.rod", "Moved by", "swingGate.handle", "Moves");
  pair("swingGate.latch", "Moved by", "swingGate.rod", "Moves");
  pair("swingGate.latch", "Latches to", "swingGate.right", "Retains");
  pair("swingGate.seal", "Seats on", "swingGate.left", "Carries");
  pair("swingGate.seal", "Contacts", "swingGate.right", "Sealed by");
  pair("swingGate.wipe", "Driven by", "wash.left", "Drives");
  pair("swingGate.wipe", "Driven by", "wash.right", "Drives");
  pair("swingGate.wipe", "Sweep", "swingGate.glass", "Swept by");
  pair("swingGate.trim", "Attached to", "swingGate.left", "Carries");
  pair("swingGate.trim", "Attached to", "swingGate.right", "Carries");
  pair("seals.screen", "Part of", "cabin.glass", "Includes");
  pair("seals.screen", "Swept by", "wash.arms", "Sweep");
  pair("seals.rubber", "Surrounds", "seals.screen", "Sealed by");
  pair("seals.rubber", "Seats against", "panels.postA", "Supports");
  pair("seals.reveal", "Clips to", "seals.rubber", "Retains");
  pair("seals.cowl", "Fastened to", "panels.apron", "Carries");
  pair("seals.cowl", "Below", "seals.screen", "Above");
  pair("seals.front", "Attached to", "frontDoor.shell", "Carries");
  pair("seals.front", "Closes against", "panels.postA", "Contacts");
  pair("seals.rear", "Attached to", "rearDoor.shell", "Carries");
  pair("seals.rear", "Closes against", "panels.postB", "Contacts");
  pair("seals.back", "Mounted to", "panels.header", "Carries");
  pair("seals.back", "Seals", "liftGate.upper", "Sealed by");
  pair("seals.back", "Seals", "swingGate.right", "Sealed by");
  pair("seals.fixed", "Part of", "cabin.glass", "Includes");
  pair("seals.sash", "Mounted in", "panels.quarter", "Carries");
  pair("seals.run", "Seats in", "seals.sash", "Holds");
  pair("seals.slider", "Guided by", "seals.run", "Guides");
  pair("seals.centre", "Seals", "seals.slider", "Sealed by");
  pair("seals.quarter", "Seats in", "panels.quarter", "Locates");
  pair("seals.quarter", "Seals", "seals.fixed", "Sealed by");
  pair("seals.quarter", "Seals", "seals.sash", "Sealed by");
  pair("roofSlide.glass", "Closes opening in", "panels.roof", "Surrounds");
  pair("roofSlide.shim", "Space", "roofSlide.glass", "Spaced by");
  pair("roofSlide.tray", "Below", "roofSlide.glass", "Drains toward");
  pair("roofSlide.tray", "Mounted under", "panels.roof", "Carries");
  pair("roofSlide.rails", "Fastened to", "roofSlide.tray", "Supports");
  pair("roofSlide.shoes", "Run in", "roofSlide.rails", "Guide");
  pair("roofSlide.shoes", "Support", "roofSlide.shim", "Rest on");
  pair("roofSlide.cables", "Move", "roofSlide.shoes", "Moved by");
  pair("roofSlide.guide", "Locates", "roofSlide.cables", "Guided by");
  pair("roofSlide.motor", "Drive", "roofSlide.cables", "Driven by");
  pair(
    "roofSlide.switch",
    "Requests motion from",
    "roofSlide.motor",
    "Controlled via",
  );
  pair("roofSlide.relay", "Reads", "roofSlide.switch", "Commands");
  pair("roofSlide.relay", "Feeds", "roofSlide.motor", "Powered via");
  pair("roofSlide.deflector", "Mounted on", "roofSlide.tray", "Carries");
  pair("roofSlide.shade", "Guided by", "roofSlide.rails", "Guide");
  pair("roofSlide.bezel", "Retains", "trimPack.liner", "Held by");
  pair("trimPack.liner", "Clipped beneath", "panels.roof", "Supports");
  pair("trimPack.liner", "Part of", "cabin.trim", "Includes");
  pair("trimPack.visor", "Overlaps", "trimPack.liner", "Behind");
  pair("trimPack.grab", "Overlaps", "trimPack.liner", "Behind");
  pair("trimPack.aTrim", "Covers", "panels.postA", "Behind");
  pair("trimPack.aTrim", "Alongside", "seals.rubber", "Alongside");
  pair("trimPack.bTrim", "Covers", "panels.postB", "Behind");
  pair("trimPack.dTrim", "Covers", "panels.header", "Behind");
  pair("trimPack.dTrim", "Beside", "seals.quarter", "Beside");
  pair("trimPack.quarter", "Covers", "panels.quarter", "Behind");
  pair("trimPack.quarter", "Meets", "trimPack.dTrim", "Meets");
  pair("trimPack.vent", "Clips to", "trimPack.quarter", "Retains");
  pair("trimPack.duct", "Behind", "trimPack.quarter", "Covers");
  pair("trimPack.duct", "Fed by", "cooler.fanRear", "Feeds");
  pair("trimPack.scuff", "Covers", "panels.sill", "Behind");
  pair("trimPack.carpet", "Held by", "trimPack.scuff", "Retains");
  pair("trimPack.pad", "Under", "trimPack.carpet", "Covers");
  pair("trimPack.pad", "Rests on", "panels.floor", "Supports");
  pair("trimPack.clips", "Retain", "trimPack.quarter", "Held by");
  pair("trimPack.clips", "Retain", "trimPack.dTrim", "Held by");
  pair("dashPanel.pad", "Part of", "cabin.dashboard", "Includes");
  pair("dashPanel.pad", "Supported at", "panels.apron", "Supports");
  pair("dashPanel.beam", "Supports", "dashPanel.pad", "Supported by");
  pair("dashPanel.hood", "Surrounds", "meters.case", "Covered by");
  pair("dashPanel.mask", "Clips to", "dashPanel.hood", "Carries");
  pair("dashPanel.mask", "Frames", "meters.mask", "Behind");
  pair("dashPanel.lower", "Fastened to", "dashPanel.beam", "Carries");
  pair("dashPanel.lower", "Below", "steering.column", "Above");
  pair("dashPanel.box", "Suspended from", "dashPanel.beam", "Carries");
  pair("dashPanel.catch", "Retains", "dashPanel.box", "Latched by");
  pair("dashPanel.centre", "Clips to", "dashPanel.pad", "Locates");
  pair("dashPanel.centre", "Frames", "climate.panel", "Mounted behind");
  pair("dashPanel.centre", "Frames", "accessory.radio", "Mounted behind");
  pair("dashPanel.vents", "Clip to", "dashPanel.centre", "Holds");
  pair("dashPanel.vents", "Correspond to", "heater.vent", "Displayed in");
  pair("dashPanel.duct", "Behind", "dashPanel.pad", "Covers");
  pair("dashPanel.duct", "Fed by", "heater.screen", "Feeds");
  pair("dashPanel.console", "Bolted to", "panels.floor", "Carries");
  pair("frontSeat.feet", "Fasten to", "panels.floor", "Supports");
  pair("frontSeat.feet", "Anchor", "cabin.seats", "Anchored by");
  pair("frontSeat.bolts", "Clamp", "frontSeat.feet", "Secured by");
  pair("frontSeat.fixed", "Mounted on", "frontSeat.feet", "Support");
  pair("frontSeat.slides", "Run in", "frontSeat.fixed", "Guide");
  pair("frontSeat.pawls", "Lock", "frontSeat.slides", "Retained by");
  pair("frontSeat.bar", "Release", "frontSeat.pawls", "Operated by");
  pair("frontSeat.drive", "Position", "frontSeat.slides", "Moved by");
  pair("frontSeat.pan", "Mounted on", "frontSeat.slides", "Support");
  pair("frontSeat.mat", "Hooks into", "frontSeat.pan", "Retains");
  pair("frontSeat.foam", "Supported by", "frontSeat.mat", "Supports");
  pair("frontSeat.cover", "Covers", "frontSeat.foam", "Wrapped by");
  pair("frontSeat.hinge", "Pivots at", "frontSeat.pan", "Supports");
  pair("frontSeat.back", "Held by", "frontSeat.hinge", "Retains");
  pair("frontSeat.pad", "Covers", "frontSeat.back", "Supports");
  pair("frontSeat.head", "Slides into", "frontSeat.back", "Locates");
  pair("frontSeat.shield", "Covers", "frontSeat.hinge", "Behind");
  pair("rearSeats.feet", "Bolted to", "panels.cargo", "Supports");
  pair("rearSeats.base", "Mounted to", "rearSeats.feet", "Carry");
  pair("rearSeats.base", "Part of", "cabin.seats", "Includes");
  pair("rearSeats.hinge", "Fastened to", "rearSeats.base", "Carries");
  pair("rearSeats.back", "Pivots on", "rearSeats.hinge", "Support");
  pair("rearSeats.latch", "Secures", "rearSeats.back", "Retained by");
  pair("rearSeats.covers", "Cover", "rearSeats.hinge", "Behind");
  pair("rearSeats.head", "Fit in", "rearSeats.back", "Carry");
  pair("rearSeats.jump", "Layout of", "cabin.seats", "Includes");
  pair("rearSeats.bracket", "Supports", "rearSeats.jump", "Carried by");
  pair("rearSeats.bracket", "Anchored at", "panels.cargo", "Supports");
  pair("rearSeats.leg", "Supports", "rearSeats.jump", "Supported by");
  pair("rearSeats.strap", "Retains", "rearSeats.jump", "Stowed by");
  pair("rearSeats.bench", "Layout of", "cabin.seats", "Includes");
  pair("rearSeats.stand", "Supports", "rearSeats.bench", "Rests on");
  pair("rearSeats.stand", "Anchored at", "panels.cargo", "Supports");
  pair("restraints.reel", "Anchored at", "panels.postB", "Carries");
  pair("restraints.guide", "Fastened to", "panels.postB", "Supports");
  pair("restraints.web", "Stored on", "restraints.reel", "Retracts");
  pair("restraints.web", "Runs through", "restraints.guide", "Guides");
  pair("restraints.tongue", "Slides on", "restraints.web", "Carries");
  pair("restraints.buckle", "Captures", "restraints.tongue", "Engages");
  pair("restraints.buckle", "Beside", "frontSeat.pan", "Beside");
  pair("restraints.anchor", "Secures", "restraints.web", "Anchored by");
  pair("restraints.anchor", "Fastened to", "panels.floor", "Carries");
  pair("restraints.bolt", "Secures", "restraints.guide", "Held by");
  pair("restraints.cap", "Covers", "restraints.bolt", "Behind");
  pair("restraints.row2", "Serves", "rearSeats.base", "Restrained by");
  pair("restraints.lap", "Alternative at", "restraints.row2", "Compare");
  pair("restraints.row3", "Anchored at", "panels.cargo", "Supports");
  pair("restraints.row3", "Serves", "rearSeats.jump", "Restrained by");
  pair("restraints.row3", "Serves", "rearSeats.bench", "Restrained by");
  pair("mounts.rails", "Detail of", "chassis.rails", "Carries");
  pair("mounts.front", "Supported by", "mounts.rails", "Carries");
  pair("mounts.front", "Supports", "panels.apron", "Rests on");
  pair("mounts.frontBolt", "Secure", "mounts.front", "Retained by");
  pair("mounts.twoUpper", "Rest on", "mounts.rails", "Carry");
  pair("mounts.twoUpper", "Support", "panels.floor", "Supported by");
  pair("mounts.twoRight", "Pairs with", "mounts.twoUpper", "Retained above");
  pair("mounts.twoRight", "Below", "mounts.rails", "Above");
  pair("mounts.twoLeft", "Pairs with", "mounts.twoUpper", "Retained above");
  pair("mounts.twoLeft", "Below", "mounts.rails", "Above");
  pair("mounts.three", "Rest on", "mounts.rails", "Carry");
  pair("mounts.three", "Support", "panels.floor", "Supported by");
  pair("mounts.threeLow", "Pair with", "mounts.three", "Paired with");
  pair("mounts.four", "Rest on", "mounts.rails", "Carry");
  pair("mounts.four", "Support", "panels.cargo", "Supported by");
  pair("mounts.fourLow", "Pair with", "mounts.four", "Paired with");
  pair("mounts.rearR", "Mounted on", "mounts.rails", "Carries");
  pair("mounts.rearR", "Supports", "panels.cargo", "Supported by");
  pair("mounts.rearL", "Mounted on", "mounts.rails", "Carries");
  pair("mounts.rearL", "Supports", "panels.cargo", "Supported by");
  pair("mounts.end", "Rest on", "mounts.rails", "Carry");
  pair("mounts.end", "Support", "panels.header", "Supported by");
  pair("mounts.bracket", "Detail of", "mounts.rails", "Includes");
  pair("mounts.bracket", "Supports", "mounts.twoUpper", "Seated on");
  pair("mounts.sleeve", "Passes through", "mounts.bracket", "Locates");
  pair("mounts.upper", "Section of", "mounts.twoUpper", "Enlarged as");
  pair("mounts.upper", "Seats on", "mounts.bracket", "Supports");
  pair("mounts.lower", "Under", "mounts.bracket", "Above");
  pair("mounts.lower", "Surrounds", "mounts.sleeve", "Passes through");
  pair("mounts.cups", "Bear on", "mounts.upper", "Retained by");
  pair("mounts.cups", "Bear on", "mounts.lower", "Retained by");
  pair("mounts.fastener", "Passes through", "mounts.sleeve", "Locates");
  pair("mounts.fastener", "Clamps", "mounts.cups", "Clamped by");
}

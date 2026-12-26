// RM184E reference assemblies. Edges describe function, not fitment.
export const runningGroups = {
  frontRide: {
    name: "Front suspension",
    scope:
      "Live front axle with leading arms and a lateral rod. One representative coil and shock station. Verify spring markings, ride height, caster correction and stabilizer hardware.",
    refs: ["SA-3", "SA-67", "SA-68", "SA-70", "SA-73", "SA-75", "SA-76"],
    parts: {
      tower: ["Frame spring seat", "Transfers spring load into the chassis."],
      stop: [
        "Front spring follow",
        "Internal rubber travel stop and mounting stud.",
      ],
      coil: [
        "Front coil spring",
        "Supports static weight. Compare seat position and spring markings side to side.",
      ],
      seat: [
        "Axle spring saddle",
        "Locates the end of the spring on the front beam.",
      ],
      shock: [
        "Front shock body",
        "Hydraulic damper, separate from the coil. Check for wet oil and bent mounts.",
      ],
      rod: [
        "Polished piston rod",
        "Moves through the damper seal under suspension travel.",
      ],
      top: [
        "Upper cushions and cups",
        "Opposed cushions isolate the top stud at the frame bracket.",
      ],
      foot: ["Lower cushions and cups", "Isolate the lower stud at the axle."],
      arm: [
        "Leading arm",
        "Two axle pivots and a frame eye locate the beam longitudinally and control caster.",
      ],
      axleEyes: [
        "Axle end bushes",
        "Bonded rubber sleeves position both leading-arm eyes.",
      ],
      frameEye: [
        "Frame end bush",
        "Allows the arm to pivot at the chassis. Verify slit orientation with the applicable drawing.",
      ],
      pins: [
        "Leading arm pivot bolts",
        "Clamp the inner sleeves. Record movement at each interface separately.",
      ],
      lateral: [
        "Front Panhard rod",
        "Controls sideways beam movement. Compare axle centring with ride height.",
      ],
      lateralAxle: [
        "Panhard axle bush",
        "Axle-side sleeve and bolt take transverse load.",
      ],
      lateralFrame: [
        "Panhard frame bush",
        "Frame-side pivot of the lateral locating rod.",
      ],
      bar: [
        "Front stabilizer bar",
        "Torsion member couples left and right wheel movement.",
      ],
      mounts: [
        "Front bar cushions and brackets",
        "Rubber pivots support the stabilizer without clamping it solid.",
      ],
      links: [
        "Front end attachments",
        "Stud, cushion and retainer stacks transmit relative wheel travel.",
      ],
    },
  },
  rearRide: {
    name: "Rear suspension",
    scope:
      "Four longitudinal links and a transverse Panhard rod locate the live rear axle. One upper and lower pair shown. Check any lift against hose travel and the brake load linkage.",
    refs: [
      "SA-145",
      "SA-146",
      "SA-148",
      "SA-151",
      "SA-153",
      "SA-154",
      "SA-156",
      "BR-66",
    ],
    parts: {
      tower: ["Rear frame seat", "Upper spring reaction at the chassis."],
      pad: [
        "Rear spring insulator",
        "Isolates the coil end from the upper seat.",
      ],
      stop: ["Rear spring follow", "Rubber travel stop inside the rear coil."],
      coil: [
        "Rear coil spring",
        "Compare unloaded trim with both springs seated and the vehicle load recorded.",
      ],
      seat: ["Rear axle spring saddle", "Positions the lower end of the coil."],
      shock: [
        "Rear shock body",
        "Provides damping between rear axle and chassis.",
      ],
      rod: [
        "Rear shock rod",
        "Polished rod and top stud. Inspect the exposed surface and seal area.",
      ],
      top: [
        "Top bracket and cushions",
        "Two cushions with retainers and a separate mounting bracket.",
      ],
      foot: [
        "Lower eye and cushions",
        "Through bolt, eye cushions and retainers at the axle bracket.",
      ],
      upper: [
        "Upper control arm",
        "Shorter link helps control axle rotation with the lower arm.",
      ],
      upperEyes: [
        "Upper arm bushes",
        "Bonded joints at the frame and axle ends.",
      ],
      lower: [
        "Lower control arm",
        "Carries longitudinal braking and drive loads.",
      ],
      lowerEyes: [
        "Lower arm bushes",
        "Check for sleeve movement and rubber separation at each end.",
      ],
      pins: [
        "Arm bolts and plate washers",
        "End hardware clamps the inner sleeves after the suspension settles.",
      ],
      lateral: [
        "Rear Panhard rod",
        "Controls sideways movement between axle and chassis.",
      ],
      lateralEyes: [
        "Rear lateral rod pivots",
        "Inspect at both brackets. Height changes can shift the axle sideways.",
      ],
      bar: [
        "Rear stabilizer bar",
        "Couples left and right roll motion through torsion.",
      ],
      mounts: [
        "Rear bar pivots",
        "Split cushions retained by formed brackets.",
      ],
      links: [
        "Rear links and clamps",
        "Isolated end connections transmit movement to the bar.",
      ],
    },
  },
  steerPump: {
    name: "Power steering pump",
    scope:
      "HDJ and HZJ gear-driven pump. The FJ belt drive has a separate design. Confirm housing marks, pressure line and valve selection on the actual pump.",
    refs: [
      "SR-28",
      "SR-33",
      "SR-35",
      "SR-38",
      "SR-47",
      "SR-49",
      "SR-50",
      "SR-53",
    ],
    parts: {
      tank: [
        "Steering fluid reservoir",
        "Supplies deaerated fluid to the pump. Line routing is simplified.",
      ],
      inlet: [
        "Suction hose and inlet pipe",
        "A poor inlet seal can admit air without a large external leak.",
      ],
      drive: ["Helical drive gear", "Takes drive from the engine gear train."],
      nut: [
        "Drive gear locknut",
        "Retains the gear against the shaft shoulder.",
      ],
      key: ["Woodruff key", "Half-moon key indexes gear to shaft."],
      front: [
        "Front pump housing",
        "Machined bearing seat and mating face at the timing case.",
      ],
      seal: [
        "Shaft oil seal",
        "Separates the pump cavity from the gear drive.",
      ],
      bearing: [
        "Rotor shaft bearing",
        "Supports the drive shaft close to the gear.",
      ],
      clips: [
        "Shaft and housing snap rings",
        "Axial retention for the shaft bearing.",
      ],
      shaft: ["Rotor shaft", "Drives the splined rotor inside the cam ring."],
      rotor: ["Slotted pump rotor", "Radial slots guide individual vanes."],
      vanes: [
        "Vane plates",
        "Slide against the cam track, changing chamber volume as the rotor turns.",
      ],
      cam: [
        "Cam ring",
        "Profile defines the working chamber volume. Inspect with rotor and vane set.",
      ],
      dowel: ["Straight locating pin", "Registers the ring to the housing."],
      plate: [
        "Pressure plate",
        "Closes the working chambers on the rear side.",
      ],
      spring: ["Pressure plate spring", "Keeps the pressure plate seated."],
      joint: ["Housing O-rings", "Seal the body joint and mounting face."],
      rear: [
        "Rear housing",
        "Contains pressure plate seat and matched flow valve bore.",
      ],
      valve: [
        "Flow control spool",
        "Meters excess flow. Match the valve mark to the rear housing.",
      ],
      bias: [
        "Flow valve spring",
        "Controls spool bias independently of the pressure plate spring.",
      ],
      plug: [
        "Valve lock screw and seal",
        "Closes the spring end of the regulator bore.",
      ],
      outlet: [
        "Pressure union and hose",
        "Carries pressurised oil to the steering gear.",
      ],
    },
  },
  steerBox: {
    name: "Steering gear & linkage",
    scope:
      "Recirculating-ball steering box and external linkage. Standard and progressive assist share the mechanical path. Verify steering side and rod geometry before ordering.",
    refs: [
      "SR-3",
      "SR-28",
      "SR-54",
      "SR-56",
      "SR-59",
      "SR-63",
      "SR-65",
      "SR-69",
      "SR-71",
      "SR-73",
    ],
    parts: {
      housing: [
        "Steering gear housing",
        "Supports the cross shaft and contains the assist cylinder.",
      ],
      rotary: [
        "Rotary control valve",
        "Directs pressurised fluid to the appropriate side of the power piston.",
      ],
      return: [
        "Return union and hose",
        "Low-pressure route from control valve to reservoir.",
      ],
      worm: [
        "Worm shaft",
        "Helical drive through the recirculating ball circuit.",
      ],
      balls: [
        "Ball circuit",
        "Rolling contact inside the matched worm and piston nut. The exposed track is illustrative.",
      ],
      piston: [
        "Power piston nut",
        "Hydraulic and mechanical inputs combine at this toothed piston.",
      ],
      rings: [
        "Piston sealing rings",
        "Backing and low-friction rings limit internal bypass.",
      ],
      sector: [
        "Cross shaft and sector teeth",
        "Converts piston travel into pitman arm rotation.",
      ],
      bearings: [
        "Cross shaft needle bearings",
        "Support the sector under steering loads.",
      ],
      seals: [
        "Sector shaft seal stack",
        "Spacer, snap ring and seals at the pitman end.",
      ],
      cover: ["End cover and O-ring", "Closes the upper cross shaft bore."],
      adjust: [
        "Adjusting screw and locknut",
        "Controls sector engagement. Preserve the factory preload procedure.",
      ],
      plunger: [
        "Plunger, guide and spring",
        "Spring-loaded guide assembly in the gear housing.",
      ],
      solenoid: [
        "PPS control solenoid",
        "Progressive steering valve changes assist in response to the control signal.",
      ],
      ecu: [
        "PPS controller",
        "Uses speed information to control the pressure valve.",
      ],
      speed: [
        "PPS speed input",
        "Speed signal to the steering controller. Check the fitted wiring diagram.",
      ],
      pitman: ["Pitman arm", "Splined output lever at the gear."],
      relay: ["Relay rod", "Transfers pitman arm movement to the knuckle arm."],
      tie: ["Tie rod", "Links both knuckles and establishes toe."],
      joints: [
        "Ball studs and sockets",
        "Tapered studs articulate at the rod ends.",
      ],
      retainers: [
        "Castle nuts and cotters",
        "Positive retention at the steering tapers.",
      ],
      clamps: ["Rod end clamps", "Lock threaded rod-end settings."],
      damper: [
        "Steering damper",
        "Damps rapid linkage movement. Check joints and axle location before attributing shimmy to damping.",
      ],
      hinge: [
        "Damper pivot bracket",
        "Provides a fixed reaction for the damper.",
      ],
    },
  },
  pedal: {
    name: "Brake booster & master",
    scope:
      "Early tandem vacuum booster and dual piston master cylinder. Confirm booster design and hydraulic layout before using any reference.",
    refs: ["BR-6", "BR-7", "BR-9", "BR-11", "BR-15", "BR-18", "BR-23", "BR-26"],
    parts: {
      pedal: [
        "Brake pedal and pivot",
        "Transfers foot force through the clevis. Check movement and reserve separately.",
      ],
      switch: [
        "Stop lamp switch",
        "Senses pedal return. Its position can affect pedal return clearance.",
      ],
      clevis: [
        "Clevis, pin and input rod",
        "Connects the pedal lever to the booster input.",
      ],
      boot: [
        "Input boot and filter",
        "Protect the booster air inlet and input rod.",
      ],
      plunger: ["Plunger valve", "Controls admission of air to the booster."],
      back: [
        "Booster rear shell",
        "Carries the pedal-side mounting studs and input seal.",
      ],
      valve: [
        "Booster valve body",
        "Distributes vacuum and atmospheric pressure across the two stages.",
      ],
      second: ["No. 2 diaphragm", "Rear flexible pressure boundary."],
      plate2: [
        "No. 2 diaphragm plate",
        "Transmits rear diaphragm force to the valve body.",
      ],
      middle: ["Centre plate and seal", "Separates the two diaphragm stages."],
      first: ["No. 1 diaphragm", "Front pressure boundary of the booster."],
      plate1: [
        "No. 1 diaphragm plate",
        "Transmits front diaphragm force to the valve body.",
      ],
      reaction: [
        "Reaction disc",
        "Provides feedback at the pushrod interface.",
      ],
      return: [
        "Booster return spring",
        "Restores the booster mechanism when pedal load falls.",
      ],
      front: ["Booster front shell", "Supports the master cylinder flange."],
      push: [
        "Output pushrod",
        "Transfers boosted force to the first piston. Incorrect projection may cause drag or lost travel.",
      ],
      bore: [
        "Master cylinder body",
        "Common precision bore and mounting ears for both circuits.",
      ],
      primary: [
        "No. 1 piston and spring",
        "Receives pushrod load and builds hydraulic pressure.",
      ],
      secondary: [
        "No. 2 piston and spring",
        "Second pressure stage in the tandem master.",
      ],
      stop: [
        "Stopper bolt and gasket",
        "Limits secondary piston travel through the master body.",
      ],
      ring: [
        "Master snap ring and boot",
        "Retain the rear piston and protect the pushrod opening.",
      ],
      tank: [
        "Brake fluid reservoir",
        "Supplies the replenishing ports for both piston stages.",
      ],
      cap: [
        "Cap, strainer and level lead",
        "Protect the fill opening and provide a low level signal.",
      ],
      grommets: [
        "Reservoir grommets",
        "Seal both reservoir outlets into the cylinder casting.",
      ],
    },
  },
  vacuum: {
    name: "Brake vacuum pump",
    scope:
      "Diesel gear-driven vacuum pump and oil pipe. Distinguish the pump check valve from the gasoline booster check-valve arrangement.",
    refs: ["BR-28", "BR-29", "BR-30", "BR-31", "BR-32", "BR-33"],
    parts: {
      gear: ["Vacuum pump gear", "Gear input on the engine timing case."],
      key: [
        "Gear key and nut",
        "Index and retain the gear on the rotor shaft.",
      ],
      case: [
        "Pump casing",
        "Eccentric working bore. Check the track and locating surfaces.",
      ],
      mount: ["Mounting O-ring", "Seals the flange at the gear case."],
      bearing: [
        "Bearing and snap ring",
        "Locate the rotor shaft in the casing.",
      ],
      shaft: ["Vacuum rotor shaft", "Drives the slotted rotor."],
      rotor: ["Vacuum pump rotor", "Runs eccentrically inside the casing."],
      blades: [
        "Vacuum pump blades",
        "Sliding blades sweep the bore to evacuate the booster.",
      ],
      cover: [
        "End cover and dowel",
        "Closes the working chamber and locates the check valve.",
      ],
      seal: ["Cover O-ring", "Seals the end cover to the pump."],
      check: [
        "Pump check valve",
        "Allows air from the booster hose to the pump and restricts reverse flow.",
      ],
      hose: [
        "Vacuum hose and clamp",
        "Carries air from the booster. Confirm hose integrity before condemning the pump.",
      ],
      oil: [
        "Oil pipe and banjo fittings",
        "Engine oil lubricates the pump. Inspect pipe and joint seals for leakage.",
      ],
    },
  },
  bias: {
    name: "Rear brake load valve",
    scope:
      "Mechanical load sensing proportioning and bypass valve, where fitted. A lift or altered axle bracket changes the linkage position. Confirm circuit routing before any pressure comparison.",
    refs: [
      "BR-66",
      "BR-67",
      "BR-68",
      "BR-69",
      "BR-70",
      "BR-71",
      "BR-72",
      "SA-145",
    ],
    parts: {
      body: [
        "LSP & BV assembly",
        "Controls rear brake pressure according to suspension movement. Internal calibration remains sealed.",
      ],
      tube: [
        "Brake tubes and unions",
        "Feed from the master cylinder and related bypass circuit. Port layout is illustrative.",
      ],
      bleed: [
        "Bleeder screw and cap",
        "High point for service of the valve circuit.",
      ],
      frame: ["Frame bracket", "Fixed mounting datum for the valve."],
      plate: [
        "Set plate and bolts",
        "Locate the valve relative to the bracket.",
      ],
      spring: [
        "Load sensing spring",
        "Translates axle-to-frame distance into a valve input.",
      ],
      clip: [
        "Spring clip and washers",
        "Retain the sensing spring at its pivots.",
      ],
      boot: [
        "Linkage boot and bush",
        "Protect the spring connection from dirt and water.",
      ],
      first: ["No. 1 shackle", "Upper part of the adjustable link."],
      second: [
        "No. 2 shackle and locknut",
        "Link length affects the pressure curve. Never infer a setting from ride height alone.",
      ],
      pin: [
        "Pin, cushions and collars",
        "Allow articulation at the axle bracket.",
      ],
      axle: ["Axle shackle bracket", "Moving datum for the sensing linkage."],
    },
  },
  frontBrake: {
    name: "Front four-piston brake",
    scope:
      "Fixed opposed-piston front caliper. Confirm rotor family and pad market. The early Australian and other-market wear limits differ.",
    refs: ["BR-34", "BR-35", "BR-37", "BR-38", "BR-39", "BR-40", "SA-15"],
    parts: {
      disc: [
        "Vented front rotor",
        "Friction faces joined by internal vanes. Verify bearing play before attributing runout to the disc.",
      ],
      hat: [
        "Rotor mounting bell",
        "Bolts the disc to the hub. Debris at this interface can distort the running plane.",
      ],
      body: [
        "Four-piston caliper",
        "Fixed casting straddles the rotor. Piston banks apply both pads directly.",
      ],
      pipe: [
        "Front brake tube",
        "Supplies hydraulic pressure to the fixed caliper.",
      ],
      bleed: [
        "Caliper bleeder",
        "Closes the bleed port at the upper end of the caliper.",
      ],
      inner: [
        "Inboard pad",
        "Friction material and steel backing plate on the knuckle side.",
      ],
      outer: ["Outboard pad", "Opposing friction material and backing plate."],
      shim: [
        "Anti-squeal shims",
        "Interface between piston faces and pad backs.",
      ],
      wear: [
        "Pad wear indicator plate",
        "Contact with the rotor can produce a warning squeal.",
      ],
      pins: [
        "Pad retaining pins",
        "Locate pad ears through the fixed caliper.",
      ],
      wire: [
        "Pin retaining clip",
        "Secures both retaining pins against migration.",
      ],
      spring: [
        "Anti-rattle spring",
        "Applies spring tension to control pad movement.",
      ],
      seal: [
        "Four hydraulic seals",
        "Square-section seals contain pressure and support piston recovery.",
      ],
      boots: [
        "Dust boots and set rings",
        "Protect the exposed piston surfaces.",
      ],
      in1: [
        "Inboard piston 1",
        "One of four opposed pistons. Numbered here by position within each bank for inspection.",
      ],
      in2: [
        "Inboard piston 2",
        "One of four opposed pistons. Numbered here by position within each bank for inspection.",
      ],
      out1: [
        "Outboard piston 1",
        "One of four opposed pistons. Numbered here by position within each bank for inspection.",
      ],
      out2: [
        "Outboard piston 2",
        "One of four opposed pistons. Numbered here by position within each bank for inspection.",
      ],
    },
  },
  rearDisc: {
    name: "Rear disc & parking brake",
    scope:
      "Floating single-piston service brake. The mechanical parking shoes work inside the rotor hat. Compare the separate rear drum system if fitted.",
    refs: [
      "BR-50",
      "BR-51",
      "BR-53",
      "BR-54",
      "BR-55",
      "BR-57",
      "BR-60",
      "BR-62",
      "BR-65",
    ],
    parts: {
      disc: ["Rear rotor", "Rear disc friction faces for service braking."],
      hat: [
        "Parking drum inside rotor",
        "Inner cylindrical track is the parking shoe surface. Its diameter limit differs from a rear service drum.",
      ],
      bracket: [
        "Torque plate",
        "Carries pad supports and reacts caliper torque.",
      ],
      body: [
        "Sliding caliper",
        "Moves on guide pins so a single piston can clamp both pads.",
      ],
      line: [
        "Rear disc hydraulic line",
        "Flexible connection accommodates caliper movement.",
      ],
      bleed: ["Bleed screw", "Closes the hydraulic bleed port."],
      piston: [
        "Rear brake piston",
        "Applies the inner pad and reacts through the sliding caliper.",
      ],
      seal: ["Rear piston seal", "Seals the hydraulic piston bore."],
      boot: ["Piston boot and ring", "Protects the outer piston wall."],
      main: ["Sliding main pin", "Guides the primary caliper slide."],
      sub: ["Sliding sub pin", "Second guide for the floating body."],
      bush: ["Sliding bush and boots", "Seal and support the guide surfaces."],
      inner: ["Inner rear pad", "Piston-side pad."],
      outer: ["Outer rear pad", "Applied by movement of the caliper bridge."],
      shims: [
        "Pad shims and indicator",
        "Damp backing plate vibration and indicate lining wear.",
      ],
      supports: [
        "Pad support plates",
        "Allow pads to move at the torque plate abutments.",
      ],
      back: [
        "Parking brake backplate",
        "Supports the separate mechanical brake.",
      ],
      shoes: [
        "Parking brake shoes",
        "Small curved linings press against the inside of the rotor hat.",
      ],
      hold: [
        "Hold-down springs and pins",
        "Keep the parking shoes aligned on the backplate.",
      ],
      springs: [
        "Return and tension springs",
        "Retract the parking shoes when the cable releases.",
      ],
      lever: [
        "Parking lever and shim",
        "Converts cable movement into shoe travel.",
      ],
      strut: [
        "Shoe strut and spring",
        "Transfers lever movement across the shoe pair.",
      ],
      adjust: [
        "Parking shoe adjuster",
        "Sets rest position independently of cable travel.",
      ],
      cable: [
        "Parking cable and bellcrank",
        "Mechanical input to the parking brake.",
      ],
    },
  },
  rearDrum: {
    name: "Rear drum brake",
    scope:
      "Rear service drum with hydraulic wheel cylinder and mechanical parking linkage. These shoes serve both functions.",
    refs: [
      "BR-41",
      "BR-42",
      "BR-43",
      "BR-44",
      "BR-46",
      "BR-47",
      "BR-48",
      "BR-49",
    ],
    parts: {
      drum: [
        "Rear service drum",
        "Internal friction track for both braking functions.",
      ],
      back: [
        "Backing plate",
        "Carries the wheel cylinder, anchors and shoe contact pads.",
      ],
      cylinder: [
        "Wheel cylinder body",
        "Hydraulic bore spreads both shoe ends.",
      ],
      pipe: [
        "Rear drum brake tube",
        "Supplies the double-ended wheel cylinder.",
      ],
      bleed: ["Wheel cylinder bleeder", "Closes the bleed port."],
      pistons: [
        "Wheel cylinder pistons",
        "Opposed pistons transmit pressure to the shoes.",
      ],
      cups: ["Piston cups", "Flexible seals contain hydraulic pressure."],
      boots: [
        "Wheel cylinder boots",
        "Exclude dust and moisture from the cylinder ends.",
      ],
      expander: ["Cylinder spring", "Biases the internal seal stack."],
      front: ["Front shoe", "Forward-facing lined shoe of the pair."],
      rear: ["Rear shoe", "Rear-facing shoe carries parking hardware."],
      return: [
        "Shoe return spring",
        "Restores shoe position at the upper end.",
      ],
      anchor: ["Anchor spring", "Holds the lower ends at the anchor."],
      hold: [
        "Hold-down pins, cups and springs",
        "Keep both shoes seated against the backplate.",
      ],
      adjust: [
        "Threaded shoe adjuster",
        "Sets the working diameter of the shoe pair.",
      ],
      pawl: [
        "Automatic adjusting lever",
        "Indexes the threaded adjuster as clearance develops.",
      ],
      spring: [
        "Adjusting lever spring",
        "Biases the lever against the adjuster teeth.",
      ],
      lever: [
        "Parking brake shoe lever",
        "Operates the rear shoe mechanically.",
      ],
      bell: [
        "Bellcrank and boot",
        "Transfers cable force through the backing plate.",
      ],
      cable: [
        "Parking cable and pulley",
        "Routes mechanical pull to the bellcrank.",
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
export function linkRunning(pair: Pair) {
  pair("frontRide.tower", "Part of", "chassis.rails", "Carry");
  pair("frontRide.stop", "Mounted to", "frontRide.tower", "Holds");
  pair("frontRide.coil", "Loads", "frontRide.tower", "Supports");
  pair("frontRide.coil", "Bears on", "frontRide.seat", "Supports");
  pair("frontRide.coil", "Details", "chassis.springs", "Front station");
  pair("frontRide.seat", "Welded to", "frontAxle.beam", "Carries");
  pair("frontRide.shock", "Details", "chassis.dampers", "Front station");
  pair("frontRide.rod", "Slides in", "frontRide.shock", "Guides");
  pair("frontRide.top", "Clamp", "frontRide.rod", "Located by");
  pair("frontRide.top", "Mount to", "chassis.rails", "Support");
  pair("frontRide.foot", "Locate", "frontRide.shock", "Mounted by");
  pair("frontRide.foot", "Mount to", "frontAxle.beam", "Carries");
  pair("frontRide.arm", "Locates", "frontAxle.beam", "Located by");
  pair("frontRide.axleEyes", "Pressed into", "frontRide.arm", "Carries");
  pair("frontRide.axleEyes", "Retained by", "frontRide.pins", "Clamp");
  pair("frontRide.frameEye", "Supports", "frontRide.arm", "Pivots in");
  pair("frontRide.frameEye", "Connects to", "chassis.rails", "Anchor");
  pair("frontRide.frameEye", "Retained by", "frontRide.pins", "Clamp");
  pair(
    "frontRide.lateral",
    "Locates laterally",
    "frontAxle.beam",
    "Located by",
  );
  pair("frontRide.lateralAxle", "Locates", "frontRide.lateral", "Seated in");
  pair("frontRide.lateralAxle", "Mounted to", "frontAxle.beam", "Anchors");
  pair("frontRide.lateralFrame", "Locates", "frontRide.lateral", "Seated in");
  pair("frontRide.lateralFrame", "Mounted to", "chassis.rails", "Anchor");
  pair("frontRide.bar", "Turns in", "frontRide.mounts", "Support");
  pair("frontRide.bar", "Loaded by", "frontRide.links", "Load");
  pair("frontRide.links", "React against", "frontAxle.beam", "Loads");
  pair("rearRide.tower", "Part of", "chassis.rails", "Carry");
  pair("rearRide.pad", "Seats in", "rearRide.tower", "Holds");
  pair("rearRide.stop", "Secured to", "rearRide.tower", "Supports");
  pair("rearRide.coil", "Loads", "rearRide.pad", "Locates");
  pair("rearRide.coil", "Bears on", "rearRide.seat", "Supports");
  pair("rearRide.coil", "Details", "chassis.springs", "Rear station");
  pair("rearRide.seat", "Mounted on", "axles.rear", "Carries");
  pair("rearRide.shock", "Details", "chassis.dampers", "Rear station");
  pair("rearRide.rod", "Runs in", "rearRide.shock", "Guides");
  pair("rearRide.top", "Clamp", "rearRide.rod", "Mounted in");
  pair("rearRide.top", "Locate on", "chassis.rails", "Anchor");
  pair("rearRide.foot", "Connect", "rearRide.shock", "Mounted by");
  pair("rearRide.foot", "Connect to", "axles.rear", "Anchors");
  pair("rearRide.upper", "Locates", "axles.rear", "Located by");
  pair("rearRide.upper", "Runs through", "rearRide.upperEyes", "Support");
  pair("rearRide.upperEyes", "Secured by", "rearRide.pins", "Retain");
  pair("rearRide.upperEyes", "Connect to", "chassis.rails", "Anchor");
  pair("rearRide.lower", "Locates", "axles.rear", "Located by");
  pair("rearRide.lower", "Runs through", "rearRide.lowerEyes", "Support");
  pair("rearRide.lowerEyes", "Secured by", "rearRide.pins", "Retain");
  pair("rearRide.lowerEyes", "Connect to", "chassis.rails", "Anchor");
  pair("rearRide.lateral", "Locates laterally", "axles.rear", "Located by");
  pair("rearRide.lateralEyes", "Support", "rearRide.lateral", "Located by");
  pair("rearRide.lateralEyes", "Connect to", "chassis.rails", "Anchor");
  pair("rearRide.bar", "Turns in", "rearRide.mounts", "Support");
  pair("rearRide.bar", "Loaded by", "rearRide.links", "Load");
  pair("rearRide.links", "React against", "axles.rear", "Loads");
  pair("steerPump.tank", "Feeds", "steerPump.inlet", "Draws from");
  pair("steerPump.inlet", "Feeds", "steerPump.rear", "Receives from");
  pair("steerPump.drive", "Mounted at", "timing.case", "Carries");
  pair("steerPump.drive", "Drives", "steerPump.key", "Locates");
  pair("steerPump.drive", "Retained by", "steerPump.nut", "Retains");
  pair("steerPump.key", "Turns", "steerPump.shaft", "Driven by");
  pair("steerPump.front", "Seats on", "timing.case", "Supports");
  pair("steerPump.front", "Bolts to", "steerPump.rear", "Joins");
  pair("steerPump.seal", "Seals", "steerPump.shaft", "Runs through");
  pair("steerPump.seal", "Pressed into", "steerPump.front", "Holds");
  pair("steerPump.bearing", "Seats in", "steerPump.front", "Holds");
  pair("steerPump.bearing", "Supports", "steerPump.shaft", "Runs in");
  pair("steerPump.clips", "Retain", "steerPump.bearing", "Located by");
  pair("steerPump.shaft", "Turns", "steerPump.rotor", "Driven by");
  pair("steerPump.rotor", "Guides", "steerPump.vanes", "Slide in");
  pair("steerPump.vanes", "Follow", "steerPump.cam", "Guides");
  pair("steerPump.cam", "Indexed by", "steerPump.dowel", "Indexes");
  pair("steerPump.dowel", "Seats in", "steerPump.front", "Holds");
  pair("steerPump.plate", "Seals face of", "steerPump.rotor", "Runs against");
  pair("steerPump.plate", "Loaded by", "steerPump.spring", "Loads");
  pair("steerPump.spring", "Reacts against", "steerPump.rear", "Houses");
  pair("steerPump.joint", "Seal", "steerPump.front", "Sealed by");
  pair("steerPump.joint", "Seal", "steerPump.rear", "Sealed by");
  pair("steerPump.rear", "Guides", "steerPump.valve", "Slides in");
  pair("steerPump.valve", "Regulates", "steerPump.outlet", "Regulated by");
  pair("steerPump.valve", "Loaded by", "steerPump.bias", "Loads");
  pair("steerPump.bias", "Retained by", "steerPump.plug", "Retains");
  pair("steerPump.plug", "Threads into", "steerPump.rear", "Receives");
  pair("steerPump.outlet", "Feeds", "steerBox.rotary", "Supplied by");
  pair("steerBox.housing", "Details", "steering.gear", "Power gear");
  pair("steerBox.housing", "Mounted to", "chassis.rails", "Carry");
  pair("steerBox.rotary", "Turned by", "steering.column", "Turns");
  pair(
    "steerBox.rotary",
    "Applies pressure to",
    "steerBox.piston",
    "Assisted by",
  );
  pair("steerBox.rotary", "Discharges to", "steerBox.return", "Receives from");
  pair("steerBox.rotary", "Turns", "steerBox.worm", "Driven by");
  pair("steerBox.return", "Returns to", "steerPump.tank", "Receives from");
  pair("steerBox.worm", "Loads", "steerBox.balls", "Run on");
  pair("steerBox.balls", "Move", "steerBox.piston", "Driven by");
  pair("steerBox.piston", "Drives", "steerBox.sector", "Meshes with");
  pair("steerBox.piston", "Travels in", "steerBox.housing", "Guides");
  pair("steerBox.rings", "Seal", "steerBox.piston", "Sealed by");
  pair("steerBox.sector", "Turns", "steerBox.pitman", "Driven by");
  pair("steerBox.sector", "Runs in", "steerBox.bearings", "Support");
  pair("steerBox.bearings", "Seat in", "steerBox.housing", "Locates");
  pair("steerBox.seals", "Seal", "steerBox.sector", "Sealed by");
  pair("steerBox.seals", "Seat in", "steerBox.housing", "Houses");
  pair("steerBox.cover", "Bolts to", "steerBox.housing", "Closed by");
  pair("steerBox.adjust", "Positions", "steerBox.sector", "Located by");
  pair("steerBox.adjust", "Retained by", "steerBox.cover", "Holds");
  pair("steerBox.plunger", "Seats in", "steerBox.housing", "Houses");
  pair("steerBox.solenoid", "Modulates", "steerBox.rotary", "Regulated by");
  pair("steerBox.solenoid", "Commanded by", "steerBox.ecu", "Controls");
  pair("steerBox.ecu", "Reads", "steerBox.speed", "Signals");
  pair(
    "steerBox.speed",
    "Trace drive to",
    "transfer.speed",
    "Speed source for",
  );
  pair("steerBox.pitman", "Details", "steering.arm", "Arm detail");
  pair("steerBox.pitman", "Moves", "steerBox.relay", "Moved by");
  pair("steerBox.relay", "Moves", "knuckle.arm", "Steered by");
  pair("steerBox.relay", "Supported by", "steerBox.joints", "Connect");
  pair("steerBox.relay", "Details", "steering.rods", "Relay linkage");
  pair("steerBox.tie", "Couples", "knuckle.arm", "Connected by");
  pair("steerBox.tie", "Supported by", "steerBox.joints", "Connect");
  pair("steerBox.tie", "Secured by", "steerBox.clamps", "Secure");
  pair("steerBox.joints", "Secured by", "steerBox.retainers", "Retain");
  pair("steerBox.clamps", "Secure", "steerBox.relay", "Secured by");
  pair("steerBox.damper", "Acts on", "steerBox.relay", "Damped by");
  pair("steerBox.damper", "Anchored by", "steerBox.hinge", "Supports");
  pair("pedal.pedal", "Moves", "pedal.clevis", "Moved by");
  pair("pedal.pedal", "Operates", "pedal.switch", "Senses");
  pair("pedal.clevis", "Moves", "pedal.plunger", "Driven by");
  pair("pedal.boot", "Surround", "pedal.plunger", "Protected by");
  pair("pedal.plunger", "Operates", "pedal.valve", "Controlled by");
  pair("pedal.back", "Closes against", "pedal.middle", "Located by");
  pair("pedal.valve", "Evacuated through", "vacuum.hose", "Evacuates");
  pair("pedal.valve", "Loads", "pedal.reaction", "Reacts against");
  pair("pedal.second", "Flexes against", "pedal.plate2", "Supports");
  pair("pedal.second", "Seals against", "pedal.back", "Clamps");
  pair("pedal.plate2", "Moves", "pedal.valve", "Loaded by");
  pair("pedal.middle", "Seals around", "pedal.valve", "Slides through");
  pair("pedal.middle", "Clamped by", "pedal.front", "Clamps");
  pair("pedal.first", "Flexes against", "pedal.plate1", "Supports");
  pair("pedal.first", "Seals against", "pedal.front", "Clamps");
  pair("pedal.plate1", "Moves", "pedal.valve", "Loaded by");
  pair("pedal.reaction", "Loads", "pedal.push", "Driven by");
  pair("pedal.return", "Returns", "pedal.plate1", "Returned by");
  pair("pedal.return", "Seats in", "pedal.front", "Supports");
  pair("pedal.front", "Carries", "pedal.bore", "Bolted to");
  pair("pedal.push", "Moves", "pedal.primary", "Loaded by");
  pair("pedal.bore", "Guides", "pedal.primary", "Slides in");
  pair("pedal.bore", "Guides", "pedal.secondary", "Slides in");
  pair("pedal.bore", "Hydraulic feed to", "frontBrake.pipe", "Supplied by");
  pair("pedal.bore", "Hydraulic feed to", "bias.tube", "Supplied by");
  pair(
    "pedal.primary",
    "Acts hydraulically on",
    "pedal.secondary",
    "Loaded by",
  );
  pair("pedal.secondary", "Travel limited by", "pedal.stop", "Locates");
  pair("pedal.stop", "Threads into", "pedal.bore", "Receives");
  pair("pedal.ring", "Retain", "pedal.primary", "Retained by");
  pair("pedal.tank", "Seats in", "pedal.grommets", "Seal");
  pair("pedal.tank", "Covered by", "pedal.cap", "Closes");
  pair("pedal.grommets", "Seat in", "pedal.bore", "Holds");
  pair("vacuum.gear", "Located at", "timing.case", "Carries");
  pair("vacuum.gear", "Drives", "vacuum.key", "Locates");
  pair("vacuum.key", "Turn", "vacuum.shaft", "Driven by");
  pair("vacuum.case", "Bolts to", "timing.case", "Supports");
  pair("vacuum.mount", "Seals", "vacuum.case", "Sealed by");
  pair("vacuum.bearing", "Support", "vacuum.shaft", "Runs in");
  pair("vacuum.bearing", "Seat in", "vacuum.case", "Houses");
  pair("vacuum.shaft", "Turns", "vacuum.rotor", "Driven by");
  pair("vacuum.rotor", "Guides", "vacuum.blades", "Slide in");
  pair("vacuum.blades", "Sweep", "vacuum.case", "Contains");
  pair("vacuum.cover", "Bolts to", "vacuum.case", "Closed by");
  pair("vacuum.cover", "Houses", "vacuum.check", "Seats in");
  pair("vacuum.seal", "Seals", "vacuum.cover", "Sealed by");
  pair("vacuum.check", "Draws from", "vacuum.hose", "Vents through");
  pair("vacuum.oil", "Supplied by", "oil.gallery", "Feeds");
  pair("vacuum.oil", "Lubricates", "vacuum.case", "Lubricated by");
  pair("bias.body", "Feeds disc circuit", "rearDisc.line", "Supplied by");
  pair("bias.body", "Feeds drum circuit", "rearDrum.pipe", "Supplied by");
  pair("bias.tube", "Connect to", "bias.body", "Supplied by");
  pair("bias.bleed", "Threads into", "bias.body", "Houses");
  pair("bias.frame", "Bolts to", "chassis.rails", "Supports");
  pair("bias.frame", "Supports", "bias.plate", "Mounted to");
  pair("bias.plate", "Position", "bias.body", "Located by");
  pair("bias.spring", "Acts on", "bias.body", "Controlled by");
  pair("bias.spring", "Connected to", "bias.first", "Moves");
  pair("bias.clip", "Retain", "bias.spring", "Retained by");
  pair("bias.boot", "Protect", "bias.spring", "Protected by");
  pair("bias.first", "Threads onto", "bias.second", "Connected to");
  pair("bias.second", "Pivots on", "bias.pin", "Supports");
  pair("bias.pin", "Attached to", "bias.axle", "Holds");
  pair("bias.axle", "Bolts to", "axles.rear", "Carries");
  pair("bias.axle", "Moves with", "rearRide.seat", "Moves with");
  pair("frontBrake.disc", "Details", "hub.disc", "Front rotor detail");
  pair("frontBrake.disc", "Details", "brakes.disc", "Rotor detail");
  pair("frontBrake.disc", "Joined to", "frontBrake.hat", "Carries");
  pair("frontBrake.hat", "Bolts to", "hub.barrel", "Locates");
  pair("frontBrake.body", "Mounted on", "knuckle.body", "Supports");
  pair("frontBrake.body", "Details", "brakes.caliper", "Front detail");
  pair("frontBrake.pipe", "Feeds", "frontBrake.body", "Supplied by");
  pair("frontBrake.bleed", "Threads into", "frontBrake.body", "Receives");
  pair("frontBrake.inner", "Clamps", "frontBrake.disc", "Clamped by");
  pair("frontBrake.inner", "Details", "brakes.pads", "Inner pad");
  pair("frontBrake.outer", "Clamps", "frontBrake.disc", "Clamped by");
  pair("frontBrake.outer", "Details", "brakes.pads", "Outer pad");
  pair("frontBrake.shim", "Back", "frontBrake.inner", "Backed by");
  pair("frontBrake.shim", "Back", "frontBrake.outer", "Backed by");
  pair("frontBrake.wear", "Clips to", "frontBrake.inner", "Carries");
  pair("frontBrake.pins", "Pass through", "frontBrake.body", "Carries");
  pair("frontBrake.pins", "Locate", "frontBrake.inner", "Located by");
  pair("frontBrake.pins", "Locate", "frontBrake.outer", "Located by");
  pair("frontBrake.pins", "Details", "brakes.pins", "Pin detail");
  pair("frontBrake.wire", "Retains", "frontBrake.pins", "Retained by");
  pair("frontBrake.spring", "Hooks onto", "frontBrake.pins", "Hold");
  pair("frontBrake.seal", "Seat in", "frontBrake.body", "Houses");
  pair("frontBrake.boots", "Seat in", "frontBrake.body", "Houses");
  pair("rearDisc.disc", "Joined to", "rearDisc.hat", "Carries");
  pair("rearDisc.hat", "Rotates with", "rearDiff.axle", "Turns");
  pair("rearDisc.bracket", "Mounted on", "axles.rear", "Supports");
  pair("rearDisc.body", "Slides on", "rearDisc.bracket", "Supports");
  pair("rearDisc.line", "Feeds", "rearDisc.body", "Supplied by");
  pair("rearDisc.bleed", "Threads into", "rearDisc.body", "Houses");
  pair("rearDisc.piston", "Applies", "rearDisc.inner", "Loaded by");
  pair("rearDisc.piston", "Slides in", "rearDisc.body", "Guides");
  pair("rearDisc.seal", "Seals", "rearDisc.piston", "Sealed by");
  pair("rearDisc.boot", "Protects", "rearDisc.piston", "Protected by");
  pair("rearDisc.main", "Guides", "rearDisc.body", "Slides on");
  pair("rearDisc.main", "Secured to", "rearDisc.bracket", "Locates");
  pair("rearDisc.sub", "Guides", "rearDisc.body", "Slides on");
  pair("rearDisc.sub", "Secured to", "rearDisc.bracket", "Locates");
  pair("rearDisc.bush", "Protect", "rearDisc.main", "Protected by");
  pair("rearDisc.bush", "Protect", "rearDisc.sub", "Protected by");
  pair("rearDisc.inner", "Clamps", "rearDisc.disc", "Clamped by");
  pair("rearDisc.outer", "Clamps", "rearDisc.disc", "Clamped by");
  pair("rearDisc.outer", "Loaded by", "rearDisc.body", "Applies");
  pair("rearDisc.shims", "Back", "rearDisc.inner", "Backed by");
  pair("rearDisc.shims", "Back", "rearDisc.outer", "Backed by");
  pair("rearDisc.supports", "Clip to", "rearDisc.bracket", "Carries");
  pair("rearDisc.supports", "Guide", "rearDisc.inner", "Guided by");
  pair("rearDisc.supports", "Guide", "rearDisc.outer", "Guided by");
  pair("rearDisc.back", "Mounted to", "axles.rear", "Supports");
  pair("rearDisc.shoes", "Grip", "rearDisc.hat", "Held by");
  pair("rearDisc.shoes", "Supported by", "rearDisc.back", "Supports");
  pair("rearDisc.hold", "Locate", "rearDisc.shoes", "Located by");
  pair("rearDisc.springs", "Retract", "rearDisc.shoes", "Retracted by");
  pair("rearDisc.lever", "Moves", "rearDisc.shoes", "Moved by");
  pair("rearDisc.lever", "Loads", "rearDisc.strut", "Loaded by");
  pair("rearDisc.strut", "Separates", "rearDisc.shoes", "Spread by");
  pair("rearDisc.adjust", "Spaces", "rearDisc.shoes", "Spaced by");
  pair("rearDisc.cable", "Pulls", "rearDisc.lever", "Pulled by");
  pair("rearDrum.drum", "Rotates with", "rearDiff.axle", "Turns");
  pair("rearDrum.back", "Mounted to", "axles.rear", "Supports");
  pair("rearDrum.cylinder", "Mounted to", "rearDrum.back", "Supports");
  pair("rearDrum.pipe", "Feeds", "rearDrum.cylinder", "Supplied by");
  pair("rearDrum.bleed", "Threads into", "rearDrum.cylinder", "Houses");
  pair("rearDrum.pistons", "Slide in", "rearDrum.cylinder", "Guides");
  pair("rearDrum.pistons", "Push", "rearDrum.front", "Loaded by");
  pair("rearDrum.pistons", "Push", "rearDrum.rear", "Loaded by");
  pair("rearDrum.cups", "Seal", "rearDrum.pistons", "Sealed by");
  pair("rearDrum.boots", "Protect", "rearDrum.pistons", "Protected by");
  pair("rearDrum.expander", "Loads", "rearDrum.cups", "Loaded by");
  pair("rearDrum.front", "Grips", "rearDrum.drum", "Held by");
  pair("rearDrum.front", "Supported by", "rearDrum.back", "Supports");
  pair("rearDrum.rear", "Grips", "rearDrum.drum", "Held by");
  pair("rearDrum.rear", "Supported by", "rearDrum.back", "Supports");
  pair("rearDrum.return", "Retracts", "rearDrum.front", "Retracted by");
  pair("rearDrum.return", "Retracts", "rearDrum.rear", "Retracted by");
  pair("rearDrum.anchor", "Locates", "rearDrum.front", "Located by");
  pair("rearDrum.anchor", "Locates", "rearDrum.rear", "Located by");
  pair("rearDrum.hold", "Locate", "rearDrum.front", "Located by");
  pair("rearDrum.hold", "Locate", "rearDrum.rear", "Located by");
  pair("rearDrum.adjust", "Positions", "rearDrum.front", "Positioned by");
  pair("rearDrum.adjust", "Positions", "rearDrum.rear", "Positioned by");
  pair("rearDrum.pawl", "Indexes", "rearDrum.adjust", "Driven by");
  pair("rearDrum.spring", "Loads", "rearDrum.pawl", "Loaded by");
  pair("rearDrum.lever", "Moves", "rearDrum.rear", "Moved by");
  pair("rearDrum.bell", "Operates", "rearDrum.lever", "Driven by");
  pair("rearDrum.bell", "Mounted to", "rearDrum.back", "Supports");
  pair("rearDrum.cable", "Pulls", "rearDrum.bell", "Pulled by");
  pair("frontBrake.in1", "Applies", "frontBrake.inner", "Loaded by");
  pair("frontBrake.in1", "Sealed by", "frontBrake.seal", "Seals");
  pair("frontBrake.in1", "Protected by", "frontBrake.boots", "Protect");
  pair("frontBrake.in1", "Slides in", "frontBrake.body", "Guides");
  pair("frontBrake.in2", "Applies", "frontBrake.inner", "Loaded by");
  pair("frontBrake.in2", "Sealed by", "frontBrake.seal", "Seals");
  pair("frontBrake.in2", "Protected by", "frontBrake.boots", "Protect");
  pair("frontBrake.in2", "Slides in", "frontBrake.body", "Guides");
  pair("frontBrake.out1", "Applies", "frontBrake.outer", "Loaded by");
  pair("frontBrake.out1", "Sealed by", "frontBrake.seal", "Seals");
  pair("frontBrake.out1", "Protected by", "frontBrake.boots", "Protect");
  pair("frontBrake.out1", "Slides in", "frontBrake.body", "Guides");
  pair("frontBrake.out2", "Applies", "frontBrake.outer", "Loaded by");
  pair("frontBrake.out2", "Sealed by", "frontBrake.seal", "Seals");
  pair("frontBrake.out2", "Protected by", "frontBrake.boots", "Protect");
  pair("frontBrake.out2", "Slides in", "frontBrake.body", "Guides");
}

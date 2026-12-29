// References locate the assembly and interfaces. Geometry and navigation
// are original schematics, never a fitment record or removal sequence.
type Part = [name: string, role: string];
type SetOfParts = Record<string, Part>;
type Edge = (a: string, forward: string, b: string, reverse: string) => void;

function propeller(front: boolean) {
  const parts: SetOfParts = {
    tube: ["Propeller tube and welded fork", "Carries torque between the fixed yoke and the splined stub."],
    spline: ["Male slip spline", "Slides inside the sleeve to accommodate axle movement."],
    cover: ["Slip joint dust cover", "Surrounds the sliding connection."],
    sleeve: ["Sleeve yoke", "Female splines and fork at the sliding end."],
    nipple: ["Slip grease fitting", "Lubrication point for the sliding surfaces."],
  };
  for (const end of ["slip", "fixed"]) {
    const p = end === "slip" ? "Slip end" : "Fixed end";
    parts[end+"Flange"] = [p+" flange yoke","Couples the joint to the mating drive flange."];
    parts[end+"Spider"] = [p+" universal joint spider","Four trunnions connect the two perpendicular forks."];
    parts[end+"Cups"] = [p+" bearing cups","Four bearing assemblies support the cross."];
    parts[end+"Rings"] = [p+" snap rings","Seat in the yoke grooves to retain the bearings."];
    parts[end+"Grease"] = [p+" spider grease fitting","Lubricates the bearing cross. Fitting orientation varies by shaft."];
    parts[end+"Bolts"] = [p+" flange hardware","Clamps the two mating flanges."];
  }
  return { name: (front ? "Front" : "Rear")+" propeller shaft",
    scope: "PR drawings show the sliding end first. Keep the two shafts and their matchmarks distinct. Length and spline count are schematic.",
    refs: ["PR-2","PR-3","PR-4","PR-6","PR-8"], parts };
}

function wheelEnd(full: boolean) {
  const shared: SetOfParts = {
    Shaft: ["axle shaft",full ? "Transmits torque to a separate wheel hub." : "Carries the wheel flange and transmits drive torque."],
    Housing: ["housing end",full ? "Spindle carries the separate hub bearings." : "Locates the bearing and radial oil seal."],
    Seal: ["oil seal","Separates the axle lubricant from the wheel end."],
    Studs: ["wheel studs","Tie the road wheel to its mounting face."],
    Gasket: ["gasket",full ? "Seals the hub to the drive flange." : "Seals the deflector interface."],
  };
  const extra: SetOfParts = full ? {
    Back: ["backing plate","Locates the brake hardware at the housing end."],
    Grease: ["hub seal","Closes the inner end of the hub behind the bearing."],
    Inner: ["inner bearing","Supports the hub at its inboard seat."],
    InnerCup: ["inner bearing race","Pressed into the inboard hub bore."],
    Hub: ["wheel hub","Runs independently of the removable drive shaft."],
    OuterCup: ["outer bearing race","Locates the outer bearing in the hub."],
    Outer: ["outer bearing","Works against the outboard race."],
    Nut: ["bearing lock nut","Locates the bearing stack on the spindle."],
    Plate: ["lock plate and screws","Retain the lock nut setting."],
    Cones: ["cone washers","Locate the drive flange on its studs."],
    Nuts: ["set nuts and washers","Retain the shaft flange against the hub."],
  } : {
    Bearing: ["axle bearing","Supports the shaft directly in the housing end."],
    Lock: ["axle shaft lock","Retains the inner end at the differential side gear."],
    Deflector: ["oil deflector","Sits against the flange gasket at the wheel end."],
    Drum: ["brake drum","Fits over the flange studs on this illustrated version."],
  };
  const parts: SetOfParts = {};
  for (const side of ["left","right"])
    for (const [id,[name,role]] of Object.entries({...shared,...extra}))
      parts[side+id] = [(side === "left" ? "LH " : "RH ")+name,role];
  return {name: full ? "Full-floating rear hubs" : "Semi-floating rear axles",
    scope: full ? "Left and right drive shafts with independent hubs. Confirm the axle and disc or drum equipment on the vehicle." :
      "Drum-brake example. The inboard locks retain the shafts. Do not substitute the full-floating bearing arrangement.",
    refs:full ? ["SA-84","SA-85","SA-88","SA-89","SA-90"] : ["SA-78","SA-80","SA-81","SA-82"], parts};
}

export const workshop = {
  ventilation: {
    name:"Crankcase ventilation",
    scope:"1HD-T ventilation group 12-01. Two hoses, two clip positions and an intermediate pipe, based on the 1990–95 engine family diagram. Confirm hose form and endpoints on the installed engine.",
    refs:[],
    parts:{
      hose:["Breather hose","Flexible connection at the rocker cover end of the breather path."],
      clip:["Breather clip set","Retains the hose at its connections."],
      pipe:["Ventilation pipe","Rigid intermediate section in the ventilation circuit."],
      stay:["Pipe mounting point","Illustrative attachment for the rigid pipe."],
      return:["Ventilation hose No. 2","Flexible return towards the air inlet."],
      bands:["No. 2 hose clips","Secure the second hose at its joints."],
    },
  },
  damper: {
    name:"Twin-tube damper principle",
    scope:"Educational section of a twin-tube unit. SA pages locate the vehicle mounts only. Internal design and valve layout are illustrative and do not identify a fitted shock. Sealed, potentially pressurised unit. Do not open.",
    refs:["SA-67","SA-145"],
    parts:{
      reservoir:["Reserve tube","Outer shell and oil reserve, cut away to reveal the working cylinder."],
      barrel:["Working cylinder","Houses the piston and its fluid chambers."],
      shaft:["Piston rod","Carries the piston as the suspension moves."],
      guide:["Rod guide","Keeps the rod aligned with the cylinder."],
      seal:["Rod seal","Retains fluid at the rod exit."],
      piston:["Ported piston","Transfers fluid between working chambers through valved passages."],
      valves:["Piston valve discs","Illustrative flow-control stack. Disc sequence and tuning are unit specific."],
      nut:["Piston retainer","Secures the internal stack to the rod."],
      base:["Base valve","Meters fluid between the cylinder and reserve space."],
      foot:["Lower eye","Connects the example unit to the axle bracket."],
      bush:["Eye bushing","Isolates the lower mounting eye."],
    },
  },
  frontProp: propeller(true),
  rearProp: propeller(false),
  rearFull: wheelEnd(true),
  rearSemi: wheelEnd(false),
  supports: {
    name:"Engine & transmission mounts",
    scope:"Powertrain supports, separate from the cab mounts. Bracket contours and rubber profiles are representative.",
    refs:["EM-85","EM-113","MT-7","AT-37"],
    parts:{
      left:["LH engine bracket","Carries the left side of the block."],
      right:["RH engine bracket","Carries the right side of the block."],
      leftPad:["LH isolator","Compliant interface at the left rail."],
      rightPad:["RH isolator","Compliant interface at the right rail."],
      feet:["Frame perches","Support the two engine insulators."],
      rear:["Rear mounting","Isolates the transmission support."],
      beam:["Removable crossmember","Spans the rails under the transmission."],
      bolts:["Mounting fasteners","Locate the supports at their mounting faces."],
    },
  },
  airBox:{
    name:"Air cleaner & intake duct",
    scope:"Dry element reference with schematic ducting. Check canister, lid and intake routing against the vehicle.",
    refs:["EM-18","TC-5","TC-8"],
    parts:{
      inlet:["Fresh air duct","Directs outside air to the dirty side of the canister."],
      body:["Air cleaner housing","Supports the element and collects dust."],
      filter:["Pleated filter element","Separates intake dust from the clean airstream."],
      core:["Element support screen","Supports the pleated media around the centre passage."],
      seals:["Element end seals","Separate the clean and unfiltered sides."],
      cover:["Case cover","Closes the service opening."],
      clips:["Cover clips","Hold the cover on the rim."],
      hose:["Turbo inlet hose","Connects the clean side to the compressor inlet."],
      bands:["Hose clamps","Secure the inlet hose ends."],
    },
  },
  atCooler:{
    name:"Automatic oil cooler lines",
    scope:"Two-tube automatic transmission circuit. Cooler layout is illustrative. Tube A and B identify paths only and do not specify flow direction.",
    refs:["AT-36","AT-41","AT-46"],
    parts:{
      unit:["Cooler interface","Heat exchange boundary at the cooling pack. Verify the installed type."],
      lineA:["Oil cooler tube A","First hard line from the transmission case."],
      lineB:["Oil cooler tube B","Second hard line to the cooler circuit."],
      hoses:["Flexible connections","Accommodate movement at the cooling pack."],
      ends:["Case unions","Seal the hard lines at the case."],
      clamp:["Tube clamp","Keeps both lines separated and supported."],
    },
  },
  column:{
    name:"Steering column & joints",
    scope:"Tilt column example. Compare the non-tilt illustration before identifying the upper hardware.",
    refs:["SR-4","SR-6","SR-10","SR-11"],
    parts:{
      shaft:["Main shaft","Transmits steering wheel rotation."],
      upper:["Upper column tube","Carries the upper bearing and tilt pivot."],
      bearing:["Bearing and thrust collar","Locate the steering shaft."],
      lever:["Tilt lever and pawls","Hold the selected tilt position."],
      jacket:["Column tube","Surrounds the shaft under the instrument panel."],
      bracket:["Upper bracket and clamp","Secure the column structure."],
      lock:["Key cylinder and steering bolt","Mechanical locking interface at the column."],
      joint:["Universal joint","Accommodates the angle between the steering shafts."],
      cover:["Column hole cover","Closes the bulkhead opening."],
      seal:["Dust seal","Seals the shaft passage."],
      intermediate:["Intermediate shaft","Carries steering input towards the gear."],
    },
  },
  exhaustMounts:{
    name:"Exhaust joints & hangers",
    scope:"Representative joints and supports along the exhaust run. TC-8 locates the pipe interface. Hanger count and positions require a build-specific diagram.",
    refs:["TC-8"],
    parts:{
      flanges:["Pipe flanges","Join adjacent pipe sections."],
      gasket:["Exhaust joint gasket","Seals the mating faces."],
      bolts:["Flange studs and nuts","Clamp the joint together."],
      strap:["Silencer strap","Supports the silencer shell."],
      rods:["Hanger rods","Connect the pipe supports to compliant mounts."],
      rubber:["Hanger insulators","Isolate movement from the frame."],
      brackets:["Frame brackets","Anchor the insulated hangers."],
    },
  },
  throttle:{
    name:"Accelerator pedal & cable",
    scope:"Mechanical accelerator path. Pump lever checks are referenced, routing and pedal contours are schematic.",
    refs:["EM-8","EM-10","EM-13"],
    parts:{
      pad:["Accelerator pedal","Driver input to the mechanical linkage."],
      pivot:["Pedal arm and pivot","Converts pedal motion into cable travel."],
      cable:["Accelerator cable","Connects pedal travel to the injection pump lever."],
      sheath:["Cable housing","Anchors the outer cable at the bulkhead and pump."],
      nuts:["Adjusting nuts and stay","Locate the cable housing."],
      arm:["Pump adjusting lever","Transfers cable motion to the governor."],
      spring:["Return spring","Biases the linkage towards the rest position."],
    },
  },
  brakePipes:{
    name:"Brake lines & supports",
    scope:"Schematic circuit landmarks with an LSP & BV example. Confirm valve, ABS and pipe layout separately. Do not use as a plumbing diagram.",
    refs:["BR-9","BR-34","BR-68","BR-71"],
    parts:{
      master:["Master cylinder unions","Connect the hard lines at the master cylinder."],
      front:["Front hard line pair","Follow the front lines towards the brake hoses."],
      frontFlex:["Front brake hoses","Provide compliance at the steering axle."],
      trunk:["Rear chassis pipes","Run along the frame towards the rear pressure control."],
      clips:["Line retaining clips","Hold adjacent pipes along the rail."],
      rearFlex:["Rear flexible hose","Accommodates rear axle travel."],
      tee:["Axle junction","Connects the rear hose to the two wheel pipes."],
      left:["Left wheel pipe","Continues to the left rear brake."],
      right:["Right wheel pipe","Continues to the right rear brake."],
    },
  },
} satisfies Record<string,{name:string; scope:string; refs:string[]; parts:SetOfParts}>;

export function linkWorkshop(pair: Edge) {
  pair("ventilation.hose","Vent interface","engine.cover","Breather path");
  pair("ventilation.clip","Secures","ventilation.hose","Secured by");
  pair("ventilation.hose","Links to","ventilation.pipe","Links to");
  pair("ventilation.stay","Locates","ventilation.pipe","Held by");
  pair("ventilation.pipe","Links to","ventilation.return","Links to");
  pair("ventilation.return","Intake context","airBox.hose","Breather interface");
  pair("ventilation.bands","Secure","ventilation.return","Secured by");
  for(const ride of ["frontRide","rearRide"]){
    pair(ride+".shock","Compare principle","damper.reservoir","Installed assembly reference");
    pair(ride+".rod","Compare principle","damper.shaft","Rod reference");
  }
  pair("damper.reservoir","Surrounds","damper.barrel","Runs inside");
  pair("damper.shaft","Guided by","damper.guide","Guides");
  pair("damper.seal","Seals","damper.shaft","Sealed by");
  pair("damper.piston","Runs in","damper.barrel","Contains");
  pair("damper.shaft","Moves","damper.piston","Moved by");
  pair("damper.valves","Meter flow at","damper.piston","Metered by");
  pair("damper.nut","Retains","damper.valves","Held by");
  pair("damper.base","Controls flow to","damper.reservoir","Connected through");
  pair("damper.foot","Supports","damper.reservoir","Mounted on");
  pair("damper.bush","Isolates","damper.foot","Isolated by");
  for (const id of ["frontProp","rearProp"]) {
    const base = id+".";
    const front = id === "frontProp";
    pair(base+"tube","Shown in","axles.prop","Includes");
    pair(base+"tube","Carries",base+"spline","Integral with");
    pair(base+"spline","Slides in",base+"sleeve","Engages");
    pair(base+"cover","Protects",base+"spline","Shielded by");
    pair(base+"nipple","Lubricates",base+"sleeve","Greased via");
    for (const key of ["slip","fixed"]) {
      const end = base+key;
      pair(end+"Flange","Connects through",end+"Spider","Couples");
      pair(end+"Spider","Runs in",end+"Cups","Support");
      pair(end+"Rings","Retain",end+"Cups","Held by");
      pair(end+"Grease","Feeds",end+"Spider","Greased via");
      pair(end+"Bolts","Secure",end+"Flange","Secured by");
      pair(end+"Spider","Couples",base+(key==="slip"?"sleeve":"tube"),"Drives through");
    }
    pair(base+"slipFlange","Mates with",front?"frontAxle.flange":"transfer.rear","Mates with");
    pair(base+"fixedFlange","Mates with",front?"transfer.front":"rearDiff.flange","Mates with");
  }
  for (const side of ["left","right"]) {
    for (const id of ["rearFull","rearSemi"]) {
      const p = id+"."+side;
      const full = id === "rearFull";
      const support = p+(full?"Hub":"Shaft");
      pair(p+"Shaft","Driven by","rearDiff."+side,"Drives");
      pair(p+"Shaft","Detailed from","rearDiff.axle","Compare");
      pair(p+"Housing","End of","axles.rear","Carries");
      pair(p+"Seal","Seats in",p+"Housing","Holds");
      pair(p+"Studs","Fasten","wheels.rim","Mounted on");
      pair(p+"Studs","Located by",support,"Carries");
      pair(p+"Gasket","Seals against",p+"Shaft","Sealed by");
      if(full){
        pair(support,"Driven by",p+"Shaft","Turns");
        pair(p+"Cones","Centre",p+"Shaft","Centred by");
        pair(p+"Nuts","Clamp",p+"Cones","Held by");
        pair(p+"Back","Mounted on",p+"Housing","Supports");
        pair(p+"Grease","Seals",support,"Sealed by");
        for(const bearing of ["Inner","Outer"]){
          pair(p+bearing,"Rolls against",p+bearing+"Cup","Supports");
          pair(p+bearing+"Cup","Seats in",support,"Carries");
          pair(p+bearing,"Located by",p+"Housing","Carries");
        }
        pair(p+"Nut","Locates",p+"Outer","Retained by");
        pair(p+"Plate","Locks",p+"Nut","Secured by");
        pair(support,"Disc option","rearDisc.disc","Mounts on");
        pair(support,"Drum option","rearDrum.drum","Mounts on");
      }else{
        pair(p+"Lock","Retains",support,"Retained by");
        pair(p+"Bearing","Supports",support,"Runs in");
        pair(p+"Bearing","Seats in",p+"Housing","Carries");
        pair(p+"Deflector","Seats against",p+"Gasket","Seals");
        pair(p+"Drum","Mounted on",support,"Carries");
        pair(p+"Drum","Brake detail","rearDrum.drum","Wheel end");
      }
    }
    pair("supports."+side,"Bolted to","engine.block","Supported by");
    pair("supports."+side+"Pad","Isolates","supports."+side,"Isolated by");
    pair("supports."+side+"Pad","Sits on","supports.feet","Carry");
    pair("brakePipes."+side,"Disc option","rearDisc.line","Supplied by");
    pair("brakePipes."+side,"Drum option","rearDrum.pipe","Supplied by");
    pair("brakePipes."+side,"Branches from","brakePipes.tee","Feeds");
  }
  pair("supports.feet","Part of","chassis.rails","Carry");
  pair("supports.rear","Supports","gearbox.case","Supported by");
  pair("supports.beam","Carries","supports.rear","Supported by");
  pair("supports.bolts","Secure","supports.beam","Retained by");
  pair("supports.beam","Spans","chassis.rails","Joined by");
  pair("airBox.inlet","Feeds","airBox.body","Receives from");
  pair("airBox.body","Houses","airBox.filter","Seats in");
  pair("airBox.core","Supports","airBox.filter","Supported by");
  pair("airBox.seals","Seal","airBox.filter","Sealed by");
  pair("airBox.cover","Closes","airBox.body","Closed by");
  pair("airBox.clips","Retain","airBox.cover","Held by");
  pair("airBox.hose","Draws through","airBox.filter","Feeds");
  pair("airBox.bands","Secure","airBox.hose","Clamped by");
  pair("airBox.hose","Feeds","turbo.compressor","Draws from");
  for(const line of ["lineA","lineB"]){
    pair("atCooler."+line,"Joined by","atCooler.ends","Connect to");
    pair("atCooler."+line,"Held by","atCooler.clamp","Locates");
    pair("atCooler."+line,"Connects to","atCooler.hoses","Connect to");
  }
  pair("atCooler.ends","Interface with","automatic.case","Line connections");
  pair("atCooler.hoses","Connect to","atCooler.unit","Connections");
  pair("atCooler.unit","Cooling pack context","radiator.tanks","Automatic circuit");
  pair("column.shaft","Driven by","steering.wheel","Turns");
  pair("column.shaft","Detail of","steering.column","Shaft detail");
  pair("column.bearing","Supports","column.shaft","Runs in");
  pair("column.upper","Carries","column.bearing","Located in");
  pair("column.lever","Locks","column.upper","Adjusted by");
  pair("column.jacket","Surrounds","column.shaft","Inside");
  pair("column.bracket","Supports","column.jacket","Secured by");
  pair("column.lock","Mounted at","column.bracket","Carries");
  pair("column.lock","Switch interface","startControl.key","Mechanical lock");
  pair("column.shaft","Turns","column.joint","Driven by");
  pair("column.joint","Drives","column.intermediate","Driven by");
  pair("column.intermediate","Turns","steerBox.worm","Driven by");
  pair("column.cover","Carries","column.seal","Located in");
  pair("column.seal","Surrounds","column.intermediate","Sealed by");
  pair("exhaustMounts.flanges","Join","exhaust.down","Connection");
  pair("exhaustMounts.gasket","Seals","exhaustMounts.flanges","Sealed by");
  pair("exhaustMounts.bolts","Clamp","exhaustMounts.flanges","Held by");
  pair("exhaustMounts.strap","Supports","exhaust.silencer","Supported by");
  pair("exhaustMounts.rods","Suspend","exhaustMounts.strap","Hangs on");
  pair("exhaustMounts.rubber","Isolates","exhaustMounts.rods","Isolated by");
  pair("exhaustMounts.brackets","Carry","exhaustMounts.rubber","Held by");
  pair("exhaustMounts.brackets","Attach to","chassis.rails","Support");
  pair("throttle.pad","Moves","throttle.pivot","Pedal input");
  pair("throttle.pivot","Pulls","throttle.cable","Driven by");
  pair("throttle.sheath","Guides","throttle.cable","Guided by");
  pair("throttle.nuts","Locate","throttle.sheath","Held by");
  pair("throttle.cable","Pulls","throttle.arm","Moved by");
  pair("throttle.spring","Returns","throttle.arm","Returned by");
  pair("throttle.arm","Controls","pump.governor","Driver input");
  pair("brakePipes.master","At","pedal.bore","Line outlets");
  pair("brakePipes.master","Feeds","brakePipes.front","Fed by");
  pair("brakePipes.front","Feeds","brakePipes.frontFlex","Fed by");
  pair("brakePipes.frontFlex","Supplies","frontBrake.pipe","Fed by");
  pair("brakePipes.master","Rear circuit","brakePipes.trunk","Runs from");
  pair("brakePipes.clips","Retain","brakePipes.trunk","Held by");
  pair("brakePipes.trunk","Valve interface","bias.tube","Chassis side");
  pair("bias.tube","Rear hose context","brakePipes.rearFlex","Valve side");
  pair("brakePipes.rearFlex","Feeds","brakePipes.tee","Fed by");
}

// Visual alternatives stay outside the installed-part graph. Every preview
// starts at one or more real inspection nodes. No product or fitment claims.
export const buildSites = {
  front: { label:"Front bumper", targets:["grille.bumper","chassis.rails"], options:["Standard","Low-profile winch bar","Full bull bar"] },
  rear: { label:"Rear bumper", targets:["cabin.rearBumper","chassis.rails"], options:["Standard","High clearance","Single swing-out","Twin swing-out"] },
  side: { label:"Sill protection", targets:["cabin.steps","panels.sill"], options:["Factory steps","Rock sliders","Side skirts","Bare sills","Sliders with kick-out"] },
  roof: { label:"Roof rack", targets:["cabin.roof","panels.roof"], options:["Bare roof","Crossbars","Flat platform","Basket"] },
  lift: { label:"Suspension lift", targets:["frontRide.coil","rearRide.coil","frontRide.lateral","rearRide.lateral"], options:["Stock height","2 in","3 in","4 in"] },
  wheels: { label:"Wheel design", targets:["wheels.rim","wheels.nuts"], options:["Factory","Eight spoke","Modular steel","Split spoke"] },
  finish: { label:"Wheel finish", targets:["wheels.rim"], options:["Silver","Graphite","Bronze","Body teal"] },
  rim: { label:"Rim diameter", targets:["wheels.rim"], options:["Reference","15 in","16 in","17 in","18 in"] },
  offset: { label:"Offset change", targets:["wheels.hub","wheels.rim"], options:["Reference","−12 mm","−25 mm","+12 mm"] },
  tyre: { label:"Tyre diameter", targets:["wheels.tyre"], options:["Reference","31 in","33 in","35 in","37 in"] },
  width: { label:"Tyre width", targets:["wheels.tyre","cabin.arches"], options:["Reference","265 mm","285 mm","315 mm"] },
  tread: { label:"Tread pattern", targets:["wheels.tyre"], options:["Road","All terrain","Mud terrain"] },
  winch: { label:"Winch", targets:["grille.bumper","battery.case"], options:["No winch","Drum and fairlead"] },
  protection: { label:"Underbody", targets:["chassis.members","chassis.rails"], options:["No extra plates","Skid plates"] },
  recovery: { label:"Recovery points", targets:["chassis.rails","grille.bumper"], options:["None","Front pair"] },
  snorkel: { label:"Snorkel", targets:["airBox.inlet","panels.fender"], options:["None","Raised intake"] },
  lights: { label:"Driving lights", targets:["grille.bumper","headlamp.lamp"], options:["None","Driving pair","LED light bar"] },
  awning: { label:"Awning", targets:["cabin.roof","panels.roof"], options:["None","Side awning"] },
  tent: { label:"Roof tent", targets:["cabin.roof","panels.roof"], options:["None","Closed hard shell"] },
};

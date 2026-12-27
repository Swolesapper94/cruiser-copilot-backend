// The route identifies the diagram variant. Terminal marks belong to that device
// within that route. E on the starter relay and E on the converter are different.
export function terminalReview(
  source: (code: string) => { manual: string; printedPage: string; pdfPage: number },
  branches: { id: string; requires: string[]; pages: string[];
    steps: { target: string; mark: string; label: string }[] }[],
) {
  const point = (target: string, mark: string, label: string) => ({target, mark, label});
  const path = (
    id: string, name: string, scope: string, check: string, kind: string,
    note: string, pages: string[], points: ReturnType<typeof point>[], requires: string[] = [],
  ) => ({
    id, name, branches: scope.split(" "), check, kind, note,
    requires, sources: pages.map(source), points,
  });
  const charging = "lamp sense run output";
  const starting = "auto manual relay changeover timer relay-return";
  const converted = "changeover timer relay-return";
  const variants = ["cranking:0,1"];
  const conventional = ["cranking:0"];
  const conversion = ["cranking:1"];
  const diagram = (id: string, title: string, check: string, note: string) => {
    const branch = branches.find((entry) => entry.id === id);
    if (!branch) throw Error("Unknown electrical branch " + id);
    return path("diagram-" + id, title, id, check, "Diagram", note,
      branch.pages, branch.steps, branch.requires);
  };
  const contact = (mark: string) => point("changeover.studs", mark, "Converter relay");
  const starterCoil = (mark: string) => point("startControl.coil", mark, "Starter relay coil");
  const starterContact = (mark: string) => point("startControl.contact", mark, "Starter relay contact");
  return [
    diagram("lamp", "Discharge indicator", "senseTest",
      "The IGN feed and CHG fuse are on different sides of the lamp. L is the indicator terminal."),
    diagram("sense", "Regulator sense", "senseTest", "S references the protected AM1 branch independently of the lamp."),
    diagram("run", "Key-on supply", "senseTest", "IG2 supplies the IGN branch. Distinguish the switch contact from regulator IG."),
    diagram("output", "Charge current", "charge12", "B carries output through the charge lead. Keep the battery connected while running."),
    path("regulator", "Regulator connector", charging, "senseTest", "Terminal group",
      "S, IG and L identify functions. Connector face, wire colours and cavity numbers require a matching wiring sheet.",
      ["CH-3","CH-6"], [
        point("harness.reg","Plug","Regulator branch"),
        point("alternator.sense","S","Battery sense"),
        point("alternator.ign","IG","Ignition supply"),
        point("alternator.lamp","L","Warning lamp"),
      ]),
    path("lamp-load", "Lamp and regulator", charging, "senseTest", "Diagram",
      "Compare the discharge indication with the key on and engine stopped, then with the engine running. The lamp alone cannot identify the failed component.",
      ["CH-2","CH-3","CH-6"], [
        point("distribution.ign","IGN","Switched feed"), point("harness.lamp","Lamp","Discharge indicator"),
        point("distribution.chg","CHG","Lamp protection"), point("alternator.lamp","L","Lamp terminal"),
        point("alternator.regulator","IC","Regulator"),
      ]),
    path("split", "Shared ignition feed", charging, "senseTest", "Branch review",
      "The regulator and indicator use the IGN supply. Their physical splice and junction-block cavities remain unidentified.",
      ["CH-3"], [point("distribution.ign","IGN","Common feed"), point("alternator.ign","IG","Regulator branch"),
        point("harness.lamp","Lamp","Indicator branch")]),
    path("charge-stud", "Insulated output stud", charging, "senseTest", "Terminal group",
      "Inspect the insulated B connection separately from the small regulator terminals.",
      ["CH-3","CH-6","CH-8"], [point("alternator.output","B","Output stud"),
        point("alternator.bush","Insulator","Stud insulation"), point("harness.charge","B lead","Charge cable")]),
    diagram("auto", "Automatic start permission", "inhibit",
      "Record the selector state. Confirm the actual Park and Neutral switch and connector from transmission evidence. Never bypass the interlock."),
    diagram("manual", "Manual request", "keyPath", "Separate comparison. The automatic neutral switch is absent from this drawing branch."),
    diagram("relay", "Conventional command", "relay12", "The B to MG contact supplies terminal 50. Motor current follows a separate path."),
    diagram("changeover", "Switched command", "relay24", "The ST link feeds B on the switched arrangement. Never infer control voltage from the motor rating."),
    diagram("timer", "Timer key feed", "convertTime", "Terminal 2 is identified on the timer feed. ST-28 uses the harness-side view. Verify orientation."),
    diagram("relay-return", "Timer-controlled coil return", "convertTime",
      "Relay E returns through the timer in this variant. Do not assume a direct earth."),
    path("request-feed","Switch contacts","auto manual","keyPath","Diagram",
      "AM1 is the supply and ST1 the momentary request. Confirm the installed switch.",
      ["ST-13","ST-14"],[point("distribution.am1","AM1","Protected supply"),
        point("startControl.switch","AM1","Key switch"),point("startControl.start","ST1","Start contact")],variants),
    path("coil-check","Control winding",starting,"keyPath","Isolated check",
      "ST and E have continuity across the isolated winding. This is independent of the B and MG contact test.",
      ["ST-26"],[starterCoil("ST"),starterCoil("E")],variants),
    path("contact-check","Switched contacts",starting,"keyPath","Isolated check",
      "B and MG are open at rest and connected under command. The converter-equipped starter relay uses the 12 V test condition in ST-26.",
      ["ST-26"],[starterContact("B"),starterContact("MG")],variants),
    path("coil-earth","Conventional coil return","auto manual relay","relay12","Return",
      "E returns to the ground symbol on the conventional diagram. Physical ground point and splice are unresolved.",
      ["ST-13","ST-26"],[point("startControl.plug12","Relay","Conventional leads"),starterCoil("E")],conventional),
    path("coil-timer","Changeover coil return","auto manual "+converted,"relay24","Return",
      "The switched branch uses a timer return. The vehicle-side cavity and direct ground location require separate evidence.",
      ["ST-14","ST-26","ST-28"],[point("startControl.plug24","Relay","Changeover leads"),
        starterCoil("E"),point("changeover.socket","Harness","Timer connector"),point("changeover.timer","Timer","Coil control")],conversion),
    path("trigger","Magnetic switch command",starting,"pullIn","Diagram",
      "MG commands the magnetic switch through terminal 50. Terminal 30 is the main supply.",
      ["ST-13","ST-14","ST-25","ST-26"],[starterContact("MG"),point("harness.trigger","MG → 50","Trigger lead"),
        point("starter.s","50","Magnetic switch"),point("starter.switch","Solenoid","Magnetic switch assembly")],variants),
    path("motor-12","Conventional motor supply","relay auto manual","returnPath","Diagram",
      "Compare battery feed and terminal 30 independently of the relay control side.",
      ["ST-13","ST-15"],[point("battery.positive","+","Positive clamp"),point("battery.feed","Cable","Motor feed"),
        point("starter.b","30","Starter supply")],conventional),
    path("motor-24","Switched motor supply",converted,"convertPower","Terminal group",
      "Identify both batteries, the changeover assembly and starter tag before tracing. Never bridge terminals.",
      ["ST-14","ST-29"],[point("changeover.second","Battery","Switched battery"),point("changeover.studs","Studs","Power contacts"),
        point("changeover.cables","Cables","Switched feed"),point("starter.b","30","Starter supply")],conversion),
    path("converter-coil","Converter winding",converted,"convertPower","Isolated check",
      "Lowercase e and g are the converter winding pair. Keep the uppercase E contact distinct.",
      ["ST-29"],[point("changeover.coil","e","Converter coil"),point("changeover.coil","g","Converter coil")],conversion),
    path("converter-earth","Converter return contact",converted,"convertPower","Isolated check",
      "Continuity at rest. Open in the operated relay check. E is a relay mark, not a named body earth.",
      ["ST-29"],[contact("1−"),contact("E")],conversion),
    path("converter-parallel","Positive contact",converted,"convertPower","Isolated check",
      "Continuity at rest. Open in the operated relay check.",
      ["ST-29"],[contact("1+"),contact("2+")],conversion),
    path("converter-series","Series contact",converted,"convertPower","Isolated check",
      "Open at rest. Continuity in the operated relay check. These are isolated contact states, not switching instructions.",
      ["ST-29"],[contact("1−"),contact("2+")],conversion),
    path("hold-coil","Hold warning winding",converted,"holdAlert","Isolated check",
      "1 and 3 identify the warning relay coil. A persistent hold indication requires investigation before further starting.",
      ["ST-30"],[point("changeover.hold","1","Hold warning coil"),point("changeover.hold","3","Hold warning coil")],conversion),
    path("hold-contact","Hold warning contact",converted,"holdAlert","Isolated check",
      "2 and 4 have continuity in the operated relay check. Confirm the socket orientation independently.",
      ["ST-30"],[point("changeover.hold","2","Warning contact"),point("changeover.hold","4","Warning contact")],conversion),
    path("return","Engine return",starting+" "+charging,"returnPath","Return",
      "Functional return only. Identify the actual engine connection and battery polarity. No ground code or bolt location established.",
      ["ST-13","ST-14","CH-5"],[point("engine.block","Engine","Return reference"),
        point("battery.ground","Cable","Engine return"),point("battery.negative","−","Negative clamp")]),
    path("body","Body bond",starting+" "+charging,"returnPath","Return",
      "The body bond is distinct from the motor return. Check the fitted straps. This does not locate a lamp or timer earth.",
      ["BE-2","BE-11","CH-5"],[point("earth.body","Body","Body return"),point("battery.bond","Bond","Body strap"),
        point("battery.ground","Cable","Engine return")]),
  ];
}

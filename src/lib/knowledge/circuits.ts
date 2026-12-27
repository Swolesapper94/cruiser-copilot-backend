// Ordered excerpts from specific diagrams. Nodes identify the service parts
// used by the explorer, not literal harness runs or additional connectors.
const step = (target: string, label: string, mark: string) => ({
  target,
  label,
  mark,
});
type Step = ReturnType<typeof step>;
function branch(
  id: string,
  name: string,
  scope: string,
  condition: string,
  pages: string[],
  rules: string[],
  steps: Step[],
) {
  return {
    id,
    name,
    scope,
    condition,
    pages,
    requires: ["engine:0", ...rules],
    steps,
  };
}
const battery = step("battery.positive", "Battery", "Positive");
const am = step("distribution.am1", "AM1 links", "1.25B · 50 A");
const main = step("distribution.main", "MAIN link", "2.0L");
const switched = [
  battery,
  am,
  step("distribution.am2", "Switch feed", "AM2"),
  step("startControl.run", "Ignition", "IG2"),
  step("distribution.ign", "IGN fuse", "7.5 A"),
];
const ignitionIG2 = switched.slice(2);
const glow = step("distribution.glow", "GLOW link", "1.25B");
const rail = [
  step("harness.glow", "Plug supply", "G lead"),
  step("glow.rail", "Plug rail", "Parallel feed"),
];
const charging = ["charging:0"];
const ic = "HDJ80 · IC regulator";
const start = (automatic: boolean) =>
  branch(
    automatic ? "auto" : "manual",
    automatic ? "Start request · automatic" : "Start request · manual",
    "HDJ80 · " + (automatic ? "automatic" : "manual"),
    "START position. This branch ends at the relay coil. The motor feed is separate.",
    ["ST-13", "ST-14"],
    ["transmission:" + (automatic ? 1 : 0), "cranking:0,1"],
    [
      step("startControl.switch", "Starter switch", "AM1"),
      step("startControl.start", "Start contacts", "ST1"),
      automatic
        ? step("startControl.neutral", "Neutral start", "Interlock")
        : step("startControl.manual", "Manual branch", "Direct on drawing"),
      step("startControl.coil", "Relay coil", "ST"),
    ],
  );
const trigger = [
  step("startControl.contact", "Relay contacts", "B → MG"),
  step("harness.trigger", "Trigger lead", "MG → 50"),
  step("starter.s", "Starter switch", "Terminal 50"),
];
const instrument = "RM184E · diesel with tachometer · comparison";
const socket = step("meters.sockets", "Meter connectors", "Instrument side");
const board = step("meters.board", "Meter board", "Receiver circuit");
const meterFeed = [
  step("distribution.gauge", "GAUGE fuse", "Switched feed"),
  socket,
  board,
];
export const circuits = [
  branch(
    "lamp",
    "Charge warning lamp",
    ic,
    "Key ON, engine stopped. The CHG fuse is between the warning lamp and L.",
    ["CH-3", "CH-2", "CH-6"],
    charging,
    [
      ...ignitionIG2,
      step("harness.lamp", "Warning lamp", "Discharge"),
      step("distribution.chg", "CHG fuse", "7.5 A"),
      step("alternator.lamp", "Alternator", "L"),
    ],
  ),
  branch(
    "sense",
    "Regulator sense",
    ic,
    "Battery reference for the IC regulator. Follow S separately from the lamp and output leads.",
    ["CH-3"],
    charging,
    [
      battery,
      am,
      step("alternator.sense", "Sense input", "S"),
      step("alternator.regulator", "IC regulator", "S input"),
    ],
  ),
  branch(
    "run",
    "Regulator ignition",
    ic,
    "Key ON. The switched supply and the battery sense input have different paths.",
    ["CH-3"],
    charging,
    [...switched, step("alternator.ign", "Alternator", "IG")],
  ),
  branch(
    "output",
    "Charging output",
    ic,
    "Charging direction when the alternator is supplying the battery. B is a separate high-current lead.",
    ["CH-3"],
    charging,
    [
      step("alternator.output", "Output stud", "B"),
      step("harness.charge", "Output lead", "B lead"),
      main,
      battery,
    ],
  ),
  branch(
    "fuel-cut",
    "Fuel-cut solenoid",
    "80 series · diesel · sheet 4",
    "Ignition feed and engine-block return from the station-wagon drawing. Confirm F11 on the fitted loom.",
    ["WG-4"],
    ["volts:0"],
    [
      step("startControl.run", "Ignition", "I14 · 4 (IG2)"),
      step("distribution.ign", "IGN fuse", "F26 · 7.5 A"),
      step("harness.stop", "Fuel-cut feed", "IG4 · 10 (B-L)"),
      step("pump.solenoid", "Fuel cut", "F11 · 3 → 2"),
      step("engine.block", "Block ground", "EC · BR"),
    ],
  ),
  branch(
    "tach-signal",
    "Instrument · diesel tachometer",
    instrument,
    "Follow the pickup signal to the receiver. A speed command is not a measured pickup frequency.",
    ["BE-50", "BE-56"],
    ["cluster:0"],
    [
      step("meters.pickup", "Pump pickup", "Diesel signal"),
      socket,
      board,
      step("meters.tach", "Tachometer", "Engine speed"),
    ],
  ),
  branch(
    "oil-gauge",
    "Instrument · oil pressure",
    instrument,
    "Gauge sender branch only. A warning switch is a different circuit. An open sender can give a low indication without establishing pressure.",
    ["BE-50", "BE-62"],
    ["cluster:0"],
    [
      ...meterFeed,
      step("meters.pressure", "Oil gauge", "Receiver"),
      step("oil.sender", "Oil sender", "Gauge type"),
    ],
  ),
  branch(
    "coolant-gauge",
    "Instrument · coolant",
    instrument,
    "Follow the receiver to its sender. An open circuit can indicate cool even on a hot engine.",
    ["BE-50", "BE-60"],
    ["cluster:0"],
    [
      ...meterFeed,
      step("meters.temp", "Coolant gauge", "Receiver"),
      step("meters.sender", "Coolant sender", "Instrument sender"),
    ],
  ),
  branch(
    "volt-gauge",
    "Instrument · voltmeter",
    instrument,
    "The meter reads its switched supply relative to ground. Ground is a functional return. The physical earth point and harness routing are unresolved.",
    ["BE-50", "BE-62"],
    ["cluster:0"],
    [
      ...meterFeed,
      step("meters.voltage", "Voltmeter", "Board supply"),
      step("earth.dash", "Meter ground", "Return only"),
    ],
  ),
  start(true),
  start(false),
  branch(
    "relay",
    "Starter relay output",
    "HDJ80 · without converter timer",
    "Selected path with the relay contacts closed. Terminal 30 has a separate battery feed.",
    ["ST-13"],
    ["cranking:0"],
    [
      battery,
      main,
      step("startControl.plug12", "Relay input", "B"),
      ...trigger,
    ],
  ),
  branch(
    "changeover",
    "Switchover relay output",
    "HDJ80 · with converter timer",
    "Selected path with the relay contacts closed. The relay supply uses the ST link. This is not the changeover sequence.",
    ["ST-14"],
    ["cranking:1"],
    [
      step("changeover.second", "Second battery", "1+ side"),
      step("changeover.stlink", "ST link", "0.5 G"),
      step("startControl.plug24", "Relay input", "B"),
      ...trigger,
    ],
  ),
  branch(
    "timer",
    "Converter timer feed",
    "HDJ80 · with converter timer",
    "Key ON. Only the IG1 supply to the timer is shown. Never bridge the changeover circuit.",
    ["ST-14"],
    ["cranking:1"],
    [
      step("startControl.run", "Ignition", "IG1"),
      step("distribution.gauge", "GAUGE fuse", "10 A"),
      step("changeover.socket", "Timer connector", "2"),
      step("changeover.timer", "Converter timer", "IG1 input"),
    ],
  ),
  branch(
    "super",
    "Super Glow · main feed",
    "HDJ80 · Europe or Australia",
    "No. 1 relay closed. This branch shows the main feed only. Lamp timing cannot establish rail voltage.",
    ["ST-2"],
    ["preheattype:0"],
    [battery, glow, step("preheat.main", "No. 1 relay", "B → G"), ...rail],
  ),
  branch(
    "super-resistor",
    "Super Glow · resistor feed",
    "HDJ80 · Europe or Australia",
    "No. 2 relay closed. The resistor is in series with this feed. The No. 1 branch connects directly to the rail.",
    ["ST-2", "ST-7"],
    ["preheattype:0"],
    [
      battery,
      glow,
      step("preheat.sub", "No. 2 relay", "B → G"),
      step("preheat.resistor", "Glow resistor", "Series"),
      ...rail,
    ],
  ),
  branch(
    "super-feedback",
    "Super Glow · rail feedback",
    "HDJ80 · Europe or Australia",
    "The protected branch connects the plug rail to timer terminal 6. The main feed reaches the rail separately.",
    ["ST-2", "ST-5"],
    ["preheattype:0"],
    [
      step("glow.rail", "Plug rail", "Feedback tap"),
      step("preheat.feedback", "GLOW PLUG link", "0.3 P"),
      step("preheat.super", "Timer input", "6"),
    ],
  ),
  branch(
    "super-control",
    "Super Glow · timer input",
    "HDJ80 · Europe or Australia",
    "Key ON. The IGN feed reaches terminal 4. The indicator has a separate ENGINE fuse.",
    ["ST-2", "ST-5"],
    ["preheattype:0"],
    [...ignitionIG2, step("preheat.super", "Timer supply", "4")],
  ),
  branch(
    "fixed",
    "Fixed-delay glow feed",
    "HDJ80 · outside Europe and Australia",
    "Single relay closed. The plug supply is separate from the indicator.",
    ["ST-9"],
    ["preheattype:1", "market:1"],
    [battery, glow, step("preheat.single", "Glow relay", "B → G"), ...rail],
  ),
  branch(
    "fixed-control",
    "Fixed-delay timer input",
    "HDJ80 · outside Europe and Australia",
    "Key ON. IGN supplies the timer at 3. ENGINE supplies the separate lamp circuit in this drawing.",
    ["ST-9", "ST-10"],
    ["preheattype:1", "market:1"],
    [
      step("startControl.run", "Ignition", "IG1"),
      step("distribution.ign", "IGN fuse", "7.5 A"),
      step("preheat.fixed", "Timer supply", "3"),
    ],
  ),
  branch(
    "relay-return",
    "Starter relay · timer return",
    "HDJ80 · with converter timer",
    "The coil return goes to the timer. Compare the conventional diagram where E returns directly to ground. Never bridge the relay.",
    ["ST-14", "ST-13"],
    ["cranking:1"],
    [
      step("startControl.coil", "Relay coil", "E return"),
      step("changeover.socket", "Timer plug", "Return input"),
      step("changeover.timer", "Converter timer", "Coil control"),
    ],
  ),
];

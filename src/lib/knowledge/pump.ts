// Original reference graph. This is a map of the VE mechanism, never an
// evidence packet, a parts order, a teardown sequence or a test result.
import { pumpDiagnostics, failureModes } from "./pump-diagnostics";
import { catalogue } from "./pump-catalogue";
import { topicDetail, type Topic } from "./topics";

type Component = {
  role: string;
  pages: number[];
  topics: Topic[];
  links: [relation: string, target: string][];
};

const components = {
  body: {
    role: "The housing carries the shaft seal, inlet and pressure regulator. Internal fuel pressure also operates the timing mechanism.",
    pages: [31, 3, 49],
    topics: ["pump-supply", "speed-signal"],
    links: [
      ["Houses", "feed"],
      ["Supports", "timer"],
    ],
  },
  shaft: {
    role: "The keyed shaft drives the feed rotor and transmits rotation through the coupling. A gear on the shaft drives the governor.",
    pages: [32, 44, 50],
    topics: ["timing"],
    links: [
      ["Drives", "feed"],
      ["Turns", "cam"],
      ["Drives", "governor"],
    ],
  },
  feed: {
    role: "Four sliding blades sweep fuel through an eccentric liner. The regulator limits delivery pressure into the housing.",
    pages: [49, 3, 45, 50, 76, 77],
    topics: ["pump-supply"],
    links: [
      ["Pressurises", "body"],
      ["Driven by", "shaft"],
      ["Supplies", "timer"],
    ],
  },
  rollers: {
    role: "Four rollers support the face cam on the 1HD-T. A slide pin connects the ring to the timer sub-piston. Moving the ring shifts when the plunger rises.",
    pages: [51, 3, 32, 43, 52, 56],
    topics: ["timing"],
    links: [
      ["Supports", "cam"],
      ["Positioned by", "timer"],
    ],
  },
  cam: {
    role: "The coupling turns the face camplate against the rollers. Its changing face height produces the plunger stroke.",
    pages: [56, 32, 57],
    topics: ["timing"],
    links: [
      ["Runs on", "rollers"],
      ["Turned by", "shaft"],
      ["Drives", "plunger"],
    ],
  },
  plunger: {
    role: "One plunger rotates and strokes to distribute fuel to six outlets. Two springs load its seat against the camplate. The spill ring controls effective delivery.",
    pages: [57, 3, 42],
    topics: ["timing", "metering"],
    links: [
      ["Runs in", "head"],
      ["Metered by", "governor"],
      ["Driven by", "cam"],
    ],
  },
  head: {
    role: "The distributive head guides the plunger. Six delivery ports surround a central plug. The plug is separate from the fuel outlets.",
    pages: [41, 57, 64],
    topics: ["nozzle-supply", "metering", "pipe-leak"],
    links: [
      ["Guides", "plunger"],
      ["Feeds", "delivery"],
    ],
  },
  delivery: {
    role: "Each of the six ports has a valve, spring, seat and holder. A–F identify positions in the manual. They do not specify cylinder firing order.",
    pages: [41, 32, 58],
    topics: ["nozzle-supply", "pipe-leak"],
    links: [["Mounted on", "head"]],
  },
  timer: {
    role: "Housing pressure acts against the timer spring. The transverse piston carries the sub-piston, which moves the slide pin and turns the four-roller ring against shaft rotation. The plunger rises earlier. Cold and load-sensitive advance are separate checks.",
    pages: [51, 3, 32, 43, 44, 52, 76, 77, 78],
    topics: ["timing", "cold-advance"],
    links: [
      ["Supported by", "body"],
      ["Moves", "rollers"],
      ["Supplied by", "feed"],
    ],
  },
  governor: {
    role: "The adjusting lever tensions the speed control spring. Four flyweights act through the sleeve and governor link against the spring to position the spill ring on the plunger.",
    pages: [58, 3, 31, 57, 61],
    topics: ["metering"],
    links: [
      ["Controls", "plunger"],
      ["Driven by", "shaft"],
    ],
  },
  boost: {
    role: "On the 1HD-T, intake pressure deflects the diaphragm against its spring. The push rod, connecting pin and control lever change the full-load fuel limit through the governor linkage. Verify pump identification, market and BACS equipment before using a test curve.",
    pages: [30, 3, 38, 39, 65, 66, 67, 84, 85, 86],
    topics: ["metering"],
    links: [["Acts through", "governor"]],
  },
  solenoid: {
    role: "The ignition circuit energises this valve on the head. Switching the circuit off closes the fuel passage. Confirm the voltage variant on the actual pump.",
    pages: [32, 3, 67, 72],
    topics: ["fuel-shutoff"],
    links: [["Controls flow into", "head"]],
  },
  acsd: {
    role: "Optional automatic cold start device (ACSD). As the thermo-wax plunger extends on warming, the cold-start lever releases advance and the idle-up linkage relaxes. Check timer piston travel and adjusting lever clearance separately against fuel temperature.",
    pages: [31, 68, 69, 90, 91],
    topics: ["cold-advance"],
    links: [
      ["Biases when cold", "timer"],
      ["Raises idle through", "governor"],
    ],
  },
} satisfies Record<string, Component>;

export type PumpGroup = keyof typeof components;
const ids = Object.keys(components) as PumpGroup[];

export function pumpComponentsForTopic(topic: string) {
  return ids.filter((id) =>
    (components[id] as Component).topics.some((key) => key === topic),
  );
}

export const injectionPump = {
  id: "1hd-t/injection-pump",
  status: "reference-only",
  engineCode: "1HD-T",
  manual: "RM172E",
  components: ids.map((id) => {
    const component: Component = components[id];
    return {
      id,
      role: component.role,
      failureModeIds: failureModes
        .filter((mode) => mode.group === id)
        .map((mode) => mode.id),
      sources: component.pages.map((page) => ({
        printedPage: "FU-" + page,
        pdfPage: 139 + page,
      })),
      topics: component.topics.map(topicDetail),
      links: component.links.map(([relation, target]) => ({
        relation,
        target,
      })),
    };
  }),
  diagnostics: pumpDiagnostics,
  catalogue,
};

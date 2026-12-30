// Explicit, conservative aliases. Directions are relative to the canonical
// predicate. A display match never proves fitment, flow or service order.
type Domain = "structure" | "motion" | "flow" | "control" | "context";
type Direction = "forward" | "reverse" | "symmetric" | "unresolved";
type Term = { relation: string; direction: Direction };
const dictionary = new Map<string, Term>();
export const types: { code: string; domain: Domain }[] = [];
const key = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
function define(
  code: string,
  domain: Domain,
  forward: string[],
  reverse: string[] = [],
  symmetric = false,
) {
  types.push({ code, domain });
  function add(label: string, direction: Direction) {
    if (dictionary.has(key(label)))
      throw Error("Duplicate catalog term " + label);
    dictionary.set(key(label), { relation: code, direction });
  }
  for (const label of forward) add(label, symmetric ? "symmetric" : "forward");
  for (const label of reverse) add(label, "reverse");
}
define("overview", "context", []);
define("related", "context", []);
define(
  "contains",
  "structure",
  ["includes", "contains", "houses"],
  ["part of", "housed in", "located in", "inside"],
);
define("mounts_to", "structure", [
  "mounted on",
  "mounted to",
  "mounted in",
  "mounts to",
  "mounts on",
  "mount to",
  "mount on",
  "mounted at",
  "mounts at",
  "mounts in",
]);
define("bolts_to", "structure", [
  "bolts to",
  "bolt to",
  "bolted to",
  "bolts into",
]);
define(
  "fastens",
  "structure",
  ["secures", "secure", "fastens", "fasten"],
  ["secured by", "fastened by"],
);
define("supports", "structure", ["support", "supports"], ["supported by"]);
define("carries", "structure", ["carry", "carries"], ["carried by"]);
define(
  "locates",
  "structure",
  ["locate", "locates", "positions", "position"],
  ["located by", "positioned by"],
);
define(
  "holds",
  "structure",
  ["holds", "hold", "retains", "retain"],
  ["retained by", "held by"],
);
define("clamps", "structure", ["clamps", "clamp"], ["clamped by"]);
define("seals", "structure", ["seals", "seal"], ["sealed by"]);
define("seats_in", "structure", ["seats in", "seat in", "seated in"]);
define("guides", "structure", ["guides", "guide"], ["guided by"]);
define(
  "protects",
  "structure",
  ["protect", "protects", "shields"],
  ["protected by"],
);
define("covers", "structure", ["covers", "cover"], ["covered by"]);
define("mates_with", "structure", ["mates with", "mate with"], [], true);
define(
  "connects_to",
  "structure",
  ["connected to", "joined to", "connects to", "connect to"],
  [],
  true,
);
define(
  "drives",
  "motion",
  ["drives", "drive", "turns", "drives by belt", "drives via belt"],
  ["driven by", "turned by"],
);
define("moves", "motion", ["moves", "move"], ["moved by"]);
define("meshes_with", "motion", ["meshes with", "mesh with"], [], true);
define("runs_in", "motion", ["runs in", "run in"]);
define("loads", "motion", ["loads", "load"], ["loaded by"]);
define(
  "feeds",
  "flow",
  ["feeds", "feed", "supplies", "supply", "feeds one of six", "discharges to"],
  ["fed by", "supplied by", "draws from", "receives from"],
);
define("returns_via", "flow", [
  "returns via",
  "returns through",
  "returns fuel to",
]);
define(
  "pressurizes",
  "flow",
  ["pressurise", "pressurises", "pressurizes"],
  ["pressurised by"],
);
define("cools", "flow", ["cool", "cools"], ["cooled by"]);
define("lubricates", "flow", ["lubricates"], ["lubricated by"]);
define(
  "controls",
  "control",
  ["controls", "commands"],
  ["controlled by", "commanded by"],
);
define("signals", "control", ["signals", "signal"], ["signalled by"]);
define(
  "monitors",
  "control",
  ["monitors", "reads", "senses"],
  ["monitored by"],
);
define(
  "same_cylinder",
  "context",
  ["same cylinder as", "shares cylinder with"],
  [],
  true,
);
define("above", "context", ["above"], ["below"]);
define("details", "context", ["details", "detail of"], ["detailed from"]);
define("compare", "context", ["compare", "compare principle"], [], true);
define("behind", "context", ["behind"], ["in front of"]);
define("beside", "context", ["beside"], [], true);
define(
  "surrounds",
  "structure",
  ["surrounds", "encloses"],
  ["surrounded by", "enclosed by"],
);
define("attached_to", "structure", [
  "attached to",
  "attach to",
  "fastened to",
  "secured to",
  "fasten to",
  "fastens to",
]);
define("clips_to", "structure", ["clips to", "clip to"]);
define(
  "anchored_to",
  "structure",
  ["anchored at", "anchored to"],
  ["anchors", "anchor"],
);
define("threads_into", "structure", [
  "thread into",
  "threads into",
  "threaded into",
]);
define("threads_onto", "structure", ["threads onto", "thread onto"]);
define("pressed_into", "structure", ["pressed into"]);
define("splined_to", "structure", ["splined to"], [], true);
define("passes_through", "structure", [
  "passes through",
  "pass through",
  "runs through",
]);
define("seals_against", "structure", ["seals against", "seal against"]);
define("seats_against", "structure", ["seats against", "seat against"]);
define("seats_on", "structure", ["seats on", "seated on", "seat on"]);
define("rests_on", "structure", ["rest on", "rests on"]);
define("contacts", "structure", ["contacts", "contact", "meets"], [], true);
define("indexes", "structure", ["indexes", "index"], ["indexed by"]);
define("spaces", "structure", ["spaces"], ["spaced by"]);
define("locks", "structure", ["lock", "locks"], ["locked by"]);
define("isolates", "structure", ["isolates"], ["isolated by"]);
define("connects_via", "structure", [
  "connected through",
  "connected via",
  "connects through",
  "connected by",
]);
define("couples", "motion", ["couples", "couple"], ["coupled by"]);
define("slides_in", "motion", ["slides in", "slide in", "slides into"]);
define("slides_on", "motion", ["slides on", "slide on"]);
define("slides_against", "motion", ["slides against", "slide against"]);
define("runs_on", "motion", ["runs on", "run on"]);
define("turns_with", "motion", ["turns with", "turn with"], [], true);
define("engages", "motion", ["engage", "engages"], ["engaged by"]);
define("pivots_on", "motion", ["pivots on", "pivot on"]);
define("acts_on", "motion", ["acts on", "act on"]);
define("bears_on", "motion", ["bears on", "bear on"]);
define("opens", "motion", ["opens", "open"], ["opened by"]);
define("closes", "motion", ["closes", "close"], ["closed by"]);
define("pulls", "motion", ["pulls", "pull"], ["pulled by"]);
define("shifts", "motion", ["shifts", "shift"], ["shifted by"]);
define("applies", "motion", ["applies", "apply"], ["applied by"]);
define("fed_via", "flow", ["fed through", "fed via", "supplied via"]);
define("collects_from", "flow", ["collects from", "collect from"]);
define("returns_from", "flow", ["returns from"]);
define("draws_through", "flow", ["draws through"]);
define("branches_from", "flow", ["branches from"]);
define("heats", "flow", ["heat", "heats"], ["heated by"]);
define("requests", "control", ["requests", "request"], ["requested by"]);
define("selects", "control", ["selects", "select"], ["selected by"]);
define(
  "operates",
  "control",
  ["operate", "operates", "actuates"],
  ["operated by", "actuated by"],
);
define("regulates", "control", ["regulates"], ["regulated by"]);
define("limits", "control", ["limits"], ["limited by"]);
define("switches", "control", ["switches"], ["switched by"]);
define("powers", "control", ["powers"], ["powered by"]);
define("triggers", "control", ["triggers"], ["triggered by"]);

export function classify(wording: string): Term {
  return (
    dictionary.get(key(wording)) ?? {
      relation: "related",
      direction: "unresolved",
    }
  );
}

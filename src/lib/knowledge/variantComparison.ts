// Drawing eligibility only. Never use a shared drawing as proof of interchange
// or infer a chassis, transmission code or market from the model prefix.
type Options = Readonly<Record<string, string | number | undefined>>;
type Assembly = {
  name: string;
  parts: readonly { id: string; name: string }[];
};
type Reference = { id: string; options: Options };
export type DrawingStatus = "reference" | "unknown" | "excluded";

export function indexRequirements(optional: Record<string, readonly string[]>) {
  const byTarget = new Map<string, string[]>();
  for (const [rule, targets] of Object.entries(optional)) {
    for (const target of new Set(targets)) {
      const rules = byTarget.get(target);
      if (rules) rules.push(rule);
      else byTarget.set(target, [rule]);
    }
  }
  return (alias: string) => byTarget.get(alias)?.slice() ?? [];
}

export function matchOption(
  choice: string | number | undefined,
  allowed: string,
): DrawingStatus {
  if (choice === undefined || choice === "") return "unknown";
  return allowed.split(",").includes(String(choice)) ? "reference" : "excluded";
}

function check(options: Options, rules: string[]): DrawingStatus {
  let result: DrawingStatus = "reference";
  for (const rule of rules) {
    const [key, values] = rule.split(":");
    const status = matchOption(options[key], values);
    if (status === "excluded") return status;
    if (status === "unknown") result = status;
  }
  return result;
}

export function compareVariants(
  systems: Record<string, Assembly>,
  requirements: (alias: string) => string[],
  left: Reference,
  right: Reference,
) {
  if (left.id === right.id) throw Error("Choose two different references");
  const counts = { different: 0, shared: 0, unresolved: 0, excluded: 0 };
  const rows = Object.entries(systems).flatMap(([assembly, system]) => {
    const parent = requirements(assembly);
    function row(alias: string, name: string) {
      const rules =
        alias === assembly
          ? parent
          : [...new Set([...parent, ...requirements(alias)])];
      const a = check(left.options, rules);
      const b = check(right.options, rules);
      const category: keyof typeof counts =
        a === "unknown" || b === "unknown"
          ? "unresolved"
          : a !== b
            ? "different"
            : a === "reference"
              ? "shared"
              : "excluded";
      counts[category]++;
      return { assembly, alias, name, rules, a, b, category };
    }
    return [
      row(assembly, system.name),
      ...system.parts.map((part) => row(assembly + "." + part.id, part.name)),
    ];
  });
  return { counts, rows };
}

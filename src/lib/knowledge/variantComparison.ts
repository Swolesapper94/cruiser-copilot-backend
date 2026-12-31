// Drawing eligibility only. Never use a shared drawing as proof of interchange
// or infer a chassis, transmission code or market from the model prefix.
type Options = Readonly<Record<string, string | number | undefined>>;
type Assembly = {
  name: string;
  parts: readonly { id: string; name: string }[];
};
type Reference = { id: string; model?: string; options: Options };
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

function check(
  options: Options,
  rules: string[],
  missing?: string[],
): DrawingStatus {
  let result: DrawingStatus = "reference";
  for (const rule of rules) {
    const [key, values] = rule.split(":");
    const status = matchOption(options[key], values);
    if (status === "excluded") {
      // A conflicting known rule wins over any pending parent or child gate.
      if (missing) missing.length = 0;
      return status;
    }
    if (status === "unknown") {
      if (missing && !missing.includes(key)) missing.push(key);
      result = status;
    }
  }
  return result;
}

function classify(a: DrawingStatus, b: DrawingStatus) {
  if (a === "unknown" || b === "unknown") return "unresolved";
  if (a !== b) return "different";
  return a === "reference" ? "shared" : "excluded";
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
      const category = classify(a, b);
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

// Only a comparison can use these hypothetical choices. Neither the original
// references nor the projected results are inputs to a vehicle record.
type Dictionary = Readonly<Record<string, readonly string[]>>;
type Trial = Readonly<Record<string, number>>;
type Comparison = ReturnType<typeof compareVariants>;

export function reviewEquipment(
  base: Comparison,
  dictionary: Dictionary,
  left: Reference,
  right: Reference,
  trialA: Trial = {},
  trialB: Trial = {},
) {
  // Keep groups stable as questions are answered. A drawing needing both an
  // axle and a brake check counts once within each group, once in the totals.
  const groups = new Map<
    string,
    { key: string; count: number; a: number; b: number }
  >();
  const pending = base.rows
    .filter((row) => row.category === "unresolved")
    .map((row) => {
      const a: string[] = [],
        b: string[] = [];
      check(left.options, row.rules, a);
      check(right.options, row.rules, b);
      const keys = [...new Set([...a, ...b])];
      for (const key of keys) {
        const q = groups.get(key) ?? { key, count: 0, a: 0, b: 0 };
        q.count++;
        if (a.includes(key)) q.a++;
        if (b.includes(key)) q.b++;
        groups.set(key, q);
      }
      return { row, keys };
    });

  function choices(profile: Reference, key: string, needed: number) {
    if (!needed || !Object.hasOwn(dictionary, key)) return [];
    return dictionary[key]
      .map((label, value) => ({ label, value }))
      .filter(
        ({ label }) =>
          key !== "chassis" ||
          (!!profile.model && label.startsWith(profile.model)),
      );
  }
  const questions = [...groups.values()]
    .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key, "en"))
    .map((q) => ({
      ...q,
      left: choices(left, q.key, q.a),
      right: choices(right, q.key, q.b),
    }));

  function preview(profile: Reference, trial: Trial, side: "left" | "right") {
    for (const [key, value] of Object.entries(trial)) {
      const q = questions.find((item) => item.key === key);
      if (!q?.[side].some((choice) => choice.value === value))
        throw Error("Unsupported equipment preview");
    }
    return { ...profile.options, ...trial };
  }

  const optionsA = preview(left, trialA, "left"),
    optionsB = preview(right, trialB, "right");
  const counts = { ...base.counts };
  const rows = pending.map(({ row, keys }) => {
    const missingA: string[] = [],
      missingB: string[] = [];
    const a = check(optionsA, row.rules, missingA);
    const b = check(optionsB, row.rules, missingB);
    const category = classify(a, b);
    counts.unresolved--;
    counts[category]++;
    return { ...row, keys, a, b, missingA, missingB, category };
  });
  // Count each still-unknown drawing once per reference. An answer can
  // exclude it outright even when another parent or child gate is missing.
  function inspection(side: "left" | "right", options: Options) {
    const missing = side === "left" ? "missingA" : "missingB";
    const byKey = new Map<string, typeof rows>();
    let unresolved = 0;
    for (const row of rows) {
      if (row[missing].length) unresolved++;
      for (const key of row[missing]) {
        const group = byKey.get(key);
        if (group) group.push(row);
        else byKey.set(key, [row]);
      }
    }
    const checks = questions.flatMap((q) => {
      const targets = byKey.get(q.key);
      if (!targets) return [];
      const dependsOn = [...new Set(targets.flatMap((r) => r[missing]))]
        .filter((key) => key !== q.key)
        .sort();
      const outcomes = q[side].map(({ value, label }) => {
        const next = { ...options, [q.key]: value };
        let shown = 0,
          excluded = 0;
        for (const { rules } of targets) {
          const status = check(next, rules);
          if (status === "reference") shown++;
          if (status === "excluded") excluded++;
        }
        return {
          value,
          label,
          shown,
          excluded,
          pending: targets.length - shown - excluded,
        };
      });
      // Rank by the least progress across allowed answers. A missing
      // dictionary entry must remain visible without implying a choice.
      const minimum = outcomes.length
        ? Math.min(...outcomes.map((o) => o.shown + o.excluded))
        : 0;
      return [
        { key: q.key, affected: targets.length, minimum, dependsOn, outcomes },
      ];
    });
    checks.sort(
      (a, b) =>
        b.minimum - a.minimum ||
        b.affected - a.affected ||
        a.key.localeCompare(b.key, "en"),
    );
    return { unresolved, checks };
  }
  return {
    questions,
    counts,
    rows,
    inspection: {
      left: inspection("left", optionsA),
      right: inspection("right", optionsB),
    },
  };
}

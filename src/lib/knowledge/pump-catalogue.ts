import { readFileSync } from "node:fs";
import { z } from "zod";

// Catalogue leads only. Year 1992 in these URLs is a selector for the
// generation. Use the inclusive production intervals in the parts table.
const models = [
  {
    code: "HDJ81V-RNMEX",
    transmission: "Manual",
    variants: [
      ["1990-01", "1991-03"],
      ["1991-04", "1992-07"],
      ["1992-08", "1994-12"],
    ],
  },
  {
    code: "HDJ81V-RNPEX",
    transmission: "Automatic",
    variants: [
      ["1990-01", "1992-07"],
      ["1992-08", "1994-12"],
    ],
  },
  {
    code: "HDJ81V-RNPGX",
    transmission: "Automatic",
    variants: [["1992-08", "1994-12"]],
  },
];

export const catalogue = models.map(({ code, transmission }) => ({
  code,
  transmission,
}));

// Only opt-in catalogue identifiers can be served, never arbitrary fields,
// filenames, source text, or service settings from a local file.
export function readPumpNumbers(path?: string): Record<string, string> {
  if (!path) return {};
  try {
    return z
      .record(
        z.string().regex(/^HDJ81V-RN(?:MEX|PEX|PGX)\/\d{4}-\d{2}$/),
        z.string().regex(/^\d{5}-\d{5}$/),
      )
      .parse(JSON.parse(readFileSync(path, "utf8")));
  } catch {
    console.warn("Pump identifiers unavailable. Using catalogue links only.");
    return {};
  }
}

export function pumpListing(
  code: unknown,
  month: unknown,
  numbers: Record<string, string> = {},
) {
  const model = models.find((item) => item.code === code);
  if (
    !model ||
    typeof month !== "string" ||
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)
  )
    return null;
  const matches = model.variants.filter(
    ([from, to]) => from <= month && month <= to,
  );
  if (matches.length !== 1) return null;
  const [[from, to]] = matches;
  const secondPage = from === "1992-08" && model.code !== "HDJ81V-RNPGX";
  const source =
    "https://www.toyodiy.com/parts/p_J_1992_TOYOTA_LAND+CRUISER_" +
    model.code +
    "_2202" +
    (secondPage ? ".3" : "") +
    ".html";
  return { from, to, source, number: numbers[model.code + "/" + from] ?? null };
}

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";

it("generates repeatable, standalone response types and refuses incompatible consumers", () => {
  const dir = mkdtempSync(join(tmpdir(), "diagnostic-contract-"));
  const file = join(dir, "responses.ts");
  const run = (...args: string[]) => execFileSync(process.execPath,
    ["--import", "tsx", "src/scripts/export-contract.ts", ...args], { stdio: "pipe" });
  try {
    run(file);
    const original = readFileSync(file, "utf8");
    const duplicate = join(dir, "second.ts");
    run(duplicate);
    expect(readFileSync(duplicate, "utf8")).toBe(original);
    expect(original).not.toMatch(/\b(import|require|process|tokenHash|caseKey|any|declare)\b|https?:|[/\\](?:workspace|home|tmp|Users)[/\\]/);
    expect(original.match(/export type /g)).toHaveLength(2);
    expect(original).toContain("specificationLocked: boolean;");
    writeFileSync(file, original.replace("specificationLocked: boolean;", "specificationLocked: string;"));
    expect(() => run("--check", file)).toThrow(/diagnostic contract differs/);
    expect(readFileSync(file,"utf8")).toContain("specificationLocked: string;");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}, 90000);

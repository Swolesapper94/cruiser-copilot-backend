import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { fuelGraph } from "./fuel";
import { indexedCheck, referenceRows, referenceFile } from "./workshop";

it("rejects a different edition even if the server returns the requested byte count", async () => {
  expect(indexedCheck("constructor")).toBe(false);
  expect(indexedCheck("compression")).toBe(false);
  for (const id of fuelGraph.referenceChecks) {
    expect(indexedCheck(id)).toBe(true);
    await expect(
      referenceRows(id, async (_, size) => Buffer.alloc(size)),
    ).rejects.toThrow("Unmatched manual stream");
  }
});

// A local replay can read both originals directly from a private synced folder.
const engine = process.env.CRUISER_ENGINE_PDF || "data/manuals/engine.pdf";
const chassis = process.env.CRUISER_CHASSIS_PDF || "data/manuals/chassis.pdf";
const requested = !!(process.env.CRUISER_ENGINE_PDF || process.env.CRUISER_CHASSIS_PDF);
it.skipIf(!requested && (!existsSync(engine) || !existsSync(chassis)))(
  "reads each checked stream of the local private edition without exporting tables",
  async () => {
    const pdf = {
      engine: readFileSync(engine),
      chassis: readFileSync(chassis),
    };
    const rows = (
      await Promise.all(
        fuelGraph.referenceChecks.map((check) =>
          referenceRows(check, async (start, size) =>
            pdf[referenceFile(check)].subarray(start, start + size),
          ),
        ),
      )
    ).flat();
    expect(rows).toHaveLength(169);
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
    for (const r of rows) {
      expect(r.values.every((n) => n > 0)).toBe(true);
      expect(r.condition).not.toMatch(/\{[nm]\}/);
      expect(r.values).toHaveLength(
        ["tolerance", "range"].includes(r.kind) ? 2 : 1,
      );
    }
    const first = (key: string) => rows.find((r) => r.check === key)!.values[0];
    expect(first("oilPressure")).toBeLessThan(
      rows.find((r) => r.quantity === "Raised speed pressure")!.values[0],
    );
    expect(first("pivotDrag")).toBeLessThan(first("hubDrag"));
    expect(first("ringMesh")).toBeLessThan(
      rows.find((r) => r.quantity === "Ring gear backlash")!.values[0],
    );
    expect(first("capRelief")).toBeLessThan(first("coolantLoss"));
    expect(first("boostPressure")).toBeLessThan(first("gateTravel"));
  },
);

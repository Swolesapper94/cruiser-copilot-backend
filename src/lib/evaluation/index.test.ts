import { describe, expect, it } from "vitest";
import { evaluateBaseline } from "./index";
describe("Diagnostic evaluation baseline", () => {
  it("executes every labelled expectation and reports failures", () => {
    const report = evaluateBaseline();
    expect(report.results.flatMap((result) => result.failures)).toEqual([]);
    expect(report.passed).toBe(report.total);
    expect(report.realWorldCases).toBe(0);
  });
});

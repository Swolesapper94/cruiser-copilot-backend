import { evaluateBaseline } from "@/lib/evaluation";
const report = evaluateBaseline();
if (process.argv.includes("--json"))
  console.log(JSON.stringify(report, null, 2));
else {
  console.log(
    `Synthetic diagnostic regression: ${report.passed}/${report.total} cases passed.`,
  );
  for (const result of report.results) {
    console.log(`${result.passed ? "PASS" : "FAIL"} ${result.id}`);
    for (const failure of result.failures) console.log(`  ${failure}`);
  }
  console.log(report.limitation);
}
process.exitCode = report.passed === report.total ? 0 : 1;

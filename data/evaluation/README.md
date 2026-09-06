# Diagnostic evaluation

Run `npm run evaluate` for a readable report or `npm run evaluate -- --json`
for machine-readable results. The runner is also executed by a test and GitHub CI.

`fixtures.json` contains six synthetic regression cases from the original MVP
specification. Every declared expectation is validated and executed. Unknown
expectation fields fail validation rather than silently being ignored.

These are not real repair histories and the pass rate is not a diagnostic accuracy
claim. The runner uses an isolated empty evidence store so live corpus changes do
not contaminate the baseline.

Keep permitted, de-identified real case records in `private/` and follow
[the pilot plan](../../docs/PILOT_PLAN.md). Real cases still need collection,
specialist labels and an evaluation adapter before they can be reported as tested.

# Cruiser Copilot pilot plan

Updated: 2026-09-05

## First users and initial coverage

Start with experienced DIY Land Cruiser owners and independent specialists using
70/80 Series 1HZ or 1HD-T diesels. The implemented diagnostic branch covers hard
starting and related smoke observations. Cooling/overheating and general electrical
diagnostics remain candidates for later work, not validated coverage.

Success means the user can describe the exact vehicle, understand the next proposed
test and its limitations, record what happened, and hand the session to a technician.

## Current readiness

- The review console is at /review. Its administrative key is INGESTION_ADMIN_TOKEN
  in the backend environment. Credentials are retained in the current page only.
- Local pilot sessions and evidence can persist using SESSION_STORE=file and
  EVIDENCE_STORE_PATH. These stores are for one API process.
- /garage lists sessions from this browser. It does not synchronize across devices.
- A plain-text handoff is downloadable from a diagnostic session. It preserves
  observations, uncertainties, citations, proposed tests and the recorded outcome.
- Six synthetic diagnostic fixtures run through npm run evaluate and GitHub CI.
  They check software behavior only. No real historical validation cases exist yet.
- Forum registry entries remain inactive. Their adapters and review contracts exist;
  actual collection depends on the recorded source permission state.
- No real OEM material was acquired or imported during this implementation.

## First corpus work package

For one chosen vehicle configuration and the starting/smoke branch, acquire:

1. Applicable factory engine repair material and identification/applicability pages.
2. Relevant starting/preheat and fuel-system information.
3. Applicable revisions or bulletins, if available.
4. A small set of owner or specialist repair histories with explicit outcomes.

For each source record publisher, document number, edition, covered vehicle ranges,
reuse rights, permission reference and location. Leave unknown fields unresolved.
Do not treat owning a copy as evidence of all requested reuse rights.

Use services/ingestion/ingest.py evidence-plan on a local manual to preserve page
numbers and text. Add extracted claims with exact quotations and applicability,
validate them, and import through /review or npm run evidence -- import <file>.
The CLI requires EVIDENCE_STORE_PATH; stop the API before using the CLI against
the same file. Use the HTTP import while the API is running.

An import remains pending until a reviewer decides. Start with 10–20 carefully
checked passages. Expand only after the retrieval matches the intended vehicle
and the original citations can be checked.

## Historical validation set

Collect 20–50 real, de-identified cases with reuse permission. Keep them under
data/evaluation/private/ (ignored by Git). Each case needs:

- Case ID and private source/permission reference.
- Vehicle identification and unresolved applicability.
- Complaint, chronology, observations and tests in order.
- The actual eventual finding, repair and follow-up.
- The next acceptable tests at each checkpoint, labelled by a specialist before
  seeing the app's recommendation.
- Reviewer identity, review date and any disagreement.

Run each checkpoint without showing later outcomes to the app. Measure acceptable
next-test rate, source applicability, citation accuracy, unsupported claims and
whether the app asks for the missing information that matters. Report real-case
results separately from synthetic regression tests.

## Five-to-ten-person pilot

Recruit 5–10 consenting owners or technicians. Do not contact anyone until outreach
is authorized. Observe a real session, including phone use in the garage. Record
whether the proposed test was understood, attempted, useful and followed by a
documented result. Collect time to first useful action, abandoned intake steps,
missing tools, source errors and the saved handoff report.

A proposed pilot exit target is zero fabricated specifications or incorrect
authority labels, every substantive citation traceable, and no unresolved critical
applicability error. Set practical next-test acceptance targets with the specialist
after reviewing the first cases; do not infer clinical-style accuracy from a small
sample.

## Next milestones

1. Obtain and review the first source packet.
2. Add permission-cleared crawler sources and review their first small imports.
3. Label and run historical checkpoints.
4. Recruit participants and observe sessions.
5. Use findings to prioritize accounts, cross-device garage, report formats,
   offline use and additional diagnostic branches.

# 1HD-T pump evidence

The component graph publishes navigation and check relationships under
`recordModel.pumpEvidence`. A factory entry documents the original build.
A dated fitted or removed entry describes the pump on the truck. A bench
entry is a dated reading from a report, tagged with the identifier printed on
that report. Readings require a plan, conditions, pump rpm, quantity and unit.
Volume per outlet requires the outlet and number of measuring strokes.

The garage returns an independently reviewed edition at
`GET /api/garage/pump-reference` after owner authentication. The route verifies
the exact bytes of a fixed private Blob object before serving them. The public
graph, diagnostics, vehicle identity and eligibility gates never use these
values. A catalogue family never resolves a tag suffix. Selecting a manual
example does not write to the fleet or approve a service setting.

## Preparing a reviewed edition

Use `npx tsx src/scripts/prepare-pump-reference.ts /private/path/1HD-T-pump-data.json`
with the reviewed research export. This verifies its fingerprint and removes
source URLs and identifiers for private files. Store the resulting bytes as
a new private object at `garage/v1/pump-<sha256>.json`. Keep original manuals,
exports and generated packs outside version control. Revised editions need
an explicit review, new fingerprints in both applications and a new blob.
Retain the previous edition for rollback.

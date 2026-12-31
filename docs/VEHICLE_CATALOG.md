# Vehicle catalog

The 80 Series is the first data source. The public catalog describes the model, a configuration selects factory equipment, and an owner can record changes to one truck. A proposed build never changes the reference truck.

## Run locally

Use the repository lockfile and Node 24. PGlite runs PostgreSQL inside the build or local process. No database server or cloud credentials are needed.

```sh
npm ci
npm run catalog:check
npm run catalog:local
npm run build
```

- `catalog:check` and `build` use fresh in-memory databases. A failed import, changed explorer output or inconsistent equipment decision blocks the build.
- `catalog:local` opens a persistent single-user database under ignored `data/runtime/catalog/`. Run one process against that directory at a time. Keep local inputs and backups private.
- The [schema](../packages/database/catalog/001_catalog.sql) uses PostgreSQL tables, foreign keys and views. It is independent of the optional evidence and diagnostic schemas. Migrations run in a transaction with a checksum. Add a follow-up migration for future changes to an installed schema.
- The server bundle contains the public projection only. Development reads the same authoring data directly. Garage storage, owner authentication and public assembly URLs are unchanged. Moving a working database to managed PostgreSQL would require a server driver, credentials and a separate migration.

## How the records fit together

| Record | Meaning |
| --- | --- |
| `catalog.design_revision` | A design key and content revision. Default keys are scoped to the platform. Use the adapter's explicit `designKeys` mapping to share a known design across platforms. Similar names alone do not establish interchangeability. |
| `catalog.release`, `node`, `source_page` | A versioned snapshot maps stable viewer aliases to design revisions, hierarchy and manual page locators. Authoring changes produce a new release. |
| `inspection_feature`, `feature_link` | Finer inspection targets inside a selectable group, with their original source labels and links. |
| `occurrence`, `port`, `connection` | Addressable positions and their connections, including the basis and source of each edge. A grouped part can still have several positions. |
| `navigation`, `term`, `relation_type` | Original navigation labels, a canonical relationship and its direction. Only the first label per destination appears in the legacy viewer. Additional labels remain queryable. |
| `motion_route`, `motion_step` | Each ordered path can branch or revisit a component. Every step has a foreign key to its viewer alias. |
| `build_site`, `build_target`, `service_operation` | Links between component aliases, comparison options, service checks and drawing references. |
| `choice`, `requirement`, `configuration`, `selection` | Equipment choices, eligibility rules and selected values. Configurations share one model graph. |
| `garage_catalog.truck`, `part_event` | A private truck pins a configuration and release. Events record evidence against a specific slot. Owner and truck IDs scope each event. |

The authoring files under `src/lib/knowledge` remain the source for the LC80 adapter. The renderer, meshes, camera transitions, simulation code and timing stay in the existing viewer. The release stores the remaining viewer metadata and simulation settings as ordered JSON. Projection reconstructs the original vehicle and fuel graphs, including the order of labels and animation steps.

`pump.delivery` still opens the same exploded group. Its six positions are `pump.delivery@1` through `pump.delivery@6`. The second illustrative trace connects `pump.delivery@2`, `pipes.line2`, `injectors.holder@2` and `injectors.nozzle@2`. These numbers follow the displayed cylinder paths. Identifying physical distributor ports requires separate evidence.

## Inspect the public API

Run `npm run dev` and use the existing backend port.

```sh
curl http://localhost:4000/api/catalog/v1
curl http://localhost:4000/api/catalog/v1/components/pump.delivery
curl http://localhost:4000/api/catalog/v1/components/manual.case
```

The first response lists public profiles and terminology. The component response includes positions, original and alternate navigation, connections, feature IDs, animation routes, Build and service targets, and applicability for each public profile.

- `reference` means the encoded rules allow the reference drawing. It does not guarantee exact fitment.
- `excluded` means at least one known selection conflicts with a part or its assembly.
- `unknown` means a required selection is missing. A known conflict takes priority.

The navigation vocabulary describes candidate relationships. For example, “Sealed by” reverses the direction of `seals`. Assembly overviews stay separate. Ambiguous wording retains its original text with direction `unresolved`. Review the most frequent component labels before extending [the vocabulary](../src/lib/catalog/vocabulary.ts).

```sql
SELECT wording, visible, uses FROM catalog.review_queue
WHERE release_id = $1 ORDER BY visible DESC, wording;
```

## Add a configuration or test an owner record

Add a reviewed public profile to [configurations.json](../src/lib/catalog/configurations.json) to publish it. The adapter currently accepts the HDJ80 and HDJ81 families with the 1HD-T. Options use the zero-based indices in the fuel graph for this release. Supply only known selections. A new engine or platform requires mapping its own evidence, design keys, equipment, geometry and motions.

For a local trial, save this synthetic batch as `data/runtime/example.json` after the first local run and use `npm run catalog:local -- data/runtime/example.json`.

```json
{
  "configurations": [
    {
      "id": "demo-at",
      "model": "HDJ81",
      "engine": "1HD-T",
      "options": { "transmission": 1 }
    }
  ],
  "trucks": [
    {
      "owner": "demo",
      "id": "truck-01",
      "configuration": "demo-at",
      "events": [
        {
          "id": "proposal-01",
          "slot": "injectors.holder@2",
          "action": "proposed",
          "part": "Example replacement",
          "date": "2026-01-10",
          "evidence": "Demo quote"
        }
      ]
    }
  ]
}
```

The importer accepts identical replays. A changed event under the same ID, an unknown slot or a conflicting factory selection rolls back the private batch. An existing truck retains its original configuration. To append events after a new catalog release, pass the original `release` ID on the truck.

The local `truckPosition` reader returns factory history, installed state, proposals and the complete journal. It keeps `reported` and `proposed` events out of installed state. Only `fitted` and `removed` change that state. Contradictory evidence on the latest date yields a conflict. The local importer is for a trusted operator. There is no public owner import route or automatic migration of live Garage data.

## Stage evidence for private review

Use a private working directory outside source control. Each manifest names one published profile and local files relative to the manifest. Use only material cleared for private review. The PDF reader needs Python 3 with pypdf. Optional OCR uses local pdftoppm and Tesseract with English data on pages without usable text. No hosted extraction service is called.

```json
{
  "configuration": "hdj81-jp-199201-vx-at",
  "sources": [
    { "kind": "manual", "edition": "RM172E", "file": "engine.pdf", "permission": "private-review", "ocr": true },
    { "kind": "catalog", "edition": "example", "file": "review.cruiser-atlas.json", "permission": "private-review" },
    { "kind": "photos", "edition": "example", "file": "atlas.json", "permission": "private-review" }
  ]
}
```

Each source may include a lowercase `sha256` digest. Manuals and catalogs can run independently. A photo index needs its matching catalog in the same batch. Catalogs use the existing v1 atlas export. The importer reads drawing coordinates, callouts and candidate order rows. The photo adapter reads the v1 index and its existing targets. It does no image recognition. Equipment conflicts, ambiguous targets, OCR text and printed page mismatches stay separate from linkable records.

```sh
npm run catalog:ingest -- /private/batch.json
npm run --silent catalog:queue -- "$JOB_ID"
npm run catalog:review -- /private/decision.json
```

Use a job ID returned by ingest. Inspect the private original at each locator. The queue omits the source payload. A decision file contains `{"job":"<job ID>","locator":"page/12","reviewer":"operator","verdict":"link"}` or uses `reject`. Only a single, eligible reference match accepts a link. A decision removes the item from the queue and stays attached to that exact extraction. A changed edition, source digest, parser, configuration or release gets a separate job. Identical reruns leave the existing job and reviews intact.

The [review schema](../packages/database/catalog/002_intake.sql) is local. A reviewed link does not publish a specification, order number, geometry or fitment claim. Promote independently verified changes through the authoring data, normal code review and the checks below. Never commit the manifest, scans, working database or private outputs.

## Reuse a configuration and motion template

The manual HDJ80 example specifies the 1HD-T, the HDJ80 chassis option and the manual transmission only. Unspecified equipment stays open. This is a comparison case, without a claim about an individual truck. Test it at `/?configuration=hdj80-1hdt-manual`. The existing HDJ81 automatic reference and saved Garage records remain separate.

- `GET /api/catalog/v1/registry` lists public display fields. A viewer with the same graph, option dictionary and delivery recipe can load another compatible profile directly from the API. This only requires a reviewed backend data change.
- `GET /api/catalog/v1/configurations/hdj80-1hdt-manual` returns equipment coverage and unresolved targets.
- `GET /api/catalog/v1/templates/rotary-delivery.v1` describes each displayed position, pipe, injector and phase. The renderer uses the checked export for local playback. Port topology, timing and station counts must agree before export. All coordinates are illustrative model units.
- `/?assembly=pump&component=delivery&cylinder=2` opens one position. Omit the cylinder for the original grouped view.

## Verify a change

Run `npm test`, `npm run typecheck`, `npm run lint`, `npm run evaluate` and `npm run build`. The catalog suite also imports 100 synthetic profiles twice, exercises rollback, verifies aliases, and compares the published data against the original graphs. This exercises variation within one model family.

To compare a paired frontend checkout, run `node --import tsx src/scripts/export-explorer.ts <empty-directory>` and compare all 15 files (four JSON references and eleven shared TypeScript modules including `variantComparison.ts`) in the output with their counterparts under the frontend's `src/components/explorer`. Run the frontend model, flow, records and browser checks before updating either application. The private January replay separately needs the owner's matching source files.

## Compare two released references

Run this from the backend to review the manual and automatic examples locally.
The two arguments are public profile IDs, in column order.

```sh
npm run --silent catalog:compare -- hdj80-1hdt-manual hdj81-jp-199201-vx-at > /tmp/cruiser-drawings.json
```

The command opens a fresh, in-memory catalog. It checks the viewer's result
against the SQL projection for every drawing before emitting JSON. It accepts
no fleet file, writes no vehicle history and does not publish a configuration.
Inspect the release and options at the top of the report. Each alias carries
its assembly, the applicable rules and both drawing states. The totals count
assembly and component drawings once each, independent of cylinder count.

* Different means a reference on one side and a known exclusion on the other.
* Shared means both permit the drawing. Verify part numbers and fitment separately.
* Unresolved means at least one side needs another selection. A conflicting
  gate still excludes that side even if another selection is missing.
* Excluded means neither permits the drawing.

For the initial pair, check the flywheel versus drive plate, starting circuit,
gearbox and automatic cooler. The manual profile lacks market and production
month. Neither profile proves a gearbox code, transfer case or installed parts.
Check the actual transmission and axle plate, gearbox identifiers and equipment
against the applicable manual before adding more specific options. Use the
existing intake review and release process for new evidence.

## Review missing equipment in a comparison

The same `catalog:compare` command includes `equipmentChecks` for the two
published references. Each entry gives a feature key, the number of distinct
drawings affected, counts for sides `a` and `b`, and the available choices on
the left and right. A known exclusion on one side suppresses questions on
that side. Parent requirements apply to child drawings. A missing selection
for two rules on the same feature counts once per drawing.

The HDJ80 manual and January HDJ81 automatic comparison has 376 unresolved
drawings across 45 equipment checks. Rear brake type affects 65 drawings and
rear axle design affects 52. Nineteen need both checks, so adding the group
counts would double-count them.

The shared `reviewEquipment` helper evaluates temporary choices against the
original comparison and both corresponding profiles. It rejects changes to
specified equipment, unknown keys, invalid choice indices and mismatched
chassis. The returned rows cover the original unresolved set. Totals include
the unchanged drawings too. Only the public option dictionary is used.
No changes are made to the published registry, fleet, evidence or parts.
Run `npm test -- src/lib/catalog/catalog.test.ts` for the independent SQL
comparison, exclusion precedence and overlap cases.

## P4 · Inspection priorities

The public comparison also returns `inspection.left` and `inspection.right`.
Each counts unknown drawings on that reference alone. The combined unresolved
count is their union. A drawing can need several checks, so do not add check
counts. The existing equipment question list keeps its original order.

For each remaining question, run every permitted answer through the same
parent and part rules with the current trial answers held fixed. An outcome
counts newly shown, excluded and still pending drawings within that question.
Rank by the minimum number decided across possible answers, then affected
count, then equipment key. An unavailable option list cannot earn any credit.
The ranking measures drawing coverage only. It conveys no service priority.

For the January HDJ81, steering assist settles 48 drawings. Rear service brake
affects 65, but service drums leave 19 waiting on axle design. After that
choice, rear axle design settles 52. The other profile remains untouched.
These are temporary comparisons. Inspection records and factory profiles
remain independent, and no combination verifies physical fitment.

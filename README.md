# Cruiser Copilot — backend

Express + TypeScript API for Cruiser Copilot, the evidence-driven diagnostic assistant for Toyota Land Cruiser 70/80 Series 1HZ / 1HD-T diesel engines.

This service owns everything that decides what the frontend shows: applicability, source authority, conflict detection, hypothesis scoring, next-best-test selection, safety gates, and the guarded AI explanation layer. The frontend (`cruiser-copilot-frontend`, a separate repository) never makes any of these decisions itself — it only renders what this API returns.

## Non-negotiables

1. **No fabricated Toyota data.** Every seed source in `src/lib/retrieval/seed-sources.ts` is `isPlaceholder: true`. No torque figure, tolerance, tool number or procedure is invented.
2. **Applicability before specification.** A value is only ever selected once series, model code, production year, market, engine and pump/ACSD configuration are known and consistent with it.
3. **OEM and community content are never blended**, and community content may never override an applicable factory specification.
4. **Media is described, never diagnosed**, and never moves a hypothesis ranking.
5. **`confirmed` is never emitted** by this MVP.

See [docs/SOURCE_POLICY.md](docs/SOURCE_POLICY.md), [docs/DIAGNOSTIC_RULES.md](docs/DIAGNOSTIC_RULES.md), [docs/DATA_MODEL.md](docs/DATA_MODEL.md), [docs/FORUM_INGESTION_AND_RAG.md](docs/FORUM_INGESTION_AND_RAG.md), [docs/FORUM_SOURCE_REGISTER.md](docs/FORUM_SOURCE_REGISTER.md) and [docs/MVP_ACCEPTANCE_TESTS.md](docs/MVP_ACCEPTANCE_TESTS.md).

## Quick start

```bash
npm ci
cp .env.example .env   # defaults to scripted mode, no credentials needed
npm run dev             # listens on http://localhost:4000
```

Pair it with `cruiser-copilot-frontend` running on `http://localhost:3000` (its default `NEXT_PUBLIC_API_BASE_URL`).

## Relational vehicle catalog

The [vehicle catalog guide](docs/VEHICLE_CATALOG.md) covers model definitions, factory configurations, individual trucks, and compatibility with the existing explorer. Run locally with embedded PostgreSQL. No cloud project or credentials are required.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run catalog:check` | Reconstruct and verify the public catalog in a temporary PostgreSQL database |
| `npm run catalog:local` | Initialize or reopen the local working catalog |
| `npm run build` | Compile the checked public catalog and bundle the API |
| `npm run dev` | Runs the API with `tsx watch` |
| `npm start` | Runs the API with `tsx` (no separate build step) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (flat config) |
| `npm test` | Vitest — retrieval, diagnostic policy and AI guard suites |

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/catalog/v1` | Public catalog release, equipment profiles and relationship types |
| GET | `/api/catalog/v1/components/:alias` | Positions, links, applicability, motion and service references |
| POST | `/api/sessions` | Create a session |
| GET | `/api/sessions/:id` | Fetch a session + the current deterministic update |
| DELETE | `/api/sessions/:id` | Delete a session |
| PATCH | `/api/sessions/:id/vehicle` | Update vehicle identification fields |
| POST | `/api/sessions/:id/answers` | Record an interview answer |
| POST | `/api/sessions/:id/evidence` | Record evidence (media or a measurement) |
| GET | `/api/sessions/:id/knowledge` | [Reviewed workshop topics](docs/WORKSHOP_ONTOLOGY.md) for this case |
| POST | `/api/sessions/:id/analyze` | Re-evaluate and attach a plain-language explanation |
| POST | `/api/sessions/:id/steps` | Toggle a repair-procedure step |
| POST | `/api/sessions/:id/outcome` | Record the outcome |
| GET | `/api/procedures/:id` | Fetch a guided procedure, optionally scoped to a session |
| GET | `/api/ingestion/forum/sources` | Inspect the inactive source allow-list and policy state |
| GET | `/api/ingestion/forum/schema` | Inspect the extraction/assessment contract |
| POST | `/api/ingestion/forum/crawl` | Admin-only crawl of an approved registry source |
| POST | `/api/ingestion/extractions` | Admin-only validation and storage of an extraction |
| POST | `/api/ingestion/documents/:id/approve` | Admin-only human-review approval |
| GET | `/api/ingestion/documents/:id` | Admin-only claims, passages, applicability and decision history |
| POST | `/api/ingestion/documents/:id/review` | Revision-checked approval, rejection or withdrawal |
| DELETE | `/api/ingestion/documents/:id` | Revision-checked source deletion |
| GET | `/api/ingestion/evaluation` | Admin-only synthetic diagnostic baseline |
| GET | `/api/ingestion/status` | Admin-only evidence and review-queue status |

`POST /api/sessions` returns a random `sessionAccessToken` exactly once. Every
session-scoped route requires it as `Authorization: Bearer …`; the token is not
accepted in a URL. Ingestion mutations require the separate
`INGESTION_ADMIN_TOKEN`. All diagnostic state is server-derived — the client
never sets `stage`, hypothesis scores, or which specification applies.

## Layout

```
src/
  lib/validation/     zod schemas — the single source of truth for shapes
  lib/retrieval/       applicability, authority ranking, conflict detection
  lib/evidence/         forum ingestion, extraction contract, evidence RAG
  lib/diagnostic-policy/  questions, scoring rules, test selection, engine
  lib/procedures/       guided repair procedures
  lib/ai/               model adapter, prompts, output guards
  lib/api/handlers.ts   framework-agnostic request/response helpers
  routes/                Express routers
  scripts/evidence-cli.ts  offline validate/parse CLI for ingested evidence
  server.ts              Express bootstrap
data/evaluation/         labelled fixtures used to regression-check the rules
packages/database/       optional Postgres + pgvector schema
services/ingestion/      CLI for importing sources you are licensed to use
docs/                    policy, data model, rules and acceptance tests
```

## Storage

`SESSION_STORE=file` is the single-process default outside tests. Choose `SESSION_STORE=memory` for disposable sessions.
`SESSION_STORE=file` atomically persists validated sessions and token hashes to
`SESSION_STORE_PATH` for a single server process. Set `EVIDENCE_STORE_PATH` to
persist validated extractions and human approvals. Neither file contains media
bytes, and both runtime paths are gitignored.

Use `packages/database/schema.sql` and
`packages/database/evidence-schema.sql` (Postgres + pgvector) before running
multiple API processes or indexing a large corpus. The JSON stores are not a
distributed database.

## Evidence review and pilot

Open `/review` in the frontend and enter the backend `INGESTION_ADMIN_TOKEN`.
All imports now start pending. Approval requires `revision`, `reviewer`, `note`,
`rights: { basis, reference }`, and all four `checks` (provenance, applicability,
quotations, flags) set to true. The `/review` endpoint also requires `decision`
(`approved`, `rejected`, or `withdrawn`); `/approve` fixes that field to approved.
Legacy reviewer-only approval requests no longer pass validation.

Set `EVIDENCE_STORE_PATH=data/runtime/evidence.json` for persistence. The v2 catalog
retains review history and exact revisions. Legacy approvals return to pending;
back up real stores before upgrading. Use one API process per file.

`npm run evidence -- import <extraction.json>` imports a validated local extraction
into a persistent catalog. Stop the API before running this CLI against its file;
the web import is the supported path while the server runs.

`npm run evaluate` executes all six synthetic diagnostic cases; these are software
regressions, not real-world diagnostic accuracy evidence. See
[the pilot plan](docs/PILOT_PLAN.md) and [ADR-003](docs/ADR-003-REVIEWED-EVIDENCE.md).

## Workshop history

Use POST /api/sessions/:id/actions with the session bearer token, a stable UUID
id, kind (Inspection, Test, Repair, Skipped, Follow-up or Note), note, occurredAt
(UTC ISO timestamp), and optional integer odometerKm. The server assigns
recordedAt. Retrying the same event preserves a single entry. A changed payload
with the same ID returns 409. Checklist transitions append step entries. Saving
an outcome moves the preceding result into previousOutcomes.

POST /api/sessions/:id/cases accepts a complaint and the original case token.
It copies the vehicle snapshot including its stable ID and issues an independent
case token. It never copies evidence or grants access to sibling cases. Deleting
a case removes its own history. Older cases have no invented event history.

Local session files contain private workshop notes in plain text. Limit filesystem
access and use persistent storage for real data. Keep a single API process.

### Vercel API

The Vercel function uses the same Express application as the local server.
The build resolves the TypeScript imports into `dist/server.mjs`. Deploy
from Git with the included `vercel.json` and use a private Vercel Blob store
in the API project. Keep its credentials server-side, scoped to production.
The frontend has no storage credentials. Use a separate store for previews.

On Vercel the default session store is `blob`. Local development still uses
a file. The cloud store uses one private object per case, an independent
access token per case, an uncached read for each lookup and conditional
writes. A storage outage fails the request. Do not set a fallback to
memory or a temporary file. Keep the optional admin and ingestion features
off unless separately configured. Do not deploy source manuals, photographs,
case exports, workshop records, or the private catalogue.

Test the production host using a synthetic complaint. Check that opening
a case without its bearer returns 404 and a valid bearer can read, update
and delete the case. The health route alone checks only the process.

### Visual starting checks

For the 80 Series 1HD-T, an answer of hard starting or no start can return an optional `update.guide`. The first question separates cranking speed from firing. Slow, absent and uncertain cranking suspend combustion hypotheses. An explicit recheck can establish previously unknown speed or restore normal cranking. The earlier observation stays in the log.

To add a supported vehicle, extend the vehicle schema and identification rules, supply its component graph and cited checks, and register an applicability predicate and branch builder in `src/lib/diagnostic-policy/guides.ts`. Each step references a target ID and a check ID. Add a negative applicability test as well as coverage for each reachable branch. Inspection marks are append-only workshop actions. They do not participate in scoring, clear safety gates or change vehicle fitment.

#### Normal cranking, no start

The 1HD-T guide in `src/lib/diagnostic-policy/no-start.ts` requires confirmed normal cranking and no eventual start. The optional `guide.visual` links check IDs to ontology topics and RM172E EM-6/7 item and page locators. The model context in `related` can include upstream parts. Only the primary target accepts the check result.

Item 1 records a workshop delivery report. Fuel present selects items 4–9. No delivery selects items 2–3 and a return to item 1. Unknown results pause the route. Item 8 requires an explicitly fitted ACSD. The server rejects future and bypassed check results. Changing the delivery report starts a fresh branch while preserving the action log. A visual condition mark is independent of this workflow. Manual contents and service limits stay outside the guide.

Run `npm test` and use `node_modules/.bin/tsx src/scripts/export-explorer.ts ../cruiser-copilot-frontend/src/components/explorer` to refresh the public graph snapshots after a reviewed ontology change.

### Functional paths in the 3D explorer

`GET /api/assemblies/1hd-t` includes `motion`. Its fuel branch records use physical cylinder numbers counted from the front. `motion.fuel.order` defines the repeating injection sequence from RM172E EM-3, A-3 and A-11. Pump outlet letters are a different coordinate system. Each branch links an individual delivery pipe to the corresponding piston, valves and glow plug. All six branches reference a shared injector drawing.

`motion.routes` contains ordered paths through the existing component IDs. Multiple lanes can share a prefix and reach separate outputs. Each route supplies reference pages and equipment conditions. A route describes a function at one operating state. It cannot establish installed hardware, confirm a diagnostic result or authorize a test. No private file, case or vehicle identifier belongs in this graph.

`motion.running` links the 720° four-stroke cycle to the timing gears, overhead cam, distributor and each cylinder’s gas exchange and injection paths. Its modes refer to existing entries in `motion.routes`. Use `motion.fuel.order` for event order and the branch cylinder number for physical placement. The turbo has no fixed crank ratio. The viewer supplies illustrative lift curves and load variation independently of diagnostic evidence and service specifications.

For a new route, link the physical parts, define paths in `src/lib/knowledge/motion.ts`, exercise applicable and conflicting equipment in the tests, and export the graph. Graph construction checks each transition in both directions. Run the frontend's `npm run check:flow` to confirm every stage resolves to a selectable mesh.

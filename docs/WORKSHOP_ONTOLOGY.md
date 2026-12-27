# Workshop ontology pilot

The ontology connects a reported symptom to a source topic, component, system,
and optional local hypothesis. A local hypothesis links to the existing test
catalogue through targetsHypothesisIds. This last link indicates software
coverage. It does not mean the manual recommends that test or that a specific
component is defective. An unmapped topic remains visible for review.

## Building a private topic packet

Keep source files and generated output in the ignored data/manuals directory.
Use services/ingestion/ingest.py evidence-plan for the complete page inventory.
Check cover, edition and model identifiers visually. Text extraction can omit the
cover, merge table columns or scramble flowchart branches. Never import the
whole inventory as approved evidence.

Create a separate evidence-extraction.v2 packet using extractor_version
workshop-topics.1. Include only visually checked blocks. Retain the original
file hash, canonical source, page sequence_number (PDF index starting at one),
external_id (printed page), and block raw_locator. Include vehicle scope and
mark completeness partial until reviewed. Use a diagnostic_hypothesis claim
with oem_published basis, a subject from the branch vocabulary, predicate
lists_candidate or covers_check, object_text from the topic vocabulary in
src/lib/knowledge/ontology.ts, exact source quote, block IDs and applicability.
This format has no provision for numeric limits or instructions. Each claim
must point to a single page. The CLI fails on unmapped claims.

With the API stopped or a separate offline catalog, run

```sh
export EVIDENCE_STORE_PATH=data/manuals/catalog.json
npm run evidence -- validate data/manuals/topics.json
npm run evidence -- import data/manuals/topics.json
npm run -s evidence -- topics DOCUMENT_ID > data/manuals/graph.json
```

The offline command includes pending topics for review. Preserve the review
state and revision with any exported graph. Exports are snapshots and must be
regenerated after changes. Topic packets intentionally generate zero general
retrieval chunks, so a library match can never release a specification lock.

## Session use

GET /api/sessions/:id/knowledge uses the existing session bearer token. It
returns context-only edges for approved, applicable, current revisions in the
configured catalog. No raw manual text or private file URL is returned.
Missing identity, incompatible equipment, unhandled applicability restrictions
and incomplete document coverage are reasons to abstain. The pilot supports
no cranking, slow cranking with no start, and normal cranking with no start.
Cold no-start and excessive smoke stay offline until the interview explicitly
captures the necessary conditions. Delayed starting is a separate complaint.

The endpoint runs independently of scoring and explanation. No source data
is sent to a model. For a future hybrid evaluation, replay cases at each
checkpoint, compare retrieved topics with interview leads and specialist
labels, and log omissions and disagreements before allowing a model to propose
additional checks. Keep applicable specifications and safety decisions separate.

## 1HD-T injection pump reference

`GET /api/assemblies/1hd-t/injection-pump` returns the reference-only graph.
Containment in the assembly groups the twelve selectable nodes. Directional
links connect related mechanisms. Each node has an original functional summary,
manual locators, local topic IDs and the same hypothesis and test mapping used
by the workshop ontology. For example, the timer moves the roller ring. Both
link to the timing topic. Selecting either component makes no diagnosis.
An applicable, approved 1HD-T session edge can return `pumpComponentIds` after
the usual identity, scope, branch and review checks. The graph provides no
retrieval chunks, procedures, measurements or specification authority.

### Source checks

Toyota RM172E, February 1990, covers several engines. Use the 1HD-T panels.
PDF numbers below are one-based for the indexed copy. In this section the
PDF page equals the printed FU number plus 139.

| Printed | PDF | What to verify |
| --- | --- | --- |
| FU-3 | 142 | VE operation, flow, governor, timer and boost signal |
| FU-30–32 | 169–171 | Turbo cover, body and rotating assembly |
| FU-38 | 177 | Boost compensator on the 1HD-T |
| FU-41 | 180 | A–F around the central plug, viewed from the outlet end |
| FU-49–51 | 188–190 | Four feed blades, drive gear, four rollers and timer pin |
| FU-56–58 | 195–197 | Cam drive, spill ring linkage, two plunger springs, delivery valves and four flyweights |
| FU-64–67 | 203–206 | Central plug, diaphragm and shutoff valve |
| FU-70–72 | 209–211 | Bench equipment and voltage variants |

This is a functional sketch. The clearances, fastener sizes, cam profile,
angular indexing and travel are illustrative. The display omits optional
hardware such as cold-start and idle-up devices, lines and many small parts.
Never infer firing order from A–F. Do not infer fitment or a calibration value
from a diagram.

### HDJ81V applicability

The January 1990 Toyota RM184E chassis and body manual provides frame
measurement conventions on BO-99 and frame datums on BO-100 and BO-101
(PDF 814–816). Its stated scope includes HDJ80. Neither its foreword nor
the RM172E foreword establishes HDJ81V coverage. Frame control points are
insufficient to reconstruct the surfaces and tolerances of an entire truck.

The [Japanese model index](https://www.toyodiy.com/parts/q_J_1992_TOYOTA_LAND%20CRUISER_HDJ81.html)
and [later variants](https://www.toyodiy.com/parts/q_J_1995_TOYOTA_LAND%20CRUISER_HDJ81.html)
distinguish the 1HD-T from the 1HD-FT. ToyoDIY is a third-party catalogue.
Use [22-02](https://www.toyodiy.com/parts/p_J_1992_TOYOTA_LAND%20CRUISER_HDJ81V-RNPEX_2202.html)
for the complete assembly and
[22-03](https://www.toyodiy.com/parts/p_J_1992_TOYOTA_LAND%20CRUISER_HDJ81V-RNPEX_2203.html)
for the pump body and internal parts. These links are RNPEX examples.
Match the complete code, production month, market, transmission, actual
pump tag and fitted options before requesting a frame-specific Toyota EPC
record and the corresponding pump maker's drawing or test plan. A replacement
pump can differ from the vehicle's original listing.

`GET /api/assemblies/1hd-t/injection-pump/catalogue?model=HDJ81V-RNPEX&month=1992-08`
returns one inclusive production interval and a catalogue link, or a null
candidate for unsupported inputs. No frame serial is needed. No outside
request is made by the API. The catalogue does not patch vehicle identity.

Numbers are optional and excluded from Git. For a private installation,
set `PUMP_CATALOGUE_PATH=data/sources/hdj81v-pump.json` and restart the API.
Use a flat JSON object keyed by full code, slash, and first production
month of the interval. Each value is a string of five digits, a hyphen and
five digits. Only use an authorised file suitable for release to every
caller of this API. A missing or malformed file falls back to links alone.

### RM172E diagnostic graph

The assembly response includes `diagnostics.version = rm172e.pump.1`.
Each component lists its own `failureModeIds`. Each mode has a physical
group, part description, observation IDs, topic, optional equipment, local
interpretation, alternative explanations and check IDs. Delivery positions
A through F remain distinct locations with their own identifiers. The
manual branch locators are separate from our proposed failure mechanisms.
An empty branch list means there is no direct troubleshooting branch
claimed for the mode.

| Edge | Meaning |
| --- | --- |
| `observations` | Symptom that makes this mode relevant for inspection |
| `direct` | The check addresses the proposed fault |
| `effect` | The check measures a possible downstream consequence |
| `alternative` | The check explores a competing explanation |
| `context` | Related measurement or service reference |
| `prerequisites` | Required test setup, including the stand baseline |
| `relatedTests` | Existing application tests that cover related observations |

Read `mode.checkRoles[checkId]` to obtain the role. The order of checks
is for navigation. No score or prescribed teardown sequence is implied.
The same measurement can play different roles. Housing pressure directly
tests the regulator circuit and helps exclude a hydraulic supply issue when
investigating timer drag. Installed lift, internal pre-stroke, static preset
and running timer travel have separate IDs and datums. Use printed locators
with the specific PDF edition before translating them to page numbers.

Approved, applicable candidate edges in the normal-crank no-start branch
can return `relatedPumpModeIds` for the 1HD-T. These are filtered by topic,
the relevant EM branch, symptom, component and option. The identifiers lead
back to the assembly reference. They do not promote any source, satisfy
a test, select a limit or affect the case ranking. Other symptom links
remain available in the explorer independently of interview coverage.

### Private reference format

The standalone owner export is a separate, unapproved reference. It uses
the graph version, `status = reference-only`, `vehicleMatched = false`,
a `source` with edition, engine, publication and file digest, an `assembly`
snapshot and `facts`. Each fact has a unique ID, check ID, quantity, unit,
kind, recorded values, scope, applicability metadata, conditions and printed
sources resolved against the check. Pump speed, boost, fuel temperature,
stroke count and delivery variation limits stay attached to the row where
applicable. A missing variant constraint supplies no evidence of fitment.
Options are discrete choices. Relative delivery checks use the local measured
baseline from that test. Keep different lever positions and test stages
separate even if reported volumes coincide.

The graph flags inconsistent rows for automatic advance, pre-stroke fixture
pressure, pipe joints, outlet delivery and boost sweep conditions. Resolve
them against a corrected source and matched test sheet before release.
The API never reads the private export. Only the owner's browser displays
it. The reference cannot unlock the production specification gate. Never
commit either private export or generated HTML.

## Truck assembly graph

`GET /api/assemblies/1hd-t` returns the reference graph for the 80 Series
explorer. The stable component address is the assembly ID, a dot and the
component ID. A link from `pump.delivery` to `injectors.holder` expresses
fuel delivery. The return link identifies the upstream assembly. Group-level
edges provide a shorter route across systems. Traversing a link records no
observation and never changes the diagnostic score.

The current revision covers 76 illustrative assemblies. Scope and printed
and PDF locators belong to the assembly. A citation locates information
about that mechanism, not a drawing of the rendered mesh. Styling references
may have no manual locator. The front brake, wheel and nozzle views enlarge
one representative unit. The gearbox overview links to separate transmission and transfer layouts. The engine and chassis manuals support different
models. No HDJ81V fitment decision follows from membership in this graph.

The pump-specific endpoint retains its failure modes and check catalogue.
Its internal IDs also address the pump nodes here. Other groups have roles,
physical relationships and scope but do not inherit the pump's specifications.
After changing the graph, run backend tests, regenerate the frontend snapshot
as described in the frontend README and run `npm run check:model`.

## Fuel paths, variants and test evidence

`GET /api/assemblies/1hd-t/fuel` returns the reference graph in
`src/lib/knowledge/fuel.ts`. Join `parts` and route steps to the vehicle
graph by exact component address. Join `pumpModes` by ID to the pump
diagnostics of the specified version. A route is a functional trace.
The pipe groups identify the receiving cylinder. Pump outlet sites use
the manual's separate letter convention. Verify each tube on the vehicle.

Each diagnostic path lists observations, direct and alternative checks,
what would support the hypothesis and what else to consider. The objects
are authored interpretations. Check references point to printed and PDF
pages in the owner's editions of RM172E and RM184E. In particular:

- FU-16 through FU-26 cover 1HD-T injectors. FU-17 measures leakage relative
  to first opening. FU-22–23 test the capsule in a special fixture state.
  FU-24–25 restore the full assembly for first opening. Keep these separate.
- FU-6–8 separate the optional heater, vacuum switch and HDJ80 relay.
  The alternate chassis circuit and the HDB30 control system do not
  establish HDJ81V equipment. Verify wiring and installed voltage.
- BO-96–98 and BE-57–60 supplement the engine manual for the tank layout,
  connections, senders and warning circuits. No electric pump, tank capacity
  or sub-tank transfer strategy is inferred from these shared drawings.
- EM-6–13 support differential checks. EM-23–31 distinguish installed timing,
  transmission-specific warm idle and the compression alternative.

For comparison only, `requires` entries address a field and the zero-based
option index separated by a colon. Unset choices retain conditional references.
An explicit conflict suppresses the branch. Preserve option ordering when
refreshing the private library. Neither a comparison nor a reference click
selects a scored observation, modifies a session or unlocks calibration.

The Japanese catalogue dates refer to the complete holder and nozzle set
in [group 22-01](https://www.toyodiy.com/parts/p_J_1992_TOYOTA_LAND+CRUISER_HDJ81V-RNPEX_2201.html).
RNMEX and RNPEX have entries through July 1992, August–September 1992 and
October 1992–June 1993. RNPGX starts in August 1992. The remaining dates
are unresolved here. The filter support, drain seal and suction strainer are
catalogue leads from [23-02](https://www.toyodiy.com/parts/p_J_1992_TOYOTA_LAND+CRUISER_HDJ81V-RNPEX_2302.html)
and [77-51](https://www.toyodiy.com/parts/p_J_1992_TOYOTA_LAND+CRUISER_HDJ81V-RNPEX_7751.html).
Their installed versions still require inspection. Never transfer a holder
production interval to an individual seat, pump, filter head or service value.

Run `npx tsx src/scripts/export-explorer.ts ../cruiser-copilot-frontend/src/components/explorer`
after graph changes. Only the two public reference snapshots are written.
Keep the owner's combined book, PDFs, serial numbers, correspondence and
exported HTML outside Git. Forum admission remains a separate review.

## Vehicle history links

The component graph exports a versioned `recordModel` with the supported frame
families, reference manuals and relation labels. A vehicle instance and the
parts it carries belong to a private profile in the client. The public graph
contains no owner, vehicle instance, receipt or source link from that profile.

The session API supports two optional fields.

- `PATCH /api/sessions/:id/vehicle` accepts `frameFamily` for HDJ80 or HDJ81.
  This annotates the session. It cannot fill in `modelCode`, `chassisCode`,
  engine, production date or any other missing applicability field.
- `POST /api/sessions/:id/actions` accepts one `target` from the component
  graph, such as `pump` or `filter.can`. The action stays in the authenticated
  case. Replaying the same action ID with a changed part returns 409.
  Unsupported targets return 422. Older actions can omit the part link.

A part link allows navigation in either direction. It adds no evidence to
diagnostic scoring, approves no source and grants no authority for a repair.
To add a family, update the graph vocabulary, regenerate the explorer snapshot,
extend the client contract and test model coverage, including incompatible
engines. Each new manual and market still needs an independent scope review.

## 1HD-T mechanical references

The explorer snapshot includes the head and valvetrain, turbocharger and
cooling circuit. A same-cylinder link joins each of twelve individual valves
to the appropriate injection pipe. It gives a way to compare mechanical and
fuel causes. The failure modes and checks leave diagnostic ranking unchanged.

Only an authenticated garage session can request
`GET /api/garage/reference/:check`. The caller chooses a known check ID.
The backend selects byte ranges of the matching private PDF, validates
the returned range and compressed stream digest, and reads numeric tokens
from the matched stream. Responses are private and uncached. The public
graph carries page references and check IDs. Numeric results stay outside
the exported snapshot. An unrecognized ID returns 404. A missing or different
scan returns 422. Reading the PDF through the owner-only file route remains
available for manual review.

The indices in `src/lib/knowledge/rm172-locations.json` and
`rm184-locations.json` apply to the reviewed engine and chassis editions. To support a different scan, review the printed page,
PDF page, correct engine column, units and test conditions visually before
indexing each compressed stream. Verify token positions in `workshop.ts`
against those pages. Never substitute another column or auto-match a similar
page number. Keep the PDF and extracted rows out of source control.
With matching copies at ignored paths `data/manuals/engine.pdf` and
`data/manuals/chassis.pdf`, `npm test` also checks all 169 rows and exercises
signed-in range reads across both manuals.
The client restricts display by configuration, including the manual gearbox
condition for the TC-8 boost test. Treat results as reference data until
the equipment and relevant supplement are confirmed.

## Lower engine and solid front axle

The six new assemblies are `bottom`, `timing`, `oil`, `frontAxle`, `knuckle`
and `hub`. Follow a piston number to both valves and the pressure pipe.
For a front-end leak compare the inner shaft oil seals, the knuckle wipers,
and the hub grease seal. The housing, shaft, pivot and wheel rotate about
different axes. Steering starting force is an independent test. Wheel bearing
starting force uses a measured friction baseline. The differential starting
torque check has a separate pinion baseline.

The historical fuel graph endpoint retains its URL for compatibility. Its
modes now also cover running gear. The comparison dimensions `carrier`
and `coupling` are independent of each other and of the engine. The open
two-pinion and locking four-pinion references follow SA-41. Other assemblies
need separate evidence. Drive coupling choice changes the wheel-end model
and available checks. Vehicle configuration and case evidence remain unchanged.


## Transmission, transfer and differential controls

`driveline.ts` adds 144 component groups to the existing vehicle graph.
RM184E MT-3 and AT-3 identify the H151F and early A442F engine pairings.
TF-2, TF-4 and TF-49 distinguish HF2A full-time from HF1A part-time.
The transmission code alone cannot select a transfer or a carrier.
The axle control prerequisites in SA-135 and SA-136 depend on that choice.

A comma inside a requirement value means any listed choice is allowed.
For example, `rearcarrier:0,1` shows threaded adjusters on open and LSD
references. The four-pinion locking carrier uses plate washers instead.
Separate requirements on a check must all hold. Unsupported configurations
require a matching supplement. No choice in this viewer adds fitted equipment
to a vehicle record or changes the diagnostic score.

The additional 11 private checks use 25 rows from the chassis edition.
AT-15 uses a strict upper limit (`below`). The side bearing readings on
SA-103 are additions to the measured pinion baseline. Reading an individual
check requires the authenticated garage route. The public graph carries
page references, observations, alternative explanations and equipment rules.

## Suspension, steering assist and braking

The early RM184E reference adds 194 groups, 34 hypotheses, 38 checks and
16 paths. Use the links across assemblies to trace the brake load spring
from the rear axle, or loss of vacuum from pump to booster. Keep
the mechanical parking drum in the rear disc separate from the hydraulic
service drum. The diesel vacuum pump and hydraulic steering pump have
different drives, valves and fluid paths.

The 19 additional private checks have 32 measurements. Caster depends on
suspension geometry and tyre group. Steering effort depends on assist type.
Brake comparisons require the early layout and, where applicable, the pad
market and rear hardware. Later ABS, revised, lifted and converted equipment
need separate evidence. A graph link alone cannot establish applicability.
The vehicle record, public examples and comparison switches remain separate.

## Starting, charging, preheat and distribution

The electrical graph covers the battery, starter, start controls,
changeover, alternator, glow plugs, preheat controls, distribution and
engine harness. It preserves the original battery, starter, alternator
and glow component addresses. The original 20 paths describe functional sequences
through the same edges exposed by the explorer. Some steps transmit
motion or heat. They cannot establish electrical continuity, harness
routing, connector pin numbers or circuit polarity.

Cranking voltage, alternator voltage and output class, brush holder,
battery construction and preheat strategy are independent comparisons.
Transmission selection also filters starter permission. A switched 24 V
starter may coexist with 12 V charging. A second battery alone confirms
neither. The six plug positions link to the corresponding injection pipes
and piston positions.

RM172E ST and CH supply the engine references. RM184E BE supplies early
body electrical and connector references. A matching electrical wiring
diagram, build information and observed hardware are still needed for
a vehicle-specific circuit. Numeric workshop rows are resolved from the
owner's private files. The public graph has test descriptions and page
locators. A comparison selection records no observation or fitment.

## Body electrical, climate and return paths

The 13 body assemblies add 181 component groups, 46 fault hypotheses,
47 checks and 42 functional paths. All 62 electrical and climate paths
use reciprocal component links. The graph includes control, mechanical,
air, refrigerant, coolant and electrical relationships. For example the
tachometer path starts at the pickup mounting on the injection pump and
the oil gauge path is independent of the engine oil pressure measurement.

RM184E BE and AC use printed page offsets of 553 and 871 in the indexed
edition. Seven additional numeric comparisons require the private chassis
file and matching equipment choices. Body references are early 80 Series
comparisons. Check steering side, actual circuit diagram, market, labels
and modifications before drawing conclusions about a specific vehicle.

A shared node means that two reference paths include the same functional
component. It gives a place to inspect. It neither proves a common
physical terminal nor changes a diagnostic score. Body, frame, engine,
glass and dash return paths must be verified independently on the truck.
Never use illustrative colours, positions or names as probing instructions.

## Body structure, doors, glazing, interior and body mounts

13 assemblies cover 204 component groups, 44 failure modes with 44 checks,
and 47 paths. A path follows interfaces, motion, retention or water entry.
It is not a service sequence. The lower tailboard carries the upper latch
striker on the split gate. The swing doors use a separate centre latch and
remote upper and lower locks. The fixed pane in a rear passenger door has
its own division bar, independent of cargo quarter glazing.

RM184E BO describes the body features and inspection areas. Fault links
include derived diagnostic alternatives. Side moulding, screen and sliding
roof timing references are resolved only through the protected library.
The hardening reference must never be used as a safe drive-away time.
Restraint, locking, structural and heavy-panel concerns need professional
assessment before use.

[Japan group 52-51](https://www.toyodiy.com/parts/p_J_1992_TOYOTA_LAND+CRUISER_HDJ81V-RNPEX_5251.html)
provides candidate mount station names for one example. BO-99 and BO-100
cover frame measurement. Neither establishes an installed washer sequence,
clamping torque or body lift. Identify the frame, month, side, station and
actual support before assigning fitment.

## Position evidence and component reviews

The companion map keeps reviewed catalog choices separate from the owner fleet. A v2 truck adds an ordered position journal. A holder station, mount side or inspection prompt scopes evidence independently of a reusable graph definition. Old imports retain their v1 shape. Both versions share the event limit. An existing truck cannot silently lose, reorder or edit its saved journal on a fleet update. An observation can supersede earlier evidence at the same site and scope. Explicit removal of a vehicle is still a separate action.

Run the Garage route tests with the mocked private store to check authentication, conditional writes, stale revisions and legacy downgrade protection. Use the frontend January acceptance guide for offline catalog verification. Keep the private store and all credentials out of test fixtures.

The hydraulic control model separates the internal set, attachment, pickup, pan and drain interfaces. Hydraulic service history is a reason to inspect a joint. It provides no calibration or fitted-part evidence. Transfer reference links distinguish the part-time coupling from the full-time centre differential. A drawing of a locking control does not establish its presence. The combination meter and relay block are training layouts. Installed cavity assignments and ratings need the applicable electrical reference.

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

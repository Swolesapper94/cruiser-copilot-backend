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

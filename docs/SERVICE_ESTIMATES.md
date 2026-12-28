# Customer draft estimates

The read-only entry point is `estimateVisit(visit, asOf)` in `src/lib/knowledge/estimate.ts`. Both UI and tests consume the exported module. It returns the sourcing draft, labor graph, applicable book, labor calculation and private summary. The only printable type is `CustomerDraft`. No endpoint, vehicle field, customer record, tax provider or authorization transition is involved.

## Scope and provenance

Use the current ServiceInput, Context with vehicle and visit identity, existing Packet and Selection, LaborBook and a Pricing draft. The pricing day comes from Selection. The vehicle baseline is January 1992, HDJ81V-RNPEX, Toyota 791140, Japan, 1HD-T automatic. It identifies an application to review. An equipment mismatch blocks the result. Installation evidence, factory application and proposed changes stay separate.

1. planService resolves jobs and physical tasks. Each operation exposes its contributing jobs, component targets, configuration and slot IDs. The labor graph distinguishes inspection and replacement, position-specific jobs, dependencies and shared tasks. Browsing alone adds nothing.
2. sourceVisit applies the existing decision, site, application, directed substitution, kit, pack, availability and shipment rules. Unresolved decisions remain open. A known supplier subtotal is private. History and catalog candidates cannot create prices.
3. applicable restricts the labor book. estimateLabor uses the same pricing day. Charge combined labor exactly once. The engine retains integer technician minutes and its existing line rounding. Separate visits minus combined labor explains shared effort. A marginal labor comparison or savings figure never enters the bill a second time.
4. Each customer entry uses a key derived from this visit, manufacturer identity and revision, loose quantity, positions, equipment, decisions, applicable references, kit coverage and selected offer. Never log, print, persist or transmit a key. Re-enter evidence when the physical basis changes. Unrelated matching entries survive. Customer adjustments use a visit policy. Record the source, revision, reviewer, currency, effective day and expiry separately for the policy and each line. A review is an operator assertion, without automated validation of the underlying document.

## Quantity and price rules

- Count required physical positions before procurement. A kit consumes its allocated positions. Bill only kit units and uncovered loose quantities. Explain any change in commercial units using the purchased packs, contents and surplus in Parts. A holder at another cylinder is separate. The return joint is still shared.
- Select each or full pack. A sale needs a positive price. For inclusion or waiver, leave price blank and explain the reason. Document the disposition of any surplus. Charge supplied units only when explicitly requested. Pack sales with spare units require the full pack decision. Never charge internal kit contents a second time. The included element gasket stays included.
- A confirmed inspection-only pump job may have no parts only after a documented plug exclusion, all applicable labor inputs and the policy confirmation. Missing replacement demand on other jobs remains a hold. Unresolved radiator or proposed intercooler work cannot be priced by assigning inspection time.
- A policy must specify whether freight is passed through once per selected shipment or absorbed. State fee, discount and tax independently as specified amounts, including explicit zero, or exclude each with its value blank. Record the basis, including who bears freight and why that tax treatment applies. This calculator supports one documented net taxable base. Leave unsupported tax structures unresolved.
- Use a single supported currency and its exact minor-unit precision. No conversion or implicit markup. Supplier fees and tax stay on the shop side. Sum customer parts, combined labor, customer freight and fee, then subtract the fixed discount. Reject negative bases. Tax is a whole number of basis points from 0 to 10,000. Round once, half up, with integer arithmetic using floor((base × bps + 5000) / 10000). Add the rounded tax to the base. Unsafe quantities or totals cannot produce an estimate.
- Check validity on both the pricing date and current UTC issue date. The earliest included offer, rate, selling price or policy end date controls. The fictional exercise deliberately fixes both clocks to January 14, 2026. Availability, skills, equipment, safety and commercial completeness are independent. Keep serviceReady, calibrationReady and orderable false.

## Options and documents

pinVisit copies the active scope, applicable evidence, decisions, pricing and result and recursively freezes them. B remains the planner's live selection. compareVisit checks the same visit, common prices, rates, applicable revisions and dates. Pass the live Visit as the fourth argument to recheck the pinned scope even when a position has since disappeared from B. Preserve the original snapshot. A conflict or incomplete option suppresses the signed B minus A figures. Resolve a conflict or explicitly replace A with a new revision. restoreVisit checks the current sources before returning a copy. Clear plan discards both options.

Removing a job from B cannot undo a change to its selling evidence or selected offer. For example, pin both holders and the filter, revise the C5 holder price and remove C5. B retains its supported $246 in the fictional example. A remains historical and cannot be restored, printed or compared until its evidence matches again or the mechanic pins a new revision. A cached B must still match the live visit. Expiry is inclusive for each option independently. After expiry, affected supplier and labor amounts are held while supported technician minutes and unrelated subtotals remain available.

Only customerDraft projects the safe vehicle reference, service labels, work positions, quantities, prices, adjustments, dates, exclusions and generic checks. Its incomplete, stale or expired output carries no prices. The private screen can continue to show supported subtotals. A printed or saved copy is outside the session and cannot be recalled. Verify the stated validity when reviewing a saved draft.

## Verification

Run `npm test -- src/lib/knowledge/estimate.test.ts`, then the complete native suite. Export with `node_modules/.bin/tsx src/scripts/export-explorer.ts "$OUT"` into an empty temporary directory. Compare the existing JSON and service modules plus estimate.ts and estimateExample.ts with the paired explorer byte for byte. The synthetic fixture builds its own packet, decisions, pricing and labor book from the existing controlled examples. It accepts no owner evidence or shop defaults. See the paired frontend service review guide for the click path.

### Proposed intercooler comparison

The Work drawer calls previewUpgrade with the current visit and a scoped,
in-memory proposal. It reuses the charge-route task, service holds, estimateVisit
and a temporary compareVisit. A held kit has no installed price or supported
difference, even when the other jobs are fully priced. This comparison never
writes to the saved A or an installed equipment record.

compareBench accepts one pair of measurements for a specific configuration and
evidence type. Baseline has no kit. The candidate must match route and revision.
Require one dated test source, valid through review, matching method, conditions,
speed, load, point and units. A missing or incompatible channel yields Unknown.
No conversions, inferred gains or additive upgrade model. The only supplied
pair is fictional and lives in exampleBench, outside the visit and print data.
Real measurements, shop prices and kit documentation remain outstanding.

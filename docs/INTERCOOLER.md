# One proposed intercooler • Phase 4D

The baseline is Toyota 791140, January 1992 HDJ81V-RNPEX, Japanese 1HD-T automatic. No observed kit, installation procedure or shop price ships here. A proposal changes private visit scope only. The permissions for service, calibration and purchasing remain unchanged.

## Product evidence

Manufacturer listings rechecked 2026-12-28. Source mappings, units, revision and part groups are in [intercooler.ts](../src/lib/knowledge/intercooler.ts).

* [HPD IK-801HZ-T](https://hpdiesel.com.au/product/toyota-landcruiser-80-series-intercooler-1hz-1hd-t-top-mount/), 80 Series, 1HD-T variant. The listing supports the 280 × 300 × 76 mm bar-and-plate core, 450 × 470 × 60 mm scoop, nominal 9-inch fan, 51 mm hot-side pipe, integrated inlet adaptor, bracket, hoses and clamps. It does not establish the exact revision, tanks, total envelope, fan shroud, scoop opening or installed coordinates. The support joints and protected fan supply are unresolved requirements.
* [HPD IK-801HZ-S2F](https://hpdiesel.com.au/product/toyota-landcruiser-80-series-intercooler-1hz-1hd-t-series-2-front-mount/). Only its 450 × 300 × 76 mm core envelope is modeled. Check the automatic cooler option. Never copy the top kit, times, components or test results into this reference.

No dated shop offer, parts price, kit contents sheet, exact vehicle applicability, gain, installation instructions or fitment sign-off was established by these listings. Read all placements and fasteners as illustrative.

## Local evidence contract

Use the existing **Parts → Sourcing packet** file picker. Load a complete cruiser.sourcing.1 file in a private visit. A replacement packet replaces offer and kit selections. Keep private inputs local. Existing packets may omit chargeStudy. The strict, versioned optional chargeStudy object accepts the following keys. Review the data outside the app before import.

| Keys | Required value or source |
| --- | --- |
| version, sku, revision, route | cruiser.intercooler.1, IK-801HZ-T, documented revision, top |
| application, engine, configuration | HDJ81V-RNPEX, 1HD-T, exact reviewed configuration reference |
| reviewed, expires, reviewer, inspection | ISO calendar dates and responsible reviewer with an inspection reference |
| bundle, instructions | Kit product ID in packet.parts and exact instruction edition |
| routing, supports, hardware, signal, electrical | Five independent evidence references for the proposed installation |
| intake, cooling | retain/changed/unknown and independent/unknown. Only a reviewed retained original intake and independent cooling are costed. A radiator combination remains held. |
| items | Exactly one row per ID in the following table. Each row has id, distinct packet part ID in part, quantity (1–24) and boolean included. Declare extras explicitly. |

| id | Position stem |
| --- | --- |
| core | Above engine |
| tanks | Core sides |
| fan | Core face |
| pipe | Turbo outlet |
| adaptor | End tank |
| hoses | Pipe joints |
| clamps | Hose ends |
| bracket | Engine supports |
| scoop | Bonnet panel |
| hardware | Support joints |
| wiring | Electrical feed |

The manufacturer bundle has brand HPD or High Performance Diesel, number IK-801HZ-T and the reviewed revision. Require a single included core. Define a manufacturer kit in packet.kits with exactly the included part IDs and quantities. Each individual product requires a manufacturer application, inspection, matching market JP, catalog 791140, engine, automatic transmission, production window and model. Use target turbo.intake.IK-801HZ-T.[id], equipment “IK-801HZ-T · [revision]” and places “[stem] · 1” through “[stem] · [quantity]”. Replace bracketed fields. Use existing pack, stock, shipment and date rules for dated offers on the bundle and each uncovered item. Unsupported configurations remain held. No fictitious row should be used to fill a gap.

Choose the HPD option in Work, confirm the proposal in Scope and enter private evidence using the existing controls. Allocate one kit and select its and any loose items’ offers in Parts. Review the original intake and gasket decisions. In Labor use the existing task evidence editor for air-baseline, charge-measure, charge-route, charge-open, proposal and charge-close, plus the shop or task rate. Confirm separate intake access or enter attributable opening and closure minutes on both jobs. Each side must support those minutes with individual single-technician billable tasks. Retain separate signal and leak checks. Enter customer sales, freight treatment, taxes, fees and discounts in Estimate. Refresh expired or changed studies by importing a current packet and explicitly reselecting the kit. Clear the plan to discard private inputs.

Optional gaps contains unique rows keyed by item (core, bracket, adaptor, pipe, fan or scoop). Supply space, envelope and reserve as objects with datum, mm and source. The three datum strings must match and include the reference surfaces, axis and condition. Negative space minus envelope minus documented reserve holds pricing. No clearance claim follows from a rendered gap.

Optional measurements has before and after runs with kind observed, the same configuration reference, route baseline/top and kitRevision empty/exact revision respectively. Supply date, through, source, method, rpm, load, conditions and readings. Each available channel has value, unit and point. Keys power, torque and flow require hp, N·m and g/s respectively. Compare only matched, current pairs. Missing or incompatible channels remain unknown.

## Regression

Run npm test, including intercooler.test.ts, and export the ten explorer outputs. The opt-in EXERCISE-TM revision EX-1 is an independent training fixture. It retains original base hardware and the refit gasket. A $900 bundle plus two $15 extras, 180 minutes at $120/h, absorbed freight and explicit zero adjustments yield $1,536 including the $246 starting visit. Attributed shared work of 10 min opening and 10 min closure yields $1,496. Without a sharing review the $966 parts subtotal is supported and the total stays withheld. Neither the training package nor the unrelated route-only fictional bench provides HPD evidence.

### Standalone intake decision

For zero holders a proposal needs an explicit pipe comparison. A retained, observed original pipe can satisfy this decision. Unknown, changed or contradictory evidence propagates through the intake-layout hold to sourcing and labor, and the measurement pair is ineligible. The intake-overlap hold and the holder access review belong only to a combined visit. Neither catalog applicability nor a charge study chooses the vehicle's intake.

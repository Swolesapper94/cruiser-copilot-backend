# January visit sourcing

The canonical inputs are the individual slots produced by `planService`. Export both TypeScript modules and the two graphs using `src/scripts/export-explorer.ts`. The frontend runs this code locally. Neither module calls a supplier or persists data. A drawing reference, target, price or previous purchase cannot create a line.

## Evidence packet

Use `packetSchema` in `src/lib/knowledge/sourcing.ts`. The version is `cruiser.sourcing.1`. A private JSON file has four arrays. Each can be empty. Use stable, unique IDs across one file. Never commit a real packet.

- `parts` contains id, brand, number, revision and source. Number retains the manufacturer's formatting. The normalized comparison folds case and removes spaces and hyphens. Brand and revision are separate parts of identity. Duplicate identities and dangling references are invalid.
- `applications` contains one record per supported set of positions. Its fields are target, places, part, model, market, engine, transmission, catalog, from, to, equipment, source, authority, inspection and optional links. Copy exact site labels from the visit. The production range uses inclusive YYYY-MM. Use the documented equipment qualifier for each site. The holder job uses `holder`, the filter uses `heated` or `standard`, and the pump mounting task uses `with ACSD` or `without ACSD`. Unknown and modified interfaces stay unresolved. Inspection is the exact hardware verification reference or null. It cannot amend a truck record.
- Each link has from, to, kind, authority and source. For `supersedes`, from is the earlier ID and to is the documented successor. For `alternative`, to is an eligible alternative for that specific application. Links are directional and scoped to the application. Competing successors, cycles and multiple qualifying roots block that site. Explicit alternatives need one choice. Valid technical authorities are `manufacturer` and `catalog`. A `supplier` reference alone is excluded.
- `kits` uses part, source, authority and contents. Contents is an array of part and quantity pairs per kit. Use a separate ID for the kit. Nested kits are unsupported. Allocate by kit ID and canonical visit order. Inspect any surplus and unmet sites. Only the chosen part and revision can consume contents.
- `offers` uses id, part, supplier, sku, source, observed, validThrough, currency, unitMinor, pack, minimumPacks, available, stock, leadDays, shipment, freight, tax and fees. Use YYYY-MM-DD for offer dates. Pack is the count of individual units in one sale pack. Available is in units. Minimums are in packs. Prices and charges are integer minor units in the named currency. Importing fractions, negative amounts or unknown currencies fails. The form accepts exact decimal money and rejects excess precision.
- Stock can be `available`, `backordered`, `unavailable` or `unknown`. Missing price, validity, availability, lead time or shipment charges must be null. A zero tax or fee is an explicit assertion. Repeat identical full-shipment charges on its offers. Split consignments require separate shipment identifiers.

Inputs are reviewed assertions, not authenticated external feeds. Verify the cited documents. The software validates format, scope, conflicts and selection consistency. Insufficient stock or an unknown lead time stays visible independently of price. A known supplier subtotal can survive an incomplete visit. Do not combine currencies. Integer packs round up once after kit allocation. The fictional arithmetic exercise rounds percentages to the nearest basis point, half up, and does not introduce a selling policy.

## Local preview boundary

Only the separate private preview entry point uses the snapshot. The production API never imports it. It requires the paired frontend with a completed build, a locally pinned release, extracted media and the independently checked stripped bench edition. Its JSON configuration outside both checkouts contains frontend, release, pin, media, pump and webPort. Use an isolated checkout without environment files or production credentials. It starts a loopback Next child, uses in-memory scripted sessions, verifies file content, exposes a fixed read-only allowlist and rejects Garage writes. The local default binds to loopback. A managed personal Cloud port relies on the environment owner's authenticated preview gateway. Never run this server on an unauthenticated network.

For verification run backend typecheck, lint, test, evaluate and build. Compare all four explorer exports byte for byte. Private manual replay must execute locally with both corresponding PDFs. Keep checkout paths, credentials, private outputs and captured traffic outside version control and hosted tests.

## Per-position review in the Parts draft

A decision is a transient property of a visit selection. Never add it to a sourcing packet, the catalog or a vehicle assertion. Supply a vehicle scope and a fresh visit identity in the review context. The comparison-only view uses its own transient identity. Use the existing site key and the current site's `review.scope` and `review.revision` from `sourceVisit`. These are opaque in-memory comparison values. Do not log them.

| Source rule | Evidence or fact | Effect on purchasing |
| --- | --- | --- |
| Reuse open | Inspection still needed, conflicting criteria, incomplete evidence or changed context | Keep this site open. Preserve known totals for other sites. |
| Reuse open | Reuse permitted and supported by inspection | Remove purchase demand at this site only. |
| Reuse open | Replace, including mandatory renewal | Run the existing fitment, substitution, kit and supplier checks. A mandatory requirement blocks reuse. |
| Renew on original refit | Original pipe will be refitted | Require one flange gasket. The equipment qualifier is `original intake`. Check B4. Changed and unknown layouts stay on hold. |
| Renew if opened | This pump plug will be opened | Require one gasket here. Original and replacement pump plugs have independent keys. Use the A2 configuration and the corresponding ACSD qualifier for both. |
| Conditional gasket | Documented no to that specific fact | Exclude only its gasket. An unknown answer stays open. |
| Switch seal | Existing transfer control | Yes renews it, no omits it and unknown keeps it conditional. |

Inspection evidence includes the applicable criteria or fact source, inspection reference, reviewer, ISO review day and rationale. An assessment after the comparison date cannot substantiate that comparison. Each assertion remains the reviewer's responsibility. A listing or matching price cannot validate it. A supported first application may extend a pending purchase through `withFirstApplication`. Later revisions and competing or changed applications require a fresh review. Resolution is per position, even if one reference covers several individually selected sites.

The same source plan is reused without mutation. Inspect-only, loosen-only, included and mandatory items cannot accept arbitrary decisions. Availability is separate from the known subtotal and landed parts cost. A completed estimate leaves service, calibration and ordering locked.

Run `npm test -- src/lib/knowledge/sourcing.test.ts src/lib/knowledge/servicePlan.test.ts` for the synthetic combined job, all 189 holder and intake combinations, evidence isolation, pump openings and existing purchasing checks.

For technician effort, shop rates and step coverage, see [Service labor evidence](SERVICE_LABOR.md). The Labor view reads the same draft date and landed result and cannot change a Parts decision.

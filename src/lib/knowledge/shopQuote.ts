// Shared, versioned public contract. Keep this file identical in the viewer.
// Only the receiving application resolves component IDs and product URLs.
import { z } from "zod";

const arb = "https://store.arbusa.com/";
const delta = "https://www.deltavs.com/all-products/";
export const observed = "2026-12-29";
export const expires = "2027-01-28"; // Refresh policy, never a vendor price guarantee.
export const currency = "USD";
const options = {
  market: "US", observed, currency, geometry: "illustrative", fit: "review",
  assets: "Original illustration. No supplier media included."
} as const;
const deltaOptions = {
  ...options, brand: "Delta Vehicle Systems", sku: null, cents: null,
  availability: "Listed sold out", freight: "Confirm configuration, availability and freight."
};
export const products = [
  { ...options, id: "arb-3411050", brand: "ARB", sku: "3411050", name: "Deluxe front bumper",
    slot: "front", variant: 2, cents: 149995, availability: "Check stock",
    url: arb + "deluxe-front-bumper-for-land-cruiser-80-1990-97/",
    check: "Excludes vehicles with airbags. Check chassis and market. Winch sold separately." },
  { ...options, id: "safari-ss82r", brand: "ARB / Safari", sku: "SS82R", name: "RSPEC snorkel",
    slot: "snorkel", variant: 1, cents: 39995, availability: "Check stock",
    url: arb + "safari-rspec-snorkel-ss82r/",
    check: "Diesel specification and gasoline applications differ. Confirm intake and engine. ARB estimates 2 hours." },
  { ...deltaOptions, id: "delta-rear", name: "Modular rear bumper", slot: "rear", variant: 1,
    url: delta + "fj80-fzj80-modular-rear-bumper",
    check: "Verify swing arms, finish, rear carrier and freight with the shop." },
  { ...deltaOptions, id: "delta-sliders", name: "Rock sliders", slot: "side", variant: 1,
    url: delta + "fj80-fzj80-lx450-rock-sliders",
    check: "Confirm mounting kit, exhaust clearance, finish and freight." },
  { ...deltaOptions, id: "delta-rack", name: "Roof rack", slot: "roof", variant: 2,
    url: delta + "fj80-fzj80-lx450-roof-rack",
    check: "Check gutters, load bars, sunroof and roof load. Ask for configuration pricing." },
] as const;
export type Product = (typeof products)[number];
export function findProduct(id: string | undefined) {
  return products.find(p => p.id === id);
}
export const today = () => new Date().toISOString().slice(0,10);
export function reference(p?: Product, asOf = today()) {
  return asOf >= observed && asOf <= expires && p ? p.cents : null;
}

const safe = (n:number) => z.string().trim().max(n).refine(s => !/[\p{Cc}\p{Cf}]/u.test(s));
export const truckSpec = z.strictObject({
  chassis: safe(16), year: z.string().regex(/^(?:19\d\d|20\d\d)?$/),
  engine: safe(32), market: safe(40), airbags: z.enum(["unknown","yes","no"]),
  modified: safe(120)
});
export type TruckSpec = z.infer<typeof truckSpec>;
export const emptyTruck: TruckSpec = {
  chassis:"", year:"", engine:"", market:"", airbags:"unknown", modified:""
};
export const inspection = z.strictObject({
  target: z.string().regex(/^[a-zA-Z0-9_-]{1,64}\.[a-zA-Z0-9_-]{1,80}$/),
  symptom: safe(160), equipment: safe(64)
});
export type Inspection = z.infer<typeof inspection>;
const line = z.discriminatedUnion("kind", [
  inspection.extend({kind:z.literal("inspection")}),
  z.strictObject({
    kind:z.literal("build"), slot:z.string().regex(/^[a-zA-Z]{1,16}$/),
    option:z.number().int().min(1).max(30), product:safe(40).optional()
  })
]);
export type Line = z.infer<typeof line>;
export const keyOf = (l:Line) => l.kind === "build" ? l.slot : l.target;
const cents = z.number().int().min(0).max(99999999).nullable();
const amount = z.strictObject({
  parts: cents, hours: z.number().int().min(0).max(99999).nullable(),
  source: z.enum(["entered","reference","pending"])
});
export const pricing = z.strictObject({
  items:z.array(amount).min(1).max(31), rate:cents,
  freight:cents, tax:cents, fees:cents, shared:z.number().int().min(0).max(99999)
});
export type Pricing = z.infer<typeof pricing>;
// Hours use hundredths. Keep money in minor units, rounding per line.
export function totals(q:Pricing) {
  let parts=0, hours=0, labor=0, pendingParts=0, missingTime=false;
  for(const item of q.items){
    if(item.parts===null) pendingParts++; else parts+=item.parts;
    if(item.hours===null) missingTime=true;
    else {
      hours+=item.hours;
      labor+=Math.round(item.hours*(q.rate??0)/100);
    }
  }
  const shared=Math.round(q.shared*(q.rate??0)/100);
  const invalid=q.shared>hours || (q.shared>0 && missingTime);
  const net=missingTime || (hours>0 && q.rate===null) || invalid ? null : Math.max(0,labor-shared);
  const total=!q.items.length || pendingParts || net===null || q.freight===null ||
    q.tax===null || q.fees===null ? null : parts+net+q.freight+q.tax+q.fees;
  return {parts,hours,pendingParts,invalid,labor:net,total};
}
export const proposal = z.strictObject({
  version:z.literal(1), vehicle:truckSpec, zip:z.string().regex(/^(?:\d{5}(?:-\d{4})?)?$/),
  lines:z.array(line).min(1).max(31), estimate:pricing, asOf:z.iso.date()
});
export type Proposal = z.infer<typeof proposal>;
type Sites = Record<string,{options:readonly string[]}>;
export function validProposal(p:Proposal,sites:Sites,target:(s:string)=>boolean) {
  const {lines,estimate,vehicle}=p;
  if(lines.length!==estimate.items.length || new Set(lines.map(keyOf)).size!==lines.length ||
     totals(estimate).invalid || lines.filter(l=>l.kind==="inspection").length>12)return false;
  const values=new Map<string,number>();
  for(const [i,l] of lines.entries()){
    const item=estimate.items[i];
    if((item.parts===null)!==(item.source==="pending"))return false;
    if(l.kind==="inspection"){
      if(!target(l.target)||item.source==="reference")return false;
      continue;
    }
    if(!Object.hasOwn(sites,l.slot)||!sites[l.slot].options[l.option])return false;
    values.set(l.slot,l.option);
    const product=findProduct(l.product);
    if(l.product!==undefined && (!product||product.slot!==l.slot||product.variant!==l.option))return false;
    if(vehicle.airbags==="yes" && product?.id==="arb-3411050")return false;
    if(item.source==="reference" && (item.parts===null || item.parts!==reference(product,p.asOf)))return false;
  }
  return !(values.has("winch") && !values.has("front") || values.has("tent") && values.get("roof")!==2 ||
    values.has("awning") && !values.has("roof") || (values.has("finish")||values.has("rim")) && !values.has("wheels"));
}
export const responseSchema=z.strictObject({
  prices: pricing, note:safe(320), verified:z.boolean()
});
export type QuoteReply=z.infer<typeof responseSchema>;
export function validReply(p:Proposal,r:QuoteReply){
  const t=totals(r.prices);
  return r.prices.items.length===p.lines.length && !t.invalid &&
    r.prices.items.every(i=>i.source===(i.parts===null?"pending":"entered")) &&
    (r.verified?t.total!==null:!!r.note);
}
export type RequestRecord={
  id:string; shop:string; issued:string; submitted?:string; proposal?:Proposal;
  updated?:string; revision:number; reply?:QuoteReply;
};

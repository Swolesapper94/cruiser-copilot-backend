import { createHash, randomBytes } from "node:crypto";
import request from "supertest";
import { expect, it, vi } from "vitest";
import { createApp } from "@/server";
import { emptyTruck, totals, reference, products, today, type Proposal } from "@/lib/knowledge/shopQuote";
import { isComponentTarget } from "@/lib/knowledge/vehicle";

const files=vi.hoisted(()=>new Map<string,string>());
function digest(t:string){return createHash("sha256").update(t).digest("hex");}
vi.mock("@vercel/blob",async (original)=>({
  ...(await original<typeof import("@vercel/blob")>()),
  get:async(path:string,o:Record<string,unknown>)=>{
    expect(o).toMatchObject({access:"private",storeId:"shop-test",useCache:false});
    const data=files.get(path);
    if(!data)return null;
    return {statusCode:200,stream:new Response(data).body,blob:{etag:digest(data)}};
  },
  put:async(path:string,data:string,o:Record<string,unknown>)=>{
    expect(path).toBe("shop/v1/requests.json");
    expect(o).toMatchObject({access:"private",storeId:"shop-test",addRandomSuffix:false,
      ...(files.has(path)?{ifMatch:digest(files.get(path)!)}:{allowOverwrite:false})});
    files.set(path,data);
    return {etag:digest(data)};
  }
}));
const app=createApp();
const prefix="/api/garage/";
const sid=randomBytes(32).toString("base64url");
const send=(route:string,body:object,signed=false)=>request(app).post(prefix+route)
  .set("x-cruiser-garage","1").set("Cookie",signed?"__Host-cruiser="+sid:"").send(body);

it("binds the five US listings to the actual vehicle graph, without certifying fit",async()=>{
  const {body}=await request(app).get("/api/shop/catalog").expect(200);
  expect(body.products).toHaveLength(5);
  for(const [i,p] of products.entries()){
    expect(body.products[i].targets.every(isComponentTarget)).toBe(true);
    expect(p.fit).toBe("review");
    expect(reference(p,"2027-02-01")).toBeNull();
  }
  expect(reference(products[0],"2026-12-29")!+reference(products[1],"2026-12-29")!).toBe(189990);
  expect(reference(products[4],"2026-12-29")).toBeNull();
});

it("isolates one-time invites, inspection requests, receipts and versioned shop revisions",async()=>{
  vi.stubEnv("GARAGE_STORE_ID","shop-test");
  files.set("garage/v1/owner.json",JSON.stringify({key:digest("test"),sessions:[{hash:digest(sid),until:Date.now()+60000}]}));
  const owner=files.get("garage/v1/owner.json");
  const opt={shop:"Mock Fleet"};
  await send("shop/invite",opt).expect(401);
  await request(app).get(prefix+"shop").expect(401);
  await send("shop/invite",opt,true).set("Origin","https://example.org").expect(403);
  const {body:{invite,id}}=await send("shop/invite",opt,true).expect(201);
  await send("quotes/check",{invite}).expect(200,{...opt,id});
  const receipt=randomBytes(16).toString("hex");
  const proposal:Proposal={
    version:1,vehicle:emptyTruck,zip:"",asOf:today(),
    lines:[{kind:"build",slot:"front",option:2,product:"arb-3411050"},
      {kind:"inspection",target:"rearFull.rightInner",symptom:"Noise",equipment:"Full floating"}],
    estimate:{rate:12500,freight:null,fees:0,tax:0,shared:0,items:[
      {parts:149995,hours:200,source:"entered"},{parts:null,hours:100,source:"pending"}]}
  };
  const payload={proposal,invite,receipt,recipient:id,consent:true};
  await send("quotes/submit",{...payload,consent:false}).expect(422);
  await send("quotes/submit",{...payload,proposal:{...proposal,vin:"private"}}).expect(422);
  await send("quotes/submit",{...payload,proposal:{...proposal,vehicle:{...emptyTruck,airbags:"yes"}}}).expect(422);
  await send("quotes/submit",{...payload,proposal:{...proposal,lines:[proposal.lines[0],{...proposal.lines[1],target:"bad.part"}]}}).expect(422);
  await send("quotes/submit",payload).expect(201);
  await send("quotes/submit",payload).expect(200);
  await send("quotes/check",{invite}).expect(404);
  await send("quotes/submit",{...payload,receipt:randomBytes(16).toString("hex")}).expect(409);
  await send("quotes/track",{receipt:invite}).expect(404);
  const inbox=await request(app).get(prefix+"shop").set("Cookie","__Host-cruiser="+sid).expect(200);
  expect(inbox.body).toHaveLength(1);
  for(const secret of [receipt,invite,"inviteHash","receiptHash"])expect(inbox.text).not.toContain(secret);
  expect(totals(proposal.estimate).total).toBeNull();
  const edit={id,revision:0,reply:{prices:structuredClone(proposal.estimate),note:"Shop check",verified:true}};
  await send("shop/review",edit).expect(401);
  await send("shop/review",edit,true).expect(422);
  edit.reply.prices.freight=15000;
  edit.reply.prices.shared=50;
  edit.reply.prices.items[1]={parts:0,hours:100,source:"entered"};
  expect(totals(edit.reply.prices).total).toBe(196245);
  await send("shop/review",edit,true).expect(200);
  await send("shop/review",edit,true).expect(409);
  const tracked=await send("quotes/track",{receipt}).expect(200);
  expect(tracked.body).toMatchObject({revision:1,proposal,reply:edit.reply});
  expect(files.get("garage/v1/owner.json")).toBe(owner);
  expect(files.get("shop/v1/requests.json")).not.toContain(receipt);
  expect(files.get("shop/v1/requests.json")).not.toContain(invite);
  await send("shop/remove",{id,revision:1,submitted:true},true).expect(204);
  await send("quotes/track",{receipt}).expect(404);
  vi.unstubAllEnvs();
});

import { Router, type RequestHandler } from "express";
import rateLimit from "express-rate-limit";
import { createHash, randomBytes } from "node:crypto";
import { get, put, BlobPreconditionFailedError } from "@vercel/blob";
import { z } from "zod";
import { isComponentTarget, vehicleGraph } from "@/lib/knowledge/vehicle";
import { products, proposal, responseSchema, validProposal, validReply,
  today, reference, findProduct, type RequestRecord } from "@/lib/knowledge/shopQuote";

const file="shop/v1/requests.json";
const hash=(value:string)=>createHash("sha256").update(value).digest("hex");
const nonce=()=>randomBytes(16).toString("hex");
const code=z.string().regex(/^[0-9a-f]{32}$/);
const stored=z.strictObject({
  id:code, shop:z.string().trim().min(2).max(64).regex(/^[\p{L}\p{N} '&.,()+-]+$/u),
  issued:z.iso.datetime(), inviteHash:z.string().length(64), receiptHash:z.string().length(64).optional(),
  submitted:z.iso.datetime().optional(), proposal:proposal.optional(), updated:z.iso.datetime().optional(),
  revision:z.number().int().min(0), reply:responseSchema.optional()
});
type Stored=z.infer<typeof stored>;
const visible=(r:Stored):RequestRecord=>({
  id:r.id, shop:r.shop, issued:r.issued, submitted:r.submitted, proposal:r.proposal,
  updated:r.updated, revision:r.revision, reply:r.reply
});

export const catalog:RequestHandler=(_req,res)=>{
  res.json({version:1, products:products.map(p=>({...p,targets:vehicleGraph.buildSites[p.slot].targets}))});
};

// Mounted behind the same origin and private storage guards as Garage.
// An invite can deposit once. Only a separate receipt can retrieve that request.
// No endpoint exposes the Garage fleet, sessions, files or recipient credentials.
export function exchange(options:()=>{access:"private";storeId:string}){
  const guest=Router(), owner=Router();
  const minute=60000;
  guest.use(rateLimit({windowMs:minute,limit:30,standardHeaders:"draft-7",legacyHeaders:false}));
  async function read(){
    const blob=await get(file,{...options(),useCache:false,headers:{"Accept-Encoding":"identity"}});
    if(!blob)return {rows:[] as Stored[],version:""};
    if(blob.statusCode!==200||!blob.blob.etag)throw Error("Unavailable");
    const data=z.array(stored).max(40).parse(await new Response(blob.stream).json());
    const rows=data.filter(r=>Date.now()-Date.parse(r.submitted??r.issued)<(r.submitted?30:7)*1440*minute);
    return {rows,version:blob.blob.etag};
  }
  type Book=Awaited<ReturnType<typeof read>>;
  async function save({rows,version}:Book){
    await put(file,JSON.stringify(rows),{
      ...options(),addRandomSuffix:false,contentType:"application/json",
      ...(version?{ifMatch:version}:{allowOverwrite:false})
    });
  }
  guest.post("/check",async(req,res)=>{
    const input=z.strictObject({invite:code}).safeParse(req.body);
    if(!input.success)return res.sendStatus(422);
    const r=(await read()).rows.find(r=>r.inviteHash===hash(input.data.invite)&&!r.submitted);
    if(!r)return res.sendStatus(404);
    res.json({shop:r.shop,id:r.id});
  });
  guest.post("/submit",async(req,res)=>{
    const input=z.strictObject({invite:code,receipt:code,recipient:code,consent:z.literal(true),proposal}).safeParse(req.body);
    if(!input.success)return res.sendStatus(422);
    const {invite,receipt,recipient,proposal:p}=input.data;
    if(invite===receipt||!validProposal(p,vehicleGraph.buildSites,isComponentTarget))return res.sendStatus(422);
    const book=await read();
    const r=book.rows.find(r=>r.id===recipient && r.inviteHash===hash(invite));
    if(!r)return res.sendStatus(404);
    if(r.submitted){
      if(r.receiptHash!==hash(receipt)||JSON.stringify(r.proposal)!==JSON.stringify(p))return res.sendStatus(409);
      return res.json(visible(r));
    }
    if(book.rows.some(x=>x.receiptHash===hash(receipt)))return res.sendStatus(409);
    if(p.asOf!==today() || p.lines.some((l,i)=>l.kind==="build"&&p.estimate.items[i].source==="reference" &&
      reference(findProduct(l.product))===null))return res.sendStatus(422);
    r.proposal=p;
    r.receiptHash=hash(receipt);
    r.submitted=new Date().toISOString();
    try {await save(book);}
    catch(e){
      if(!(e instanceof BlobPreconditionFailedError))throw e;
      const previous=(await read()).rows.find(x=>x.id===recipient && x.receiptHash===hash(receipt));
      if(previous&&JSON.stringify(previous.proposal)===JSON.stringify(p))return res.json(visible(previous));
      return res.sendStatus(409);
    }
    res.status(201).json(visible(r));
  });
  guest.post("/track",async(req,res)=>{
    const input=z.strictObject({receipt:code}).safeParse(req.body);
    if(!input.success)return res.sendStatus(422);
    const r=(await read()).rows.find(r=>r.receiptHash===hash(input.data.receipt));
    if(!r)return res.sendStatus(404);
    res.json(visible(r));
  });

  owner.get("/",async(_req,res)=>res.json((await read()).rows.map(visible)));
  owner.post("/invite",async(req,res)=>{
    const parsed=stored.pick({shop:true}).safeParse(req.body);
    if(!parsed.success)return res.sendStatus(422);
    const book=await read();
    if(book.rows.length>=40)return res.sendStatus(409);
    const invite=nonce();
    const row={id:nonce(),shop:parsed.data.shop,inviteHash:hash(invite),issued:new Date().toISOString(),revision:0};
    book.rows.unshift(row);
    await save(book);
    res.status(201).json({...visible(row),invite});
  });
  owner.post("/review",async(req,res)=>{
    const input=z.strictObject({id:code,revision:z.number().int().min(0),reply:responseSchema}).safeParse(req.body);
    if(!input.success)return res.sendStatus(422);
    const book=await read();
    const r=book.rows.find(r=>r.id===input.data.id);
    if(!r?.proposal)return res.sendStatus(404);
    if(r.revision!==input.data.revision)return res.sendStatus(409);
    if(!validReply(r.proposal,input.data.reply))return res.sendStatus(422);
    r.reply=input.data.reply;
    r.revision++;
    r.updated=new Date().toISOString();
    await save(book);
    res.json(visible(r));
  });
  owner.post("/remove",async(req,res)=>{
    const input=z.strictObject({id:code,revision:z.number().int().min(0),submitted:z.boolean()}).safeParse(req.body);
    if(!input.success)return res.sendStatus(422);
    const book=await read();
    const r=book.rows.find(r=>r.id===input.data.id);
    if(!r || r.revision!==input.data.revision || !!r.submitted!==input.data.submitted)return res.sendStatus(409);
    book.rows=book.rows.filter(x=>x!==r);
    await save(book);
    res.status(204).end();
  });
  return {guest,owner};
}

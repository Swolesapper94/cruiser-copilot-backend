import {
  eventSite,
  reviewFacts,
  validEvent,
  validReviews,
} from "@/lib/knowledge/recalls";
import { isDeepStrictEqual } from "node:util";
import { validJournal, locationAssertion } from "@/lib/knowledge/locations";
import {
  createHash,
  createHmac,
  randomBytes,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import {
  Router,
  type Request,
  type Response,
  type RequestHandler,
} from "express";
import rateLimit from "express-rate-limit";
import { BlobPreconditionFailedError, get, put } from "@vercel/blob";
import { z } from "zod";
import type { DiagnosticSession } from "@/types";
import { vehicleGraph, isComponentTarget } from "@/lib/knowledge/vehicle";
import {
  indexedCheck,
  referenceRows,
  referenceFile,
} from "@/lib/knowledge/workshop";
import { benchReading, validBench } from "@/lib/knowledge/bench-reading";
import { exchange } from "./shop";
import { bearerToken } from "@/lib/api/handlers";

// Single-owner garage. Only the private store administrator can provision
// a new setup code. No public registration or case enumeration.
const prefix = "garage/v1/";
const cookie = "__Host-cruiser";
const lifetime = 14 * 24 * 3600 * 1000;
const codeHash = z.string().regex(/^[a-f0-9]{64}$/);
const accountSchema = z.strictObject({
  key: codeHash,
  setup: codeHash.optional(),
  setupUntil: z.number().optional(),
  salt: z
    .string()
    .regex(/^[a-f0-9]{32}$/)
    .optional(),
  password: codeHash.optional(),
  sessions: z
    .array(z.strictObject({ hash: codeHash, until: z.number() }))
    .max(16),
});
type Account = z.infer<typeof accountSchema>;
const key = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/);
const short = (n: number) => z.string().trim().min(1).max(n);
const event = z
  .strictObject({
    id: key,
    kind: z
      .string()
      .refine((k) => Object.hasOwn(vehicleGraph.recordModel.relations, k)),
    targets: z.array(z.string().refine(isComponentTarget)).max(16),
    title: short(150),
    note: short(1000).optional(),
    source: short(180),
    links: z
      .array(
        z.strictObject({
          label: short(70),
          url: z
            .url({
              protocol: /^https$/,
              hostname: /^(mail|drive|docs)\.google\.com$/,
            })
            .max(600),
        }),
      )
      .max(6)
      .optional(),
    site: eventSite.optional(),
    recall: reviewFacts.optional(),
    reading: benchReading.optional(),
    part: short(80).optional(),
    setup: short(140).optional(),
    date: z.iso.date().optional(),
    odometer: z
      .strictObject({
        value: z.number().nonnegative().max(9999999),
        unit: z.enum(["km", "mi"]),
      })
      .optional(),
  })
  .refine(
    (e) =>
      validEvent(e) &&
      validBench(e) &&
      new Set(e.targets).size === e.targets.length &&
      (!e.setup || ["factory", "fitted"].includes(e.kind)) &&
      (!["factory", "fitted", "removed", "bench"].includes(e.kind) ||
        (e.targets.length === 1 &&
          !!e.part &&
          !!e.date &&
          e.date <=
            new Date(Date.now() + 86400000).toISOString().slice(0, 10))),
  );
const originalTruck = z.strictObject({
  version: z.literal("cruiser.record.1"),
  id: key,
  name: short(72),
  family: z.enum(["HDJ80", "HDJ81"]),
  model: short(40).optional(),
  month: z
    .string()
    .regex(/^(19|20)\d\d-(0[1-9]|1[0-2])$/)
    .optional(),
  market: short(40).optional(),
  engine: short(32).optional(),
  year: z.number().int().min(1950).max(2100).optional(),
  entries: z.array(event).max(2000),
});
const locatedTruck = originalTruck.extend({
  version: z.literal("cruiser.record.2"),
  positions: z.array(locationAssertion).max(2000),
});
const truck = z
  .discriminatedUnion("version", [originalTruck, locatedTruck])
  .refine(validJournal)
  .refine(validReviews)
  .refine(
    (t) =>
      !t.model ||
      [
        t.model.toUpperCase(),
        t.model.toUpperCase().replace(/^[A-Z0-9]{1,4}-/, ""),
      ].some((v) => v.startsWith(t.family)),
  );
const fleetSchema = z
  .strictObject({
    active: z.string().max(80),
    trucks: z.array(truck).max(50),
    cases: z.record(z.string().regex(/^[\w-]{1,100}$/), z.string().max(80)),
  })
  .refine(
    (f) =>
      new Set(f.trucks.map((t) => t.id)).size === f.trucks.length &&
      [f.active, ...Object.values(f.cases)].every(
        (id) => !id || f.trucks.some((t) => t.id === id),
      ),
  );

function options() {
  const storeId = process.env.GARAGE_STORE_ID;
  if (!storeId || storeId === process.env.BLOB_STORE_ID)
    throw Error("Missing separate garage storage");
  return { access: "private" as const, storeId };
}
async function read(name: string) {
  const file = await get(prefix + name + ".json", {
    ...options(),
    useCache: false,
    // Keep the stored representation’s strong ETag for conditional writes.
    // Compressed JSON can carry a weak transfer ETag instead.
    headers: { "Accept-Encoding": "identity" },
  });
  if (!file || file.statusCode !== 200 || !file.blob.etag)
    throw Error("Garage is not provisioned");
  return {
    data: (await new globalThis.Response(file.stream).json()) as unknown,
    version: file.blob.etag,
  };
}
async function write(name: string, data: unknown, version: string) {
  if (!version) throw Error("Revision required");
  return (
    await put(prefix + name + ".json", JSON.stringify(data), {
      ...options(),
      contentType: "application/json",
      addRandomSuffix: false,
      ifMatch: version,
    })
  ).etag;
}
const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const equal = (x: string, y: string) =>
  x.length === y.length && timingSafeEqual(Buffer.from(x), Buffer.from(y));
function derive(password: string, salt: string) {
  return new Promise<string>((resolve, reject) =>
    scrypt(
      password,
      Buffer.from(salt, "hex"),
      32,
      { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (e, result) => (e ? reject(e) : resolve(result.toString("hex"))),
    ),
  );
}
const sessionHash = (req: Request) => {
  const m = req.headers.cookie?.match(
    /(?:^|;\s*)__Host-cruiser=([a-zA-Z0-9_-]{43})(?:;|$)/,
  );
  return m ? digest(m[1]) : undefined;
};
async function account() {
  const { data, version } = await read("owner");
  return { owner: accountSchema.parse(data), version };
}
function session(owner: Account, hash?: string) {
  return (
    hash &&
    owner.sessions.find((s) => s.until > Date.now() && equal(s.hash, hash))
  );
}
function reject(res: Response, code = 401) {
  res.status(code).json({
    error: { code: code === 401 ? "sign_in_required" : "request_rejected" },
  });
}
function safeRequest(req: Request) {
  const origin = req.get("origin");
  return (
    req.get("x-cruiser-garage") === "1" &&
    (!origin ||
      origin ===
        (process.env.GARAGE_ORIGIN || "https://cruiser-copilot.vercel.app")) &&
    (!req.get("sec-fetch-site") || req.get("sec-fetch-site") === "same-origin")
  );
}
const flags = {
  secure: true,
  httpOnly: true,
  sameSite: "strict" as const,
  path: "/",
};
export const garageRouter = Router();
garageRouter.use((req, res, next) => {
  res.setHeader("Vary", "Cookie");
  if (!process.env.GARAGE_STORE_ID) {
    if (req.method === "GET" && req.path === "/") res.json({ signedIn: false });
    else reject(res, 503);
    return;
  }
  if (req.method !== "GET" && req.method !== "HEAD" && !safeRequest(req))
    return reject(res, 403);
  next();
});
const quotes = exchange(options);
garageRouter.use("/quotes", quotes.guest);
const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 12,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
});
const loginSchema = z.strictObject({
  password: z.string().min(14).max(128),
  code: z.string().max(80).optional(),
});
garageRouter.post("/login", loginLimit, async (req, res) => {
  const input = loginSchema.safeParse(req.body);
  if (!input.success) return reject(res);
  const { owner, version } = await account();
  if (input.data.code !== undefined) {
    const code = input.data.code.replace(/[\s-]/g, "").toUpperCase();
    if (
      owner.password ||
      !owner.setup ||
      !owner.setupUntil ||
      owner.setupUntil < Date.now() ||
      !equal(digest(code), owner.setup)
    )
      return reject(res);
    const salt = randomBytes(16).toString("hex");
    owner.salt = salt;
    owner.password = await derive(input.data.password, salt);
    delete owner.setup;
    delete owner.setupUntil;
    owner.sessions = [];
  } else {
    if (
      !owner.password ||
      !owner.salt ||
      !equal(await derive(input.data.password, owner.salt), owner.password)
    )
      return reject(res);
  }
  const token = randomBytes(32).toString("base64url");
  owner.sessions = [
    ...owner.sessions.filter((s) => s.until > Date.now()).slice(-15),
    { hash: digest(token), until: Date.now() + lifetime },
  ];
  await write("owner", owner, version);
  res.cookie(cookie, token, { ...flags, maxAge: lifetime }).json({ ok: true });
});
garageRouter.post("/logout", async (req, res) => {
  const hash = sessionHash(req);
  if (hash) {
    const { owner, version } = await account();
    if (session(owner, hash)) {
      owner.sessions =
        req.body?.all === true
          ? []
          : owner.sessions.filter((s) => s.hash !== hash);
      await write("owner", owner, version);
    }
  }
  res.clearCookie(cookie, flags).status(204).end();
});
garageRouter.use(async (req, res, next) => {
  const hash = sessionHash(req);
  const current = hash ? await account() : null;
  const device = current && session(current.owner, hash);
  if (!device) {
    if (req.path === "/" && req.method === "GET") res.json({ signedIn: false });
    else reject(res);
    return;
  }
  res.locals.until = device.until;
  next();
});
garageRouter.use("/shop", quotes.owner);
garageRouter.get("/", async (_req, res) => {
  const [fleet, history] = await Promise.all([read("fleet"), read("history")]);
  res.json({
    signedIn: true,
    until: res.locals.until,
    fleet: fleetSchema.parse(fleet.data),
    version: fleet.version,
    history: history.data,
  });
});
garageRouter.put("/fleet", async (req, res) => {
  const parsed = z
    .strictObject({ version: z.string().min(1).max(150), fleet: fleetSchema })
    .safeParse(req.body);
  if (!parsed.success) return reject(res, 422);
  const current = await read("fleet");
  if (parsed.data.version !== current.version) return reject(res, 409);
  // A revision match alone does not prevent an older editor stripping a
  // journal. Changes at retained sites must append or supersede evidence.
  // Explicit removal of a vehicle remains a separate Garage action.
  const before = fleetSchema.parse(current.data);
  for (const prior of before.trucks) {
    const next = parsed.data.fleet.trucks.find((t) => t.id === prior.id);
    if (!next) continue;
    // Older clients may not understand location-specific work and recall links.
    // Never accept silent loss, mutation or reordering of that evidence.
    const protectedEntries = (record: typeof prior) =>
      record.entries.filter((e) => e.recall || e.site);
    const previous = protectedEntries(prior);
    if (
      previous.length &&
      !isDeepStrictEqual(
        protectedEntries(next).slice(-previous.length),
        previous,
      )
    )
      return reject(res, 409);
    if (prior.version !== "cruiser.record.2" || !prior.positions.length)
      continue;
    if (
      next &&
      (next.version !== "cruiser.record.2" ||
        !isDeepStrictEqual(
          next.positions.slice(0, prior.positions.length),
          prior.positions,
        ))
    )
      return reject(res, 409);
  }
  const version = await write("fleet", parsed.data.fleet, current.version);
  res.json({ version });
});
// The fixed, reviewed edition contains no owner identity or file links.
// Treat missing or changed bytes as unavailable, never fall back across editions.
const pumpEdition =
  "8173e621c4c74ceaa4ce04c498838e032b63537eb426a59f175c91d304a3607e";
garageRouter.get("/pump-reference", async (_req, res) => {
  try {
    const obj = await get(prefix + "pump-" + pumpEdition + ".json", {
      ...options(),
      useCache: false,
    });
    if (!obj || obj.statusCode !== 200) return reject(res, 404);
    const bytes = Buffer.from(
      await new globalThis.Response(obj.stream).arrayBuffer(),
    );
    if (createHash("sha256").update(bytes).digest("hex") !== pumpEdition)
      return reject(res, 422);
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    res.type("application/json").send(bytes);
  } catch {
    reject(res, 503);
  }
});
garageRouter.get("/library", async (_req, res) => {
  res.json((await read("library")).data);
});
// Only the offline importer can publish a library. User-provided paths and
// Drive URLs never reach Blob. Keep these routes below session validation.
garageRouter.get("/atlas", async (_req, res) => {
  const file = await get(prefix + "atlas.json", {
    ...options(),
    useCache: false,
  });
  if (!file || file.statusCode !== 200) return reject(res, 404);
  res.type("application/json");
  await pipeline(
    Readable.fromWeb(file.stream as import("node:stream/web").ReadableStream),
    res,
  );
});
garageRouter.get("/atlas/:asset", async (req, res) => {
  const { asset } = req.params;
  if (!/^[a-f0-9]{64}\.(webp|gif)$/.test(asset)) return reject(res, 404);
  const file = await get(prefix + "atlas/" + asset, {
    ...options(),
    useCache: false,
  });
  if (!file || file.statusCode !== 200) return reject(res, 404);
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
  res.type(asset.endsWith(".gif") ? "image/gif" : "image/webp");
  await pipeline(
    Readable.fromWeb(file.stream as import("node:stream/web").ReadableStream),
    res,
  );
});
// Session middleware above is mandatory, including for byte-range reads.
// No caller-supplied PDF coordinates, stream fragments or raw OCR leave here.
garageRouter.get("/reference/:check", async (req, res) => {
  const check = req.params.check;
  if (!indexedCheck(check)) return reject(res, 404);
  try {
    const rows = await referenceRows(check, async (start, size) => {
      const end = start + size - 1;
      const file = await get(prefix + referenceFile(check) + ".pdf", {
        ...options(),
        useCache: false,
        headers: { Range: "bytes=" + start + "-" + end },
      });
      if (
        !file ||
        file.statusCode !== 200 ||
        !file.headers
          .get("content-range")
          ?.startsWith("bytes " + start + "-" + end + "/")
      ) {
        await file?.stream?.cancel();
        throw Error("Manual slice missing");
      }
      return Buffer.from(
        await new globalThis.Response(file.stream).arrayBuffer(),
      );
    });
    res.json({ rows });
  } catch {
    reject(res, 422);
  }
});
const files: Record<string, string> = {
  engine: "engine.pdf",
  chassis: "chassis.pdf",
  front: "front.jpg",
  side: "side.jpg",
};
garageRouter.get("/files/:id", async (req, res) => {
  const id = req.params.id;
  if (!Object.hasOwn(files, id)) return reject(res, 404);
  const file = files[id],
    range = req.header("range");
  if (range && !/^bytes=\d*-\d*$/.test(range)) return reject(res, 416);
  const data = await get(prefix + file, {
    ...options(),
    ...(range ? { headers: { Range: range } } : {}),
  });
  if (!data || data.statusCode !== 200) return reject(res, 404);
  res.type(file.endsWith(".pdf") ? "application/pdf" : "image/jpeg");
  res.setHeader("Content-Disposition", 'inline; filename="' + file + '"');
  res.setHeader("Accept-Ranges", "bytes");
  const bounds = data.headers.get("content-range");
  if (bounds) {
    res.status(206);
    res.setHeader("Content-Range", bounds);
  }
  res.flushHeaders();
  await pipeline(
    Readable.fromWeb(data.stream as import("node:stream/web").ReadableStream),
    res,
  );
});

// An explicit client signal keeps signed-in cases separate from the legacy
// guest flow. Never fall back to a guest session when the cookie expires.
export const accountCases: RequestHandler = async (req, res, next) => {
  if (!req.get("x-cruiser-garage")) return next();
  if (!safeRequest(req)) return reject(res, 403);
  const hash = sessionHash(req);
  if (!hash) return reject(res);
  const { owner } = await account();
  if (!session(owner, hash)) return reject(res);
  res.locals.caseKey = owner.key;
  next();
};
export function accountToken(res: Response, id: string) {
  const secret = res.locals.caseKey;
  return secret
    ? createHmac("sha256", Buffer.from(secret, "hex"))
        .update("cruiser-case:" + id)
        .digest("base64url")
    : undefined;
}
export function credential(req: Request, res: Response, id: string) {
  return accountToken(res, id) ?? bearerToken(req.header("authorization"));
}
export async function indexCase(id: string, s?: DiagnosticSession) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const h = await read("history");
    const before = h.data as { id: string; updatedAt: string }[];
    if (s && before.some((t) => t.id === id && t.updatedAt >= s.updatedAt))
      return;
    const list = before.filter((t) => t.id !== id);
    const summary = s
      ? {
          id,
          updatedAt: s.updatedAt,
          vehicleId: s.vehicle.id,
          complaint: s.complaint,
          stage: s.stage,
          vehicle: [
            s.vehicle.series === "unknown"
              ? "Series unknown"
              : s.vehicle.series + " Series",
            s.vehicle.engineCode,
          ].join(" · "),
        }
      : null;
    try {
      await write("history", summary ? [summary, ...list] : list, h.version);
      return;
    } catch (e) {
      if (!(e instanceof BlobPreconditionFailedError) || attempt === 3) throw e;
    }
  }
}

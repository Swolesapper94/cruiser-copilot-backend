// Private workstation only. Never mounted by the production API. The Cloud
// preview gateway authenticates the owner. Local checks bind to loopback.
import express from "express";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { request } from "node:http";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { z } from "zod";
import {
  indexedCheck,
  referenceFile,
  referenceRows,
} from "../lib/knowledge/workshop";
const config = z.strictObject({
  frontend: z.string(),
  release: z.string(),
  pin: z.string().regex(/^[a-f0-9]{64}$/),
  media: z.string(),
  pump: z.string(),
  webPort: z.int().min(1024).max(65535),
});
const hash = (bytes: Buffer) =>
  createHash("sha256").update(bytes).digest("hex");
async function run() {
  const host = process.env.CODEX_PREVIEW_HOST;
  const port = Number(process.env.PORT);
  if (
    process.env.CI ||
    process.env.VERCEL ||
    existsSync(".env") ||
    !Number.isInteger(port) ||
    port < 1024 ||
    (host && !host.endsWith("--preview.chatgpt.site"))
  )
    throw Error();
  // No credentials or production storage. Throw away the scripted sessions on restart.
  for (const k of Object.keys(process.env))
    if (!["HOME", "PATH", "LANG", "TZ"].includes(k)) delete process.env[k];
  Object.assign(process.env, {
    DIAGNOSTIC_MODE: "scripted",
    NODE_ENV: "test",
    SESSION_STORE: "memory",
    DOTENV_CONFIG_PATH: "/dev/null",
  });
  const settings = config.parse(
    JSON.parse(readFileSync(process.argv[2], "utf8")),
  );
  const web = resolve(settings.frontend);
  if (
    [".env", ".env.local", ".env.production", ".env.production.local"].some(
      (n) => existsSync(join(web, n)),
    )
  )
    throw Error();
  const { verifySnapshot } = await import(
    pathToFileURL(join(web, "scripts/evidence.ts")).href
  );
  const { directory, names } = await verifySnapshot(
    settings.release,
    settings.pin,
  );
  if (names.length !== 10) throw Error();
  const file = (name: string) => join(directory, name);
  const read = (name: string) => JSON.parse(readFileSync(file(name), "utf8"));
  const { record, photos, reference } = read("owner.cruiser.json");
  const atlas = read("atlas.json");
  if (
    record.id !== atlas.vehicle ||
    record.id !== photos.vehicle ||
    !isDeepStrictEqual(reference.fuel, read("fuel-specs.json").fuel)
  )
    throw Error();
  const photoFiles = new Map<string, Buffer>();
  for (const view of photos.views) {
    const key = view.label.toLowerCase();
    if (
      !["front", "side"].includes(key) ||
      !view.image.startsWith("data:image/jpeg;base64,")
    )
      throw Error();
    photoFiles.set(key, Buffer.from(view.image.split(",")[1], "base64"));
    view.image = "/api/garage/files/" + key;
  }
  const assets = new Map<string, Buffer>();
  for (const item of atlas.items) {
    const name = String(item.asset);
    if (!/^[0-9a-f]{64}\.(webp|jpg|png|gif)$/.test(name)) throw Error();
    const bytes = readFileSync(join(settings.media, name));
    if (hash(bytes) !== name.split(".")[0]) throw Error();
    assets.set(name, bytes);
  }
  const pump = readFileSync(settings.pump);
  if (
    hash(pump) !==
    "8173e621c4c74ceaa4ce04c498838e032b63537eb426a59f175c91d304a3607e"
  )
    throw Error();
  const stand = read("pump-review.json");
  for (const k of ["observations", "stand_context", "held_out", "catalogue"])
    if (!isDeepStrictEqual(stand[k], JSON.parse(pump.toString())[k]))
      throw Error();
  const pdf = {
    engine: readFileSync(file("engine.pdf")),
    chassis: readFileSync(file("chassis.pdf")),
  };
  const app = express();
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.set({
      "Cache-Control": "private, no-store",
      "X-Frame-Options": "DENY",
      "X-Content-Type-Options": "nosniff",
      "Cross-Origin-Resource-Policy": "same-origin",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy":
        "connect-src 'self'; img-src 'self' blob: data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
    });
    if (
      req.path.startsWith("/api/") &&
      ["cross-site", "same-site"].includes(req.get("sec-fetch-site") || "")
    )
      return res.sendStatus(403);
    if (
      req.path.startsWith("/api/garage") &&
      !["HEAD", "GET"].includes(req.method)
    )
      return res.sendStatus(405);
    next();
  });
  const root = "/api/garage";
  app.get(root, (_q, r) =>
    r.json({
      signedIn: true,
      preview: true,
      until: Date.now() + 3600000,
      version: "preview",
      history: [],
      fleet: { active: record.id, cases: {}, trucks: [record] },
    }),
  );
  app.get(root + "/library", (_q, r) => r.json({ photos, reference }));
  app.get(root + "/atlas", (_q, r) => r.json(atlas));
  app.get(root + "/review", (_q, r) =>
    r
      .type("json")
      .sendFile(file("review.cruiser-atlas.json"), { cacheControl: false }),
  );
  app.get(root + "/pump-reference", (_q, r) => r.type("json").send(pump));
  app.get(root + "/atlas/:asset", (q, r) => {
    const b = assets.get(String(q.params.asset));
    if (!b) return r.sendStatus(404);
    r.type(String(q.params.asset).split(".")[1]).send(b);
  });
  app.get(root + "/files/:name", (q, r) => {
    const name = String(q.params.name);
    const photo = photoFiles.get(name);
    if (photo) return r.type("jpeg").send(photo);
    if (
      !["engine", "chassis", "illustrated-parts", "transmission"].includes(name)
    )
      return r.sendStatus(404);
    r.type("pdf").sendFile(file(name + ".pdf"), { cacheControl: false });
  });
  app.get(root + "/reference/:check", async (q, r) => {
    const id = String(q.params.check);
    if (!indexedCheck(id)) return r.sendStatus(404);
    try {
      const bytes = pdf[referenceFile(id)];
      const rows = await referenceRows(id, async (start, size) =>
        bytes.subarray(start, start + size),
      );
      r.json({ rows });
    } catch {
      r.sendStatus(422);
    }
  });
  const { createApp } = await import("../server");
  const api = createApp();
  app.use("/api", (q, r, next) => {
    if (
      !/^\/(sessions|procedures|assemblies)(\/|$)/.test(q.path) ||
      q.get("x-cruiser-garage")
    )
      return r.sendStatus(404);
    delete q.headers.cookie;
    next();
  });
  app.use((q, r, next) => (q.path.startsWith("/api/") ? api(q, r) : next()));
  app.use((q, r) => {
    if (
      !["GET", "HEAD"].includes(q.method) ||
      /[%\\]|\/\//.test(q.path) ||
      q.path.includes("..")
    )
      return r.sendStatus(404);
    if (q.url === "/")
      return r.redirect("/?assembly=injectors&component=holder");
    // Only public page requests reach Next. No cookie, authorization, or Garage headers.
    const headers = { ...q.headers, host: "127.0.0.1:" + settings.webPort };
    delete headers.cookie;
    delete headers.authorization;
    const req = request(
      {
        host: "127.0.0.1",
        port: settings.webPort,
        path: q.url,
        headers,
        method: q.method,
      },
      (response) => {
        for (const h of [
          "content-type",
          "content-encoding",
          "vary",
          "location",
          "link",
        ]) {
          const value = response.headers[h];
          if (value) r.setHeader(h, value);
        }
        r.status(response.statusCode || 502);
        response.pipe(r);
      },
    );
    req.on("error", () => r.sendStatus(502));
    req.end();
  });
  const child = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      String(settings.webPort),
    ],
    {
      cwd: web,
      stdio: "ignore",
      env: {
        PATH: process.env.PATH,
        HOME: process.env.HOME,
        NODE_ENV: "production",
        NEXT_TELEMETRY_DISABLED: "1",
        NEXT_PUBLIC_API_BASE_URL: "",
      },
    },
  );
  const listener = app.listen(port, host ? "0.0.0.0" : "127.0.0.1");
  const stop = () => {
    listener.close();
    child.kill();
  };
  process.once("SIGTERM", stop);
  process.once("SIGINT", stop);
  child.once("exit", () => {
    listener.close();
    process.exit(1);
  });
  listener.once("error", stop);
}
run().catch(() => {
  console.error(
    "Private preview unavailable. Verify the release, local configuration and build.",
  );
  process.exitCode = 1;
});

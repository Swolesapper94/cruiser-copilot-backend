import { createHash, randomBytes } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import request from "supertest";
import { it, expect, vi } from "vitest";
import { sessionPayloadSchema } from "@/lib/api/responses";
import { createApp } from "@/server";
const manual = vi.hoisted(() => ({ pdf: null as Buffer | null }));
const files = vi.hoisted(() => new Map<string, string>());
vi.mock("@vercel/blob", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@vercel/blob")>()),
  get: async (path: string, opts: Record<string, unknown>) => {
    expect(opts).toMatchObject({ access: "private", storeId: "test-garage" });
    const text = files.get(path);
    if (!text) return null;
    if (manual.pdf && /^garage\/v1\/(engine|chassis)\.pdf$/.test(path)) {
      const { Range } = opts.headers as { Range: string };
      const [, a, b] = /^bytes=([0-9]+)-([0-9]+)$/.exec(Range)!;
      const response = new Response(
        new Uint8Array(manual.pdf.subarray(Number(a), Number(b) + 1)),
        {
          headers: {
            "content-range": "bytes " + a + "-" + b + "/" + manual.pdf.length,
          },
        },
      );
      return {
        statusCode: 200,
        stream: response.body,
        headers: response.headers,
        blob: { etag: "local-test" },
      };
    }
    const response = new Response(text);
    return {
      statusCode: 200,
      stream: response.body,
      headers: response.headers,
      blob: { etag: revision(text) },
    };
  },
  put: async (path: string, text: string, opts: Record<string, string>) => {
    expect(opts).toMatchObject({
      access: "private",
      storeId: "test-garage",
      ifMatch: revision(files.get(path)!),
    });
    files.set(path, text);
    return { etag: revision(text) };
  },
}));
function revision(s: string) {
  return createHash("sha256").update(s).digest("hex");
}
const app = createApp();
const garage = "/api/garage",
  headers = { "x-cruiser-garage": "1" };
const password = randomBytes(18).toString("hex");
const code = randomBytes(16).toString("hex").toUpperCase();
async function signIn(first = false) {
  const r = await request(app)
    .post(garage + "/login")
    .set(headers)
    .send(first ? { password, code } : { password })
    .expect(200);
  const value = r.get("set-cookie")![0];
  expect(value).toMatch(
    /^__Host-cruiser=.+Path=\/.+HttpOnly; Secure; SameSite=Strict/,
  );
  return { ...headers, Cookie: value.split(";")[0] };
}
it("protects enrollment, fleet revisions, files, case credentials and two-device logout", async () => {
  vi.stubEnv("GARAGE_STORE_ID", "test-garage");
  const owner = "garage/v1/owner.json";
  files.set(
    owner,
    JSON.stringify({
      key: randomBytes(32).toString("hex"),
      setup: revision(code),
      setupUntil: Date.now() + 60000,
      sessions: [],
    }),
  );
  const asset = revision("synthetic") + ".webp";
  files.set("garage/v1/atlas/" + asset, "synthetic");
  files.set("garage/v1/atlas.json", JSON.stringify({ schema: 1, items: [] }));
  const fleet = { active: "", trucks: [], cases: {} };
  files.set("garage/v1/fleet.json", JSON.stringify(fleet));
  files.set("garage/v1/history.json", "[]");
  files.set("garage/v1/chassis.pdf", "synthetic");
  files.set("garage/v1/engine.pdf", "synthetic");
  await request(app).get(garage).expect(200, { signedIn: false });
  for (const path of [
    "pump-reference",
    "library",
    "atlas",
    "atlas/" + asset,
    "files/engine",
    "files/front",
    "reference/lash",
    "reference/hubDrag",
    "reference/autoLag",
    "reference/padAus",
    "reference/roofTravel",
    "reference/stripFit",
    "reference/roomSense",
    "reference/pickupSignal",
    "reference/motor24",
    "reference/charge12",
    "reference/fixedTime",
    "reference/ppsCircuit",
    "reference/rearLsd",
  ])
    await request(app)
      .get(garage + "/" + path)
      .expect(401);
  await request(app)
    .post(garage + "/login")
    .send({ password, code })
    .expect(403);
  await request(app)
    .post(garage + "/login")
    .set(headers)
    .set("Origin", "https://elsewhere.example")
    .send({ password, code })
    .expect(403);
  await request(app)
    .post(garage + "/login")
    .set(headers)
    .send({ password, code: "bad" })
    .expect(401);
  const phone = await signIn(true);
  await request(app)
    .get(garage + "/pump-reference")
    .set(phone)
    .expect(404);
  const pack = "data/manuals/pump-reference.json";
  const edition =
    "garage/v1/pump-8173e621c4c74ceaa4ce04c498838e032b63537eb426a59f175c91d304a3607e.json";
  files.set(edition, "{}");
  await request(app)
    .get(garage + "/pump-reference")
    .set(phone)
    .expect(422);
  if (existsSync(pack)) {
    files.set(edition, readFileSync(pack, "utf8"));
    const privateRef = await request(app)
      .get(garage + "/pump-reference")
      .set(phone)
      .expect("Cache-Control", /private, no-store/)
      .expect(200);
    expect(privateRef.body.observations.length).toBeGreaterThan(0);
    expect(privateRef.body.matched).toBe(false);
    expect(privateRef.text).not.toMatch(/https?:/);
  }
  await request(app)
    .get(garage + "/atlas")
    .set(phone)
    .expect("Cache-Control", /private, no-store/)
    .expect(200, { schema: 1, items: [] });
  await request(app)
    .get(garage + "/atlas/" + asset)
    .set(phone)
    .expect("Cache-Control", /no-store/)
    .expect("Cross-Origin-Resource-Policy", "same-origin")
    .expect("Content-Type", /image\/webp/)
    .expect(200);
  for (const id of [
    "owner.json",
    "..%2Fowner.json",
    "front",
    "file.gif",
    asset + ".html",
    revision("absent") + ".gif",
  ]) {
    await request(app)
      .get(garage + "/atlas/" + id)
      .set(phone)
      .expect(404);
  }
  await request(app)
    .get(garage + "/reference/lash")
    .set(phone)
    .expect(422);
  await request(app)
    .get(garage + "/reference/constructor")
    .set(phone)
    .expect(404);
  for (const [name, checks] of Object.entries({
    engine: [
      "lash",
      "gateTravel",
      "capRelief",
      "oilPressure",
      "mesh",
      "mainFit",
      "motor12",
      "motor24",
      "armTest",
      "charge12",
      "rotor12",
      "fixedTime",
    ],
    chassis: [
      "hubDrag",
      "stripFit",
      "screenLeak",
      "roofTravel",
      "pickupSignal",
      "oilDial",
      "gridTime",
      "rearDelay",
      "glassLift",
      "roomSense",
      "outsideSense",
      "pivotDrag",
      "pinionDrag",
      "autoLag",
      "syncFit",
      "fullHigh",
      "partGears",
      "centreMotor",
      "rearLocked",
      "rearLsd",
      "casterTyres",
      "ppsCircuit",
      "frontRotor",
      "rearRotor",
      "drumWear",
      "parkShoes",
      "pedalFit",
    ],
  })) {
    const file = "data/manuals/" + name + ".pdf";
    if (!existsSync(file)) continue;
    manual.pdf = readFileSync(file);
    try {
      for (const check of checks) {
        const reply = await request(app)
          .get(garage + "/reference/" + check)
          .set(phone)
          .expect("Cache-Control", /no-store/)
          .expect(200);
        expect(reply.body.rows.length).toBeGreaterThan(0);
        expect(
          reply.body.rows.every((r: { check: string }) => r.check === check),
        ).toBe(true);
      }
    } finally {
      manual.pdf = null;
    }
  }
  expect(files.get(owner)).not.toContain(password);
  expect(files.get(owner)).not.toContain("setup");
  await request(app)
    .post(garage + "/login")
    .set(headers)
    .send({ password, code })
    .expect(401);
  await request(app)
    .post(garage + "/login")
    .set(headers)
    .send({ password: password + "x" })
    .expect(401);
  const desktop = await signIn();
  const first = await request(app).get(garage).set(phone).expect(200);
  const truck = {
    version: "cruiser.record.1",
    id: "demo",
    name: "Test",
    family: "HDJ81",
    entries: [],
  };
  const update = {
    fleet: { ...fleet, active: truck.id, trucks: [truck] },
    version: first.body.version,
  };
  await request(app)
    .put(garage + "/fleet")
    .set(phone)
    .send(update)
    .expect(200);
  await request(app)
    .put(garage + "/fleet")
    .set(desktop)
    .send(update)
    .expect(409);
  expect((await request(app).get(garage).set(desktop)).body.fleet).toEqual(
    update.fleet,
  );
  const current = (await request(app).get(garage).set(phone)).body;
  const position = {
    id: "item",
    site: "injectors.holder@2",
    scope: "installed",
    field: "holder",
    decision: "verified",
    date: "2020-01-01",
    source: "sample",
    locator: "row 1",
    reviewer: "example",
    original: "a-b",
    normalized: "AB",
    supersedes: [],
  };
  const writePosition = (version: string, site: string) => ({
    version: current.version,
    fleet: {
      ...update.fleet,
      trucks: [{ ...truck, version, positions: [{ ...position, site }] }],
    },
  });
  const located = writePosition("cruiser.record.2", position.site);
  await request(app)
    .put(garage + "/fleet")
    .set(headers)
    .send(located)
    .expect(401);
  await request(app)
    .put(garage + "/fleet")
    .set(phone)
    .send(writePosition(truck.version, position.site))
    .expect(422);
  await request(app)
    .put(garage + "/fleet")
    .set(phone)
    .send(writePosition("cruiser.record.2", "injectors.holder@9"))
    .expect(422);
  await request(app)
    .put(garage + "/fleet")
    .set(phone)
    .send(located)
    .expect(200);
  await request(app)
    .put(garage + "/fleet")
    .set(desktop)
    .send(update)
    .expect(409);
  expect((await request(app).get(garage).set(desktop)).body.fleet).toEqual(
    located.fleet,
  );
  const fresh = (await request(app).get(garage).set(phone)).body.version;
  // Even a current revision cannot silently roll a journal back to v1,
  // erase prior observations or rewrite the site of a past installation.
  for (const fleet of [
    update.fleet,
    writePosition("cruiser.record.2", "injectors.holder@5").fleet,
    {
      ...located.fleet,
      trucks: [{ ...located.fleet.trucks[0], positions: [] }],
    },
  ]) {
    await request(app)
      .put(garage + "/fleet")
      .set(phone)
      .send({ version: fresh, fleet })
      .expect(409);
  }
  const replacement = {
    ...position,
    id: "replacement",
    original: "second",
    normalized: "SECOND",
    supersedes: [position.id],
  };
  const journal = [position, replacement];
  await request(app)
    .put(garage + "/fleet")
    .set(phone)
    .send({
      version: fresh,
      fleet: {
        ...located.fleet,
        trucks: [{ ...located.fleet.trucks[0], positions: journal }],
      },
    })
    .expect(200);
  expect(
    (await request(app).get(garage).set(desktop)).body.fleet.trucks[0]
      .positions,
  ).toEqual(journal);
  const open = {
    id: "campaign",
    kind: "recall",
    title: "Review",
    targets: [],
    source: "Test document",
    date: "2025-04-01",
    recall: {
      truck: "demo",
      market: "Japan",
      issuer: "Fictional authority",
      campaign: "FICTIONAL-01",
      basis: "Sample match",
      reviewer: "Test",
      issued: "2025-03-01",
      authoritative: true,
      exact: true,
      covered: true,
      finding: "open",
    },
  };
  const work = {
    id: "job",
    kind: "service",
    title: "Test",
    source: "Test",
    date: "2025-04-02",
    site: "injectors.holder@2",
    targets: ["injectors.holder"],
  };
  const after = async () => (await request(app).get(garage).set(phone)).body;
  const store = (version: string, entries: unknown[]) =>
    request(app)
      .put(garage + "/fleet")
      .set(phone)
      .send({
        version,
        fleet: {
          ...located.fleet,
          trucks: [
            {
              ...located.fleet.trucks[0],
              market: "Japan",
              positions: journal,
              entries,
            },
          ],
        },
      });
  const beforeReview = (await after()).version;
  for (const item of [
    { ...work, site: "injectors.holder@8" },
    { ...open, recall: undefined },
    ...[
      { truck: "other" },
      { authoritative: false },
      { covered: false },
      { frame: "invalid" },
      { finding: "remedy" },
    ].map((patch) => ({ ...open, recall: { ...open.recall, ...patch } })),
  ])
    await store(beforeReview, [item]).expect(422);
  await store(beforeReview, [work, open]).expect(200);
  const checked = await after();
  expect(checked.fleet.trucks[0].entries).toEqual([work, open]);
  await store(beforeReview, [work, open]).expect(409);
  await store(checked.version, [work]).expect(409);
  await store(checked.version, [
    { ...work, site: "injectors.holder@5" },
    open,
  ]).expect(409);
  await store(checked.version, [{ ...open, id: "copy" }, work, open]).expect(
    422,
  );
  const closed = {
    ...open,
    id: "closed",
    recall: {
      ...open.recall,
      finding: "remedy",
      remedies: open.id,
      completion: "Test completion",
    },
  };
  await store(checked.version, [closed, work, open]).expect(200);
  expect((await after()).fleet.trucks[0].entries).toEqual([closed, work, open]);
  expect(
    (
      await request(app)
        .get(garage)
        .set({ ...headers, Cookie: "__Host-cruiser=other" })
    ).body.fleet,
  ).toBeUndefined();
  await request(app)
    .get(garage + "/files/engine")
    .set(phone)
    .expect("Cache-Control", "private, no-store")
    .expect(200);
  await request(app)
    .get(garage + "/files/owner")
    .set(phone)
    .expect(404);
  const created = await request(app)
    .post("/api/sessions")
    .set(phone)
    .send({ complaint: "Slow start" })
    .expect(201);
  const id = created.body.session.id,
    path = "/api/sessions/" + id;
  expect(sessionPayloadSchema.parse(created.body)).toStrictEqual(created.body);
  expect(created.body.accountCase).toBe(true);
  expect(created.body.sessionAccessToken).toBeUndefined();
  await request(app).get(path).expect(404);
  await request(app).get(path).set(headers).expect(401);
  await request(app).get(path).set(desktop).expect(200);
  await request(app)
    .patch(path + "/vehicle")
    .set(phone)
    .send({ series: "80" })
    .expect(200);
  expect(
    (await request(app).get(garage).set(desktop)).body.history[0],
  ).toMatchObject({
    id,
    complaint: "Slow start",
    vehicle: "80 Series · unknown",
  });
  await request(app).delete(path).set(desktop).expect(204);
  expect((await request(app).get(garage).set(phone)).body.history).toEqual([]);
  await request(app)
    .post(garage + "/logout")
    .set(phone)
    .send({})
    .expect(204);
  await request(app).get(garage).set(phone).expect(200, { signedIn: false });
  await request(app)
    .get(garage + "/files/engine")
    .set(desktop)
    .expect(200);
  const second = await signIn();
  await request(app)
    .post(garage + "/logout")
    .set(desktop)
    .send({ all: true })
    .expect(204);
  for (const device of [second, desktop])
    await request(app)
      .get(garage + "/files/engine")
      .set(device)
      .expect(401);
  await request(app)
    .get(garage + "/atlas/" + asset)
    .set(second)
    .expect(401);
  vi.unstubAllEnvs();
});

import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";

import { sessionPayloadSchema, procedurePayloadSchema } from "@/lib/api/responses";
import { API_CONTRACT_VERSION } from "@/lib/api/contract";
import { sessionStore } from "@/lib/store";
import { createApp } from "@/server";

const app = createApp();

async function createSession() {
  const response = await request(app)
    .post("/api/sessions")
    .send({ complaint: "Hard starting when cold" })
    .expect(201);
  return {
    id: response.body.session.id as string,
    token: response.body.sessionAccessToken as string,
    response,
  };
}

describe("HTTP API boundaries", () => {
  beforeEach(async () => {
    await sessionStore.clear();
  });

  it("returns a private token once and requires it for session access", async () => {
    const created = await createSession();
    const guest = created.response.body;
    expect(sessionPayloadSchema.parse(guest)).toStrictEqual(guest);
    expect(guest).not.toHaveProperty("accountCase");
    expect(sessionPayloadSchema.safeParse({ ...guest, accountCase: true }).success).toBe(false);
    expect(created.response.body.contractVersion).toBe(API_CONTRACT_VERSION);
    expect(created.token).toMatch(/^[A-Za-z0-9_-]{40,}$/);

    await request(app).get(`/api/sessions/${created.id}`).expect(404);

    const authorized = await request(app)
      .get(`/api/sessions/${created.id}`)
      .set("authorization", `Bearer ${created.token}`)
      .expect(200);
    expect(sessionPayloadSchema.parse(authorized.body)).toStrictEqual(authorized.body);
    expect(authorized.body).not.toHaveProperty("sessionAccessToken");
    expect(authorized.body).not.toHaveProperty("accountCase");
    expect(authorized.body.session).not.toHaveProperty("outcome");
    expect(authorized.body.update).not.toHaveProperty("explanation");
    expect(sessionPayloadSchema.safeParse({
      ...authorized.body,
      update: { ...authorized.body.update, specificationLocked: "false" },
    }).success).toBe(false);
  });

  it("enforces the supported vehicle scope at the API boundary", async () => {
    const created = await createSession();
    const auth = { authorization: `Bearer ${created.token}` };

    await request(app)
      .patch(`/api/sessions/${created.id}/vehicle`)
      .set(auth)
      .send({ manufacturer: "Nissan" })
      .expect(422)
      .expect(({ body }) =>
        expect(body.error.code).toBe("unsupported_vehicle"),
      );

    await request(app)
      .patch(`/api/sessions/${created.id}/vehicle`)
      .set(auth)
      .send({ series: "100" })
      .expect(422)
      .expect(({ body }) => expect(body.error.code).toBe("invalid_request"));
  });

  it("stores frame family separately from exact vehicle identification", async () => {
    const { id, token } = await createSession();
    const patch = (frameFamily: string) =>
      request(app)
        .patch(`/api/sessions/${id}/vehicle`)
        .set("authorization", `Bearer ${token}`)
        .send({ series: "80", frameFamily });
    await patch("HDJ81V").expect(422);
    const result = await patch("HDJ81").expect(200);
    const { vehicle } = result.body.session;
    expect(vehicle.frameFamily).toBe("HDJ81");
    expect(vehicle.modelCode).toBeUndefined();
    expect(vehicle.chassisCode).toBeUndefined();
    expect(vehicle.engineCode).toBe("unknown");
  });

  it("rejects out-of-sequence answers and unknown workflow identifiers", async () => {
    const created = await createSession();
    const auth = { authorization: `Bearer ${created.token}` };

    await request(app)
      .post(`/api/sessions/${created.id}/answers`)
      .set(auth)
      .send({ questionId: "smoke-color", value: "white" })
      .expect(409)
      .expect(({ body }) => expect(body.error.code).toBe("answer_not_current"));

    await request(app)
      .post(`/api/sessions/${created.id}/answers`)
      .set(auth)
      .send({ questionId: "complaint-category", value: "hard-start" })
      .expect(200);

    await request(app)
      .post(`/api/sessions/${created.id}/steps`)
      .set(auth)
      .send({ stepId: "made-up-step", completed: true })
      .expect(422);

    await request(app)
      .post(`/api/sessions/${created.id}/outcome`)
      .set(auth)
      .send({ resolved: "no", performedTestIds: ["made-up-test"] })
      .expect(422);
  });

  it("describes metadata-only media honestly and rejects implied model transport", async () => {
    const created = await createSession();
    const endpoint = `/api/sessions/${created.id}/evidence`;
    const auth = { authorization: `Bearer ${created.token}` };

    await request(app)
      .post(endpoint)
      .set(auth)
      .send({
        type: "photo",
        fileName: "engine.jpg",
        mimeType: "image/jpeg",
        sizeBytes: 1024,
        allowModelAnalysis: true,
      })
      .expect(409)
      .expect(({ body }) =>
        expect(body.error.code).toBe("media_transport_not_configured"),
      );

    const saved = await request(app)
      .post(endpoint)
      .set(auth)
      .send({
        type: "photo",
        fileName: "engine.jpg",
        mimeType: "image/jpeg",
        sizeBytes: 1024,
      })
      .expect(200);
    expect(saved.body.session.evidence[0].machineObservation).toBeUndefined();
    expect(saved.body.session.evidence[0].observationLimit).toMatch(
      /not uploaded/i,
    );
  });

  it("protects session-scoped procedure state", async () => {
    const created = await createSession();
    const path = `/api/procedures/proc-injection-pump-timing?sessionId=${created.id}`;
    await request(app).get(path).expect(404);
    await request(app)
      .get(path)
      .set("authorization", `Bearer ${created.token}`)
      .expect(200)
      .expect(({ body }) =>
        expect(body.contractVersion).toBe(API_CONTRACT_VERSION),
      );
  });

  it("publishes only an inactive, reviewable forum-source registry", async () => {
    const response = await request(app)
      .get("/api/ingestion/forum/sources")
      .expect(200);
    expect(response.body.sources.length).toBeGreaterThan(0);
    expect(
      response.body.sources.every(
        (source: { active: boolean }) => !source.active,
      ),
    ).toBe(true);
  });
});

it("keeps case history private, preserves recurrence and isolates new cases", async () => {
  const { id, token, response } = await createSession();
  const root = "/api/sessions/" + id;
  const auth = { authorization: "Bearer " + token };
  const action = {
    id: crypto.randomUUID(),
    kind: "Repair",
    note: "Filter replaced",
    target: "filter.can",
    odometerKm: 230000,
    occurredAt: new Date().toISOString(),
  };
  for (const path of ["actions", "cases"])
    await request(app)
      .post(root + "/" + path)
      .send(action)
      .expect(404);
  for (let i = 0; i < 2; i++)
    await request(app)
      .post(root + "/actions")
      .set(auth)
      .send(action)
      .expect(200)
      .expect(({ body }) => expect(body.session.actions).toHaveLength(1));
  await request(app)
    .post(root + "/actions")
    .set(auth)
    .send({ ...action, note: "different" })
    .expect(409);
  await request(app)
    .post(root + "/actions")
    .set(auth)
    .send({ ...action, note: " " })
    .expect(422);
  for (const target of ["__proto__", "pump.bogus", "injectors.nozzle.extra"])
    await request(app)
      .post(root + "/actions")
      .set(auth)
      .send({ ...action, id: crypto.randomUUID(), target })
      .expect(422);
  await request(app)
    .post(root + "/actions")
    .set(auth)
    .send({ ...action, target: "pump" })
    .expect(409);
  const read = await request(app).get(root).set(auth).expect(200);
  expect(read.body.session.actions[0].target).toBe("filter.can");
  for (const resolved of ["yes", "no"])
    await request(app)
      .post(root + "/outcome")
      .set(auth)
      .send({ resolved })
      .expect(200);
  const saved = await request(app).get(root).set(auth).expect(200);
  expect(saved.body.session.previousOutcomes[0].resolved).toBe("yes");
  expect(saved.body.session.outcome.resolved).toBe("no");
  const next = await request(app)
    .post(root + "/cases")
    .set(auth)
    .send({ complaint: "Cold again" })
    .expect(201);
  expect(next.body.session.vehicle).toEqual(response.body.session.vehicle);
  expect(next.body.session.actions).toBeUndefined();
  expect(next.body.session.outcome).toBeUndefined();
  await request(app)
    .get("/api/sessions/" + next.body.session.id)
    .set(auth)
    .expect(404);
});

it("scopes the context endpoint to a session and abstains with no reviewed topics", async () => {
  const { id, token } = await createSession();
  const url = "/api/sessions/" + id + "/knowledge";
  await request(app).get(url).expect(404);
  await request(app)
    .get(url)
    .set("authorization", "Bearer " + token)
    .expect(200, { use: "context-only", edges: [] });
});

it("keeps starting checks in their vehicle and branch, preserves observations and reopens the interview only after recheck", async () => {
  const { id, token } = await createSession(),
    auth = { authorization: "Bearer " + token },
    root = "/api/sessions/" + id;
  const answer = (questionId: string, value: string) =>
    request(app)
      .post(root + "/answers")
      .set(auth)
      .send({ questionId, value });
  const first = await answer("complaint-category", "wont-start").expect(200);
  expect(first.body.update.guide).toBeUndefined();
  await request(app)
    .patch(root + "/vehicle")
    .set(auth)
    .send({ series: "80", engineCode: "1HD-T" })
    .expect(200);
  const unsure = await answer("cranking-speed", "unknown").expect(200);
  expect(unsure.body.update.hypotheses).toEqual([]);
  expect(unsure.body.update.guide.steps).toHaveLength(3);
  const stop = await answer("cranking-speed", "no-crank").expect(200);
  const plan = stop.body.update.guide;
  expect(plan.steps.map((s: { check: string }) => s.check)).toContain(
    "returnPath",
  );
  expect(stop.body.update.hypotheses).toEqual([]);
  const item = {
    id: crypto.randomUUID(),
    kind: "Inspection",
    target: "earth.strap",
    note: "Ground connection needs review",
    occurredAt: new Date().toISOString(),
    inspection: { flow: plan.id, check: "returnPath", state: "concern" },
  };
  const save = (body: object) =>
    request(app)
      .post(root + "/actions")
      .set(auth)
      .send(body);
  await save({ ...item, target: "pump.solenoid" }).expect(422);
  await save(item).expect(200);
  await save({
    ...item,
    inspection: { ...item.inspection, state: "clear" },
  }).expect(409);
  await save(item).expect(200);
  const next = await answer("cranking-speed", "normal").expect(200);
  expect(next.body.update.guide.steps[0].target).toBe("filter.primer");
  expect(next.body.session.actions[1].inspection.state).toBe("concern");
  expect(next.body.update.nextQuestion.id).toBe("does-it-start");
  await save({ ...item, id: crypto.randomUUID() }).expect(422);
  await save({
    ...item,
    id: crypto.randomUUID(),
    target: "injectors.bolt",
    inspection: { flow: "visual", check: "condition", state: "concern" },
  }).expect(200);
  await save({
    ...item,
    id: crypto.randomUUID(),
    inspection: { flow: "visual", check: "prime", state: "concern" },
  }).expect(422);
  await answer("cranking-speed", "no-crank").expect(409);
});

it("resumes a linked procedure, rejects locked or skipped steps and limits 3D to the mapped engine", async () => {
  const { id, token } = await createSession();
  const root = "/api/sessions/" + id,
    auth = { authorization: "Bearer " + token };
  const patch = (body: object) =>
    request(app)
      .patch(root + "/vehicle")
      .set(auth)
      .send(body)
      .expect(200);
  const toggle = (stepId: string, completed = true) =>
    request(app)
      .post(root + "/steps")
      .set(auth)
      .send({ stepId, completed });
  const first = "step-1-prepare";
  const bare = await patch({
    series: "80",
    engineCode: "1HD-T",
    manufacturer: "Toyota",
    modelName: "Land Cruiser",
  });
  expect(bare.body.update.repairs[0].blocked).toMatch(/vehicle details/);
  expect(
    bare.body.update.hypotheses.some((h: { location?: unknown }) => h.location),
  ).toBe(true);
  await toggle(first).expect(409);
  const ready = await patch({
    modelCode: "HDJ80",
    productionYear: 1992,
    market: "Japan",
    pumpModel: "fixture",
    acsdConfiguration: "present",
  });
  expect(ready.body.update.repairs[0].blocked).toBeUndefined();
  expect(
    ready.body.update.hypotheses.every(
      (h: { location?: unknown }) => h.location,
    ),
  ).toBe(true);
  await toggle("step-3-access").expect(409);
  const saved = await toggle(first).expect(200);
  expect(sessionPayloadSchema.parse(saved.body)).toStrictEqual(saved.body);
  const scoped = await request(app)
    .get("/api/procedures/proc-injection-pump-timing?sessionId=" + id)
    .set(auth)
    .expect(200);
  const payload = procedurePayloadSchema.parse(scoped.body);
  expect(payload).toStrictEqual(scoped.body);
  expect(payload.completedStepIds).toEqual([first]);
  expect(payload.specificationLocked).toBe(saved.body.update.specificationLocked);
  expect(payload.safetyGates).toEqual(saved.body.update.safetyGates);
  expect(payload.procedure.steps.some(step => step.location)).toBe(true);
  expect(payload.citations.length).toBeGreaterThan(0);
  expect(procedurePayloadSchema.safeParse({ ...payload, completedStepIds: undefined }).success).toBe(false);
  expect(procedurePayloadSchema.safeParse({ ...payload, safetyGates: [{}] }).success).toBe(false);
  expect(procedurePayloadSchema.safeParse({ ...payload, citations: [{ id: "incomplete" }] }).success).toBe(false);
  expect(saved.body.update.repairs[0]).toMatchObject({
    current: "step-2-resolve-spec",
    completed: 1,
    blocked: expect.stringMatching(/locked/i),
  });
  expect(saved.body.session.actions.at(-1).target).toBe("pump.body");
  await toggle("step-2-resolve-spec").expect(409);
  await toggle("step-8-validate").expect(409);
  const reopened = await toggle(first, false).expect(200);
  expect(reopened.body.session.completedStepIds).toEqual([]);
  expect(reopened.body.update.repairs[0].current).toBe(first);
  const other = await patch({ engineCode: "1HZ" });
  expect(
    other.body.update.hypotheses.every(
      (h: { location?: unknown }) => !h.location,
    ),
  ).toBe(true);
  const view = await request(app)
    .get("/api/procedures/proc-injection-pump-timing?sessionId=" + id)
    .set(auth)
    .expect(200);
  expect(procedurePayloadSchema.parse(view.body)).toStrictEqual(view.body);
  for (const step of view.body.procedure.steps) expect(step).not.toHaveProperty("location");
  const publicView = await request(app).get("/api/procedures/proc-injection-pump-timing").expect(200);
  expect(procedurePayloadSchema.parse(publicView.body)).toMatchObject({
    specificationLocked: true, safetyGates: [], completedStepIds: [],
  });
});

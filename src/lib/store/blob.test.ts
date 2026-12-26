import { beforeEach, expect, it, vi } from "vitest";
import {
  BlobSessionStore,
  createId,
  createSessionAccess,
  newSession,
} from "./index";

const storage = vi.hoisted(() => ({
  get: vi.fn(),
  put: vi.fn(),
  del: vi.fn(),
}));
vi.mock("@vercel/blob", () => storage);
beforeEach(() => vi.resetAllMocks());

it("uses private, uncached storage and validates a separate per-case bearer after a cold start", async () => {
  const original = new BlobSessionStore();
  const access = createSessionAccess();
  const session = newSession(createId("ses"), "Smoke");
  await original.create(session, access.tokenHash);
  const [path, body, options] = storage.put.mock.calls[0];
  expect(path).toBe("cases/v1/" + session.id + ".json");
  expect(body).not.toContain(access.accessToken);
  expect(options).toMatchObject({
    access: "private",
    allowOverwrite: false,
    addRandomSuffix: false,
  });
  const fresh = new BlobSessionStore();
  storage.get.mockImplementation(async () => ({
    statusCode: 200,
    stream: new Response(body).body,
    blob: { etag: "rev1" },
  }));
  expect(await fresh.authorize(session.id, undefined)).toBeUndefined();
  expect(await fresh.authorize("../other", access.accessToken)).toBeUndefined();
  expect(storage.get).not.toHaveBeenCalled();
  expect(
    await fresh.authorize(session.id, createSessionAccess().accessToken),
  ).toBeUndefined();
  expect(await fresh.authorize(session.id, access.accessToken)).toEqual(
    session,
  );
  expect(storage.get).toHaveBeenCalledWith(path, {
    access: "private",
    useCache: false,
    headers: { "Accept-Encoding": "identity" },
  });
  await fresh.update(session.id, (s) => ({ ...s, complaint: "Changed" }));
  expect(storage.put.mock.calls[1][2]).toMatchObject({
    access: "private",
    ifMatch: "rev1",
  });
  expect(JSON.parse(storage.put.mock.calls[1][1]).session.complaint).toBe(
    "Changed",
  );
  await fresh.delete(session.id);
  expect(storage.del).toHaveBeenCalledWith(path, { ifMatch: "rev1" });
  await expect(fresh.clear()).rejects.toThrow("bulk_case_deletion_disabled");
});

it("does not return another case or fall back to a transient copy during an outage", async () => {
  const access = createSessionAccess();
  const session = newSession(createId("ses"), "Test");
  const store = new BlobSessionStore();
  storage.get.mockResolvedValueOnce({
    statusCode: 200,
    stream: new Response(
      JSON.stringify({ session, tokenHash: access.tokenHash }),
    ).body,
    blob: { etag: "rev2" },
  });
  await expect(
    store.authorize(createId("ses"), access.accessToken),
  ).rejects.toThrow("invalid_case_record");
  storage.put.mockRejectedValueOnce(new Error("not available"));
  await expect(store.create(session, access.tokenHash)).rejects.toThrow(
    "not available",
  );
  expect(await store.get(session.id)).toBeUndefined();
});

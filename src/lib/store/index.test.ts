import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { createSessionAccess, FileSessionStore, newSession } from "./index";

const temporaryDirectories: string[] = [];

afterEach(async () => {
  await Promise.all(
    temporaryDirectories
      .splice(0)
      .map((directory) => rm(directory, { recursive: true, force: true })),
  );
});

describe("FileSessionStore", () => {
  it("survives a restart without persisting the bearer token", async () => {
    const directory = await mkdtemp(
      path.join(tmpdir(), "cruiser-session-store-"),
    );
    temporaryDirectories.push(directory);
    const filePath = path.join(directory, "sessions.json");
    const first = new FileSessionStore(filePath);
    await first.load();

    const access = createSessionAccess();
    const session = newSession("ses-persistence-test", "Hard cold start");
    await first.create(session, access.tokenHash);

    const serialized = await readFile(filePath, "utf8");
    expect(serialized).not.toContain(access.accessToken);

    const restarted = new FileSessionStore(filePath);
    await restarted.load();
    expect(
      await restarted.authorize(session.id, access.accessToken),
    ).toMatchObject({
      id: session.id,
      complaint: session.complaint,
    });
    expect(
      await restarted.authorize(session.id, "wrong-token"),
    ).toBeUndefined();
  });
});

it("restores action timestamps, mileage and past outcomes across restarts", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "cruiser-history-"));
  temporaryDirectories.push(directory);
  const file = path.join(directory, "sessions.json");
  const store = new FileSessionStore(file);
  const access = createSessionAccess();
  const session = newSession("case-history", "Cold start");
  await store.create(session, access.tokenHash);
  const saved = await store.update(session.id, (current) => ({
    ...current,
    actions: [
      {
        id: crypto.randomUUID(),
        kind: "Repair",
        note: "Filter changed",
        odometerKm: 245000,
        recordedAt: session.createdAt,
        occurredAt: session.createdAt,
      },
    ],
    previousOutcomes: [
      { recordedAt: session.createdAt, resolved: "yes", performedTestIds: [] },
    ],
    outcome: {
      recordedAt: new Date().toISOString(),
      resolved: "no",
      performedTestIds: [],
      notes: "Recurred next morning",
    },
  }));
  const reopened = new FileSessionStore(file);
  await reopened.load();
  expect(await reopened.authorize(session.id, access.accessToken)).toEqual(
    saved,
  );
});

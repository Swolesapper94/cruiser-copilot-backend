import { expect, it } from "vitest";
import {
  reviewHistory,
  reviewFacts,
  validEvent,
  validReviews,
  type Facts,
} from "./recalls";
const facts: Facts = {
  truck: "fixture",
  issuer: "Fictional test authority",
  market: "JP",
  campaign: "FICTIONAL-A",
  reviewer: "Test",
  basis: "Sample lookup",
  issued: "2025-01-01",
  finding: "open",
  authoritative: true,
  exact: true,
  covered: true,
};
const row = (id: string, patch: Partial<Facts> = {}) => ({
  id,
  kind: "recall",
  title: "Test review",
  date: "2025-02-04",
  source: "Synthetic document",
  targets: [],
  recall: { ...facts, ...patch },
});
const open = row("open"),
  negative = row("negative", { finding: "negative" }),
  remedy = row("done", {
    finding: "remedy",
    remedies: "open",
    completion: "Synthetic job card",
  });
const truck = (...entries: ReturnType<typeof row>[]) => ({
  id: "fixture",
  market: "Japan",
  entries,
});
it("limits a negative to its source and keeps observations and conflicts visible", () => {
  const state = (...entries: ReturnType<typeof row>[]) =>
    reviewHistory(truck(...entries)).state;
  expect(state()).toBe("Not checked");
  expect(state(open)).toBe("Confirmed open");
  expect(state(negative)).toMatch(/scope only/);
  expect(state(negative, open)).toBe("Conflicting reports");
  expect(state(row("a", { finding: "potential", covered: false }))).toBe(
    "Potential match",
  );
  expect(state(row("b", { finding: "potential", market: "US" }))).toMatch(
    /market/,
  );
  expect(reviewHistory({ ...truck(open), market: undefined }).state).toMatch(
    /market/,
  );
  const correction = row("x", { supersedes: "negative" });
  expect(validReviews(truck(correction, negative))).toBe(true);
  expect(state(correction, negative)).toBe("Confirmed open");
  expect(reviewHistory(truck(correction, negative)).rows[1].prior).toBe(true);
});
it("requires authority, exact match and dated coverage to make a definitive finding", () => {
  for (const e of [open, negative]) {
    expect(validEvent(e)).toBe(true);
    for (const patch of [
      { exact: false },
      { covered: false },
      { market: "AU" },
      { authoritative: false },
      { issued: "2025-03-01" },
    ])
      expect(validEvent({ ...e, recall: { ...e.recall, ...patch } })).toBe(
        false,
      );
  }
  expect(validEvent({ ...open, kind: "service" })).toBe(false);
  expect(validEvent(row("miss", { campaign: undefined }))).toBe(false);
  expect(reviewFacts.safeParse({ ...facts, unknown: true }).success).toBe(
    false,
  );
  expect(
    reviewFacts.safeParse({ ...facts, basis: "HDJ81-000000" }).success,
  ).toBe(false);
});
it("requires a prior open campaign on this truck and a dated completion reference", () => {
  expect(validReviews(truck(remedy, open))).toBe(true);
  expect(reviewHistory(truck(remedy, open)).state).toBe("Remedy documented");
  expect(
    validEvent(row("done", { ...remedy.recall, completion: undefined })),
  ).toBe(false);
  for (const invalid of [
    truck(remedy),
    truck(open, remedy),
    truck(remedy, negative),
    truck(row("oops"), open),
    truck(
      { ...remedy, recall: { ...remedy.recall, issued: "2024-01-01" } },
      open,
    ),
    truck(row("wrong", { ...remedy.recall, campaign: "FICTIONAL-B" }), open),
    truck(row("wrong", { ...remedy.recall, issuer: "Other" }), open),
    { ...truck(open), id: "other" },
  ])
    expect(validReviews(invalid)).toBe(false);
});

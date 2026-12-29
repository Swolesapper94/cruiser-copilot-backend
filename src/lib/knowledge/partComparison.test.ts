import { describe, it, expect } from "vitest";
import {
  estimateVisit,
  pinVisit,
  compareVisit,
  customerDraft,
} from "./estimate";
import {
  estimateExample,
  exampleWork,
  exampleDay as day,
} from "./estimateExample";
import { confirmPart, previewPart, previewRevision } from "./partComparison";
import { packetSchema } from "./sourcing";

const fixture = (both = false) =>
  estimateExample(
    { ...exampleWork, holders: both ? [2, 5] : [2] },
    "exercise",
    true,
  );
const site = "filter.can@filter head",
  oem = { site, part: "oem" },
  c5 = "injectors.holder@C5";
describe("intentional, position-scoped product changes", () => {
  it("keeps each training position's alternative links on its own application", () => {
    const { packet } = fixture(true);
    const seal = packet.applications.find((a) => a.target === "filter.ring")!;
    const element = packet.applications.find((a) => a.target === "filter.can")!;
    expect(seal.links).toEqual([]);
    expect(element.links.map((link) => link.to)).toEqual(["oem", "drop-in", "proposal"]);
    for (const app of packet.applications) {
      expect(app.links.every((link) => link.from === app.part)).toBe(true);
    }
  });

  it("uses one root and groups two supplier offers without rewriting either visit", () => {
    const v = fixture(),
      pin = pinVisit(v, 1, day),
      saved = structuredClone(v);
    const p = previewPart(v, v, oem, day)!;
    expect(p.line?.candidates).toHaveLength(2);
    expect(p.site.fit.options).toHaveLength(4);
    expect(p.site.included).toEqual(["Element gasket"]);
    expect(p.summary).toMatchObject({
      total: 25200,
      charge: 21000,
      parts: 4200,
      units: 18,
      landed: 2400,
    });
    expect(p.delta).toEqual({ total: 600, minutes: 0, parts: 600, charge: 0 });
    const upgrade = previewPart(v, v, { site, part: "drop-in" }, day)!;
    expect(upgrade.summary.total).toBe(25800);
    expect(upgrade.delta?.total).toBe(1200);
    const alt = previewPart(v, v, { ...oem, offer: "oem-backorder" }, day)!;
    expect(alt.summary).toMatchObject({
      total: 25200,
      available: false,
      landed: 3000,
    });
    expect(alt.draft.deliveries).toHaveLength(2);
    expect(v).toEqual(saved);
    const applied = {
      ...v,
      selection: confirmPart(
        v,
        v,
        oem,
        day,
        previewRevision(v, v, day),
        false,
      )!,
    };
    expect(estimateVisit(applied, day).summary.total).toBe(25200);
    expect(
      compareVisit(pin, p.summary, day, applied).conflicts.length,
    ).toBeGreaterThan(0);
    expect(
      confirmPart(
        applied,
        applied,
        oem,
        day,
        previewRevision(applied, applied, day),
        false,
      ),
    ).toBeUndefined();
    expect(compareVisit(pin, estimateVisit(v, day).summary, day, v).valid).toBe(
      true,
    );
    expect(pin.summary.total).toBe(24600);
    const cleared = confirmPart(
      applied,
      applied,
      { site, part: "" },
      day,
      previewRevision(applied, applied, day),
      false,
    )!;
    expect(cleared.offers).toEqual(applied.selection.offers);
    expect(
      estimateVisit({ ...applied, selection: cleared }, day).summary,
    ).toMatchObject({ total: null, units: 18 });
    expect(JSON.stringify(customerDraft(p.summary, "B", 1, day))).not.toContain(
      "Example supplier",
    );
  });
  it("withholds blocked upgrades and never infers time or identity from an alternative", () => {
    const v = fixture(),
      pick = { site, part: "proposal" };
    expect(previewPart(v, v, pick, day)?.blocked).toContain("Adapter contents");
    expect(
      confirmPart(v, v, pick, day, previewRevision(v, v, day), false),
    ).toBeUndefined();
    const app = v.packet.applications.find((a) => a.target === "filter.can")!;
    delete app.installations;
    const p = v.packet.parts.find((p) => p.id === "oem")!;
    delete p.origin;
    delete p.purpose;
    expect(packetSchema.safeParse(v.packet).success).toBe(true);
    const choice = previewPart(v, v, oem, day)!;
    expect(choice.site.fit.selected).toBe("oem");
    expect(choice.summary.total).toBeNull();
    expect(choice.installation).toMatch(/labor/);
    expect(previewPart(v, v, { site, part: "drop-in" }, day)?.blocked).toMatch(
      /labor/,
    );
    expect(
      packetSchema.safeParse({
        ...v.packet,
        parts: v.packet.parts.map((x) => ({
          ...x,
          origin: { kind: "oe", authority: "supplier" },
        })),
      }).success,
    ).toBe(false);
  });
  it("keeps the correct purchasing position when proposing C5, and rechecks C5 hardware only", () => {
    const a = fixture(),
      v = fixture(true);
    const c = previewPart(
      a,
      v,
      { site: c5, part: v.selection.choices![c5] },
      day,
    )!;
    expect(c.summary).toMatchObject({ total: 28200, savedMinutes: 60 });
    expect(c.delta).toMatchObject({ minutes: 15, charge: 3000, total: 3600 });
    const alt = previewPart(v, v, { site: c5, part: "oe-holder" }, day)!;
    expect(alt.summary.total).toBeNull();
    expect(
      alt.summary.errors.filter((e) => e.reason.includes("C5")),
    ).toHaveLength(3);
    expect(alt.summary.errors.some((e) => e.reason.includes("C2"))).toBe(false);
    expect(alt.selection.choices!["injectors.holder@C2"]).toBe(
      v.selection.choices!["injectors.holder@C2"],
    );
    expect(
      previewPart(v, v, { site: "injectors.holder@5", part: "oe-holder" }, day),
    ).toBeUndefined();
    expect(previewPart(a, v, oem, day)).toBeUndefined();
  });
  it("requires explicit consent for a shared offer, including other cylinders", () => {
    const v = fixture(true);
    v.selection.choices!["injectors.holder@C2"] = "oe-holder";
    v.packet.offers.push({
      ...v.packet.offers.find((o) => o.id === "oe-holder")!,
      id: "new",
      sku: "B",
    });
    const pick = { site: c5, part: "oe-holder", offer: "new" };
    expect(previewPart(v, v, pick, day)?.changedSites).toEqual([
      "injectors.holder@C2",
    ]);
    const revision = previewRevision(v, v, day);
    expect(confirmPart(v, v, pick, day, revision, false)).toBeUndefined();
    expect(
      confirmPart(v, v, pick, day, revision, true)?.offers?.["oe-holder"],
    ).toBe("new");
  });
  it("rechecks issue date, edited offer, changed scope, packet, labor and currency", () => {
    const v = fixture(),
      rev = previewRevision(v, v, day);
    expect(confirmPart(v, v, oem, "2026-02-01", rev, false)).toBeUndefined();
    const o = v.packet.offers.find((o) => o.id === "oem")!;
    o.validThrough = day;
    expect(previewPart(v, v, oem, "2026-01-15")?.blocked).toMatch(/Stale/);
    expect(confirmPart(v, v, oem, day, rev, false)).toBeUndefined();
    expect(
      previewPart(v, v, { ...oem, offer: "drop-in" }, day),
    ).toBeUndefined();
    expect(previewPart(v, fixture(true), oem, day)).toBeUndefined();
    o.currency = "EUR";
    expect(previewPart(v, v, oem, day)?.delta).toBeNull();
    const w = fixture();
    w.book.times = [];
    expect(previewPart(w, w, oem, day)?.delta).toBeNull();
    w.context.sites = { [site]: { installed: "UNKNOWN" } };
    expect(previewPart(w, w, oem, day)).toBeUndefined();
  });
  it("rebuilds kit coverage, pack demand and availability for each candidate", () => {
    const v = fixture();
    const o = v.packet.offers.find((o) => o.id === "oem")!;
    o.available = 0;
    expect(previewPart(v, v, oem, day)!.line?.selected?.availability).toBe(
      "Insufficient stock",
    );
    o.pack = 3;
    expect(previewPart(v, v, oem, day)!.line?.selected?.spare).toBe(2);
    v.packet.parts.push({ ...v.packet.parts[0], id: "kit", number: "KIT" });
    v.packet.kits.push({
      part: "kit",
      contents: [{ part: "oem", quantity: 1 }],
      authority: "manufacturer",
      source: "Training",
    });
    v.selection.kits = { kit: 1 };
    const k = previewPart(v, v, oem, day)!;
    expect(k.site.coveredBy).toBe("kit");
    expect(k.line?.loose).toBe(0);
    expect(
      k.summary.lines.filter((l) => l.ids.includes(site)).map((l) => l.part.id),
    ).toEqual(["kit"]);
    expect(k.delta).toBeNull();
  });
});

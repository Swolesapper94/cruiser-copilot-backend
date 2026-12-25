import { expect, it } from "vitest";
import request from "supertest";
import { createApp } from "@/server";
import { pumpListing } from "./pump-catalogue";
import { injectionPump } from "./pump";

it("serves a closed navigable 1HD-T reference graph with manual locators", async () => {
  const response = await request(createApp())
    .get("/api/assemblies/1hd-t/injection-pump")
    .expect(200);
  expect(response.body).toEqual(injectionPump);
  expect(injectionPump.status).toBe("reference-only");
  const nodes = injectionPump.components;
  const ids = new Set(nodes.map((n) => n.id));
  expect(ids.size).toBe(12);
  for (const node of nodes) {
    expect(node.sources.length).toBeGreaterThan(0);
    for (const link of node.links)
      expect(ids.has(link.target as typeof node.id)).toBe(true);
    expect(node.topics.length).toBeGreaterThan(0);
  }
  expect(nodes.find((n) => n.id === "delivery")?.sources).toContainEqual({
    printedPage: "FU-41",
    pdfPage: 180,
  });
  expect(nodes.find((n) => n.id === "timer")?.topics[0].testIds).toContain(
    "measure-plunger-stroke",
  );
  expect(nodes.find((n) => n.id === "solenoid")?.topics[0].testIds).toEqual([]);
  await request(createApp())
    .get("/api/assemblies/1hd-ft/injection-pump")
    .expect(404);
});

it("limits Japanese catalogue leads by model suffix and production interval", () => {
  const auto = "HDJ81V-RNPEX";
  const manual = "HDJ81V-RNMEX";
  expect(pumpListing(auto, "1992-07")).toMatchObject({
    from: "1990-01",
    to: "1992-07",
    number: null,
  });
  expect(pumpListing(auto, "1992-08")?.source).toContain("RNPEX_2202.3.html");
  expect(
    pumpListing(auto, "1992-08", { [auto + "/1992-08"]: "fixture" })?.number,
  ).toBe("fixture");
  expect(pumpListing(manual, "1991-03")?.from).toBe("1990-01");
  expect(pumpListing(manual, "1991-04")?.from).toBe("1991-04");
  expect(pumpListing(manual, "1992-08")?.source).toContain("RNMEX_2202.3.html");
  expect(pumpListing("HDJ81V-RNPGX", "1992-07")).toBeNull();
  expect(pumpListing(auto, "1995-01")).toBeNull();
  expect(pumpListing(auto, "1992-13")).toBeNull();
  expect(pumpListing("HDJ81V-RNPEW", "1995-01")).toBeNull();
  expect(pumpListing("HDJ81V", "1992-07")).toBeNull();
});

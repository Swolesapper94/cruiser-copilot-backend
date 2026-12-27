import { expect, it } from "vitest";
import { fuelGraph } from "./fuel";
import { vehicleGraph } from "./vehicle";
import { planService, type ServiceInput } from "./servicePlan";

it("keeps holder positions, return faces, filter seals and closures distinct", () => {
  const example = planService({holders:[5,2,2], filter:true, transfer:"yes"});
  expect(example.selected).toEqual([2,5]);
  const count = (name: string) => example.slots.filter((s) => s.target === name).length;
  for (const id of ["holder","seat","seal","clamp","washer","bolt"])
    expect(count("injectors." + id)).toBe(2);
  expect(count("pipes.leakage")).toBe(1);
  expect(count("pipes.bolts")).toBe(6);
  expect(count("pipes.washers")).toBe(12);
  expect(count("pipes.unions")).toBe(6);
  expect(count("filter.can")).toBe(1);
  expect(count("filter.media") + count("filter.gasket")).toBe(0);
  expect(example.slots.find((s) => s.target === "filter.ring")?.rule).toBe("Renew");
  expect(example.slots.find((s) => s.target === "filter.drainRing")?.rule).toBe("Inspect only");
  expect(example.tasks.filter((t) => t.id.endsWith("-test"))).toHaveLength(2);
  expect(example.tasks.find((t) => t.id === "holder-close")?.parents)
    .toEqual(["injectors.holder@2","injectors.holder@5"]);
  expect(example.tasks.some((t) => t.targets.includes("injectors.nut"))).toBe(false);
  expect(example.slots.every((s) => s.owners.length === 1)).toBe(true);
});

it("expands each subset of the six holders independently within one opening", () => {
  for (let n=0; n<64; ++n) {
    const holders = [1,2,3,4,5,6].filter((c) => n & (1 << (c-1)));
    const plan = planService({holders, pump:"replace"});
    const ends = plan.slots.filter((s) => s.target === "pipes.unions");
    expect(ends).toHaveLength(12);
    expect(ends.filter((s) => s.owners.length === 2)).toHaveLength(n ? 6 : 0);
    expect(plan.slots.filter((s) => s.target === "injectors.holder")).toHaveLength(holders.length);
    expect(plan.slots.filter((s) => s.target === "pipes.washers")).toHaveLength(n ? 12 : 0);
    expect(new Set(plan.slots.map((s) => s.id)).size).toBe(plan.slots.length);
  }
});

it("preserves the graph and evidence for every review task", () => {
  const plan = planService({ holders:[1,6], filter:true, head:"heated", transfer:"yes",
    pump:"both", acsd:"yes", radiator:true, intercooler:true });
  const seen = new Set<string>();
  for (const t of plan.tasks) {
    expect(t.parents.every((p) => seen.has(p))).toBe(true);
    expect(t.sources.length).toBeGreaterThan(0);
    expect(t.targets.every((key) => Object.hasOwn(vehicleGraph.links,key))).toBe(true);
    const op = vehicleGraph.serviceOperations[t.family];
    expect(Object.hasOwn(vehicleGraph.links,op.target)).toBe(true);
    for (const check of op.checks) expect(Object.hasOwn(fuelGraph.checks,check)).toBe(true);
    seen.add(t.id);
  }
  expect(plan.slots.every((s) => s.owners.every((id) => seen.has(id)) && s.refs.length > 0)).toBe(true);
  expect(plan.tools.find((r) => r.name === "Dial indicator")?.owners).toEqual(["timing-before","timing-after"]);
  expect(plan.tasks.find((r) => r.id === "timing-after")?.parents).toEqual(["pump-mount"]);
  expect(plan.slots.filter((r) => r.target === "pump.head")).toHaveLength(2);
  expect(plan.holds["coolant-overlap"].needs).toBe("mechanic");
  expect(plan.holds.radiator.needs).toBe("documentation");
  expect(plan.proposed).toEqual(["Intercooler"]);
  expect(plan.installed).toBe("Unverified");
  expect(plan.serviceReady).toBe(false);
});

it("rejects unsupported comparisons and withholds unsupported requirements", () => {
  for (const bad of [{holders:[0]},{holders:[7]},{holders:[2.5]},{head:"other"},{pump:"unknown"}])
    expect(() => planService(bad as ServiceInput)).toThrow();
  expect(planService({ filter:true, head:"modified" }).slots).toEqual([]);
  expect(planService({ filter:true, transfer:"no" }).slots.some((s) => s.target === "filter.ring")).toBe(false);
  expect(planService({ filter:true }).slots.find((s) => s.target === "filter.ring")?.rule).toBe("If transferred");
  const cold = planService({ pump:"replace", radiator:true, acsd:"no" });
  expect(cold.holds["coolant-overlap"]).toBeUndefined();
  expect(cold.tasks.some((t) => t.targets.includes("pump.acsd"))).toBe(false);
  expect(planService({radiator:true,intercooler:true}).slots).toHaveLength(0);
});

it("counts the 1HD-T intake joint once across holders and never as a kit", () => {
  for (const holders of [[2],[2,5],[1,2,3,4,5,6]]) {
    const visit = planService({holders, intakePipe:"original", intercooler:true});
    const joint = visit.slots.filter((s)=>s.target==="turbo.intake");
    expect(joint.filter((s)=>s.title==="Intake pipe bolt")).toHaveLength(3);
    expect(joint.filter((s)=>s.kind==="seal")).toHaveLength(1);
    expect(joint.filter((s)=>s.title==="Air hose clamp bolt")).toHaveLength(1);
    expect(joint.every((s)=>s.owners.length===1 && s.owners[0]==="access")).toBe(true);
    expect(visit.holds["intake-overlap"].needs).toBe("mechanic");
    for (const intakePipe of ["unknown","changed"] as const) {
      const review=planService({holders, intakePipe});
      expect(review.slots.some((s)=>s.target==="turbo.intake")).toBe(false);
      expect(review.holds["intake-layout"].needs).toBe("physical");
    }
  }
  expect(planService({intercooler:true,intakePipe:"original"}).slots).toEqual([]);
});

it("reviews radiator and charge path choices without an installation inference", () => {
  for (const coolerRoute of ["unknown","radiator","external","changed"] as const)
    for (const chargeRoute of ["unknown","front","top"] as const) {
      const plan=planService({radiator:true,intercooler:true,coolerRoute,chargeRoute});
      expect(plan.drawings.map((v)=>v.page)).toEqual([21,22,20,64,24,25,27]);
      expect(plan.drawings.every((d)=>plan.sourceIds.includes(d.id))).toBe(true);
      const targets=(id:string)=>plan.tasks.find((t)=>t.id===id)!.targets;
      expect(targets("cooler-route").includes("radiator.tanks")).toBe(coolerRoute!=="external");
      expect(targets("charge-route").includes("grille.frame")).toBe(chargeRoute!=="top");
      expect(targets("charge-route").includes("bonnet.panel")).toBe(chargeRoute!=="front");
      expect(!!plan.holds["front-overlap"]).toBe(chargeRoute!=="top");
      expect(plan.tools.find((t)=>t.name==="Radiator cap tester")?.owners).toEqual(["cap","retention"]);
      expect(plan.slots).toHaveLength(0);
      expect(plan.installed).toBe("Unverified");
      expect(plan.serviceReady).toBe(false);
      for (const family of ["radiator","intercooler"])
        expect(new Set(Object.values(plan.holds).filter((h)=>h.family===family).map((h)=>h.needs)))
          .toEqual(new Set(["physical","documentation","mechanic"]));
    }
  expect(planService({}).drawings).toEqual([]);
  expect(planService({radiator:true,pump:"replace",acsd:"yes"}).materials
    .find((m)=>m.name.startsWith("Coolant"))?.owners).toEqual(["cold","coolant"]);
  for (const bad of [{chargeRoute:"rear"},{coolerRoute:"fixed"},{intakePipe:"1HZ"}])
    expect(()=>planService(bad as ServiceInput)).toThrow();
});

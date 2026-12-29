import { pumpEvidence } from "./pump-evidence";
// Public vocabulary only. A model prefix identifies a family, never a build,
// a particular truck, engine, or any component fitted to it.
export const recordModel = {
  version: "cruiser.record.1",
  pumpEvidence,
  families: [
    {
      series: "80",
      prefix: "HDJ80",
      name: "HDJ80",
      examples: "HDJ80, HDJ80L, HDJ80R",
    },
    { series: "80", prefix: "HDJ81", name: "HDJ81", examples: "HDJ81, HDJ81V" },
  ],
  reference: { engine: "1HD-T", manuals: ["RM172E", "RM184E"] },
  relations: {
    identity: "Identifies",
    factory: "Factory build",
    fitted: "Verified fitted",
    removed: "Removed",
    recall: "Recall review",
    service: "Work recorded",
    observed: "Reported",
    bench: "Bench reading",
    conflict: "Conflicting reports",
    ordered: "Ordered",
    shipped: "Shipped",
    delivered: "Delivered",
    canceled: "Canceled",
    approved: "Approved work",
    photo: "Pictured",
  },
} as const;

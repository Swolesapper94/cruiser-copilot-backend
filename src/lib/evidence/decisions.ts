import { z } from "zod";

export const reviewDecisionSchema = z
  .object({
    revision: z.string().min(1),
    decision: z.enum(["approved", "rejected", "withdrawn"]),
    reviewer: z.string().trim().min(2).max(120),
    note: z.string().trim().min(10).max(4000),
    rights: z
      .object({
        basis: z.enum([
          "licensed",
          "written_permission",
          "owned",
          "public_domain",
        ]),
        reference: z.string().trim().min(10).max(2000),
      })
      .optional(),
    checks: z
      .object({
        provenance: z.literal(true),
        applicability: z.literal(true),
        quotations: z.literal(true),
        flags: z.literal(true),
      })
      .optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.decision === "approved" && (!value.rights || !value.checks)) {
      ctx.addIssue({
        code: "custom",
        message: "Approval requires reuse rights and all four review checks.",
      });
    }
  });

export type ReviewDecision = z.infer<typeof reviewDecisionSchema>;
export type ReviewState = "pending" | ReviewDecision["decision"];
export interface ReviewEvent extends ReviewDecision {
  id: string;
  at: string;
}

export class EvidenceReviewError extends Error {
  constructor(
    readonly code: string,
    readonly status: number = 409,
  ) {
    super(code);
  }
}

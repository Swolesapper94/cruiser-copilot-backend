import { z } from "zod";
import {
  citationSchema,
  diagnosticSessionSchema,
  diagnosticUpdateSchema,
  procedureSchema,
  safetyGateSchema,
} from "@/lib/validation/schemas";
import { API_CONTRACT_VERSION } from "./contract";

// Public JSON envelopes only. Never parse a live reply here: doing so could
// fill defaults or drop extra fields and hide a serializer regression.
const version = z.literal(API_CONTRACT_VERSION);
export const sessionPayloadSchema = z.strictObject({
  contractVersion: version,
  session: diagnosticSessionSchema,
  update: diagnosticUpdateSchema,
  // Only creation replies carry one of these. Reads and mutations omit both.
  accountCase: z.literal(true).optional(),
  sessionAccessToken: z.string().min(1).optional(),
}).refine(p => !(p.accountCase && p.sessionAccessToken));

export const procedurePayloadSchema = z.strictObject({
  contractVersion: version,
  procedure: procedureSchema,
  citations: z.array(citationSchema),
  specificationLocked: z.boolean(),
  safetyGates: z.array(safetyGateSchema),
  completedStepIds: z.array(z.string()),
});

export type SessionPayload = z.output<typeof sessionPayloadSchema>;
export type ProcedurePayload = z.output<typeof procedurePayloadSchema>;

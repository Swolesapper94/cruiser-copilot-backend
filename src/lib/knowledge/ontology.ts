import type { DiagnosticSession } from "@/types";
import { DIAGNOSTIC_TESTS } from "@/lib/diagnostic-policy/tests-catalog";
import type { NormalizedExtraction } from "@/lib/evidence/normalize";
import type { EvidenceCatalog } from "@/lib/evidence/catalog";
import { evaluateApplicability } from "@/lib/retrieval/applicability";
import { toApplicabilityShape } from "@/lib/evidence/retrieval";

// Local vocabulary only. The links to app hypotheses and tests are engineering
// mappings, not factory instructions or evidence that a particular fault exists.
export const topics: Record<
  string,
  { system: string; component: string; hypothesis?: string }
> = {
  "battery-cables": { system: "starting", component: "battery cables" },
  "battery-charge": { system: "starting", component: "battery" },
  starter: { system: "starting", component: "starter motor" },
  "oil-viscosity": { system: "lubrication", component: "engine oil" },
  "nozzle-supply": { system: "fuel", component: "injector feed" },
  "fuel-shutoff": { system: "fuel", component: "shutoff solenoid" },
  "pump-supply": { system: "fuel", component: "pump inlet" },
  "pipe-leak": { system: "fuel", component: "injection pipes" },
  preheat: { system: "preheat", component: "preheat circuit" },
  "glow-continuity": {
    system: "preheat",
    component: "glow plugs",
    hypothesis: "glow-plug-fault",
  },
  "glow-resistance": {
    system: "preheat",
    component: "glow plugs",
    hypothesis: "glow-plug-fault",
  },
  timing: {
    system: "fuel",
    component: "injection pump",
    hypothesis: "injection-timing",
  },
  "cold-advance": {
    system: "fuel",
    component: "ACSD",
    hypothesis: "acsd-fault",
  },
  nozzles: {
    system: "fuel",
    component: "injector nozzles",
    hypothesis: "injector-fault",
  },
  filter: {
    system: "fuel",
    component: "fuel filter",
    hypothesis: "fuel-restriction",
  },
};
const branches = [
  "no-crank",
  "slow-no-start",
  "normal-no-start",
  "cold-no-start",
  "excessive-smoke",
];

// A long crank followed by a start is not a no-start. Neither smoke color
// nor a generic temperature comparison proves a more specific symptom.
export function interviewBranch(session: DiagnosticSession) {
  const a = Object.fromEntries(
    session.answers.map((x) => [x.questionId, x.value]),
  );
  if (!["hard-start", "wont-start"].includes(a["complaint-category"]))
    return null;
  const speed = a["cranking-speed"];
  if (speed === "no-crank") return "no-crank";
  if (
    ["slow", "very-slow"].includes(speed) &&
    a["complaint-category"] === "wont-start"
  )
    return "slow-no-start";
  if (speed === "normal" && a["does-it-start"] === "never-starts")
    return "normal-no-start";
  return null;
}

// Offline inspection may traverse a pending document. Return identifiers
// and locators only, never OCR text, procedures, measurements or scores.
export function inspectTopics(doc: NormalizedExtraction) {
  if (
    doc.extractorVersion !== "workshop-topics.1" ||
    doc.sourceKind !== "oem_technical" ||
    doc.authorityTier > 3
  )
    return [];
  return doc.claims.flatMap((claim) => {
    const topic = claim.objectText;
    const unit = doc.contentUnits.find((u) => u.id === claim.unitId);
    const scope = doc.applicability.find((a) => a.id === claim.applicabilityId);
    if (
      !scope ||
      doc.applicability.filter((a) => a.id === scope.id).length !== 1 ||
      !scope.engineCodes.length ||
      !scope.modelCodes.length ||
      !Object.hasOwn(topics, topic) ||
      !branches.includes(claim.subject) ||
      !["lists_candidate", "covers_check"].includes(claim.predicate) ||
      claim.claimKind !== "diagnostic_hypothesis" ||
      claim.claimBasis !== "oem_published" ||
      !unit?.sequenceNumber ||
      unit.unitKind !== "manual_page" ||
      !claim.sourceBlockIds.every((id) =>
        doc.blocks.some((b) => b.id === id && b.unitId === unit.id),
      )
    )
      return [];
    const node = topics[topic];
    const testIds = DIAGNOSTIC_TESTS.filter(
      (t) =>
        node.hypothesis && t.targetsHypothesisIds.includes(node.hypothesis),
    ).map((t) => t.id);
    return [
      {
        branch: claim.subject,
        relation: claim.predicate,
        topic,
        ...node,
        testIds,
        scope,
        source: {
          documentId: doc.documentId,
          claimId: claim.id,
          blockIds: claim.sourceBlockIds,
          printedPage: unit.externalId,
          pdfPage: unit.sequenceNumber,
        },
      },
    ];
  });
}

// Read the current catalog on each request so withdrawal takes effect immediately.
export function knowledgeForSession(
  session: DiagnosticSession,
  catalog: EvidenceCatalog,
) {
  const branch = interviewBranch(session);
  const vehicle = session.vehicle;
  if (
    !branch ||
    vehicle.identificationConfidence !== "user-confirmed" ||
    !vehicle.modelCode ||
    vehicle.series === "unknown" ||
    vehicle.engineCode === "unknown" ||
    vehicle.modifications.length
  )
    return [];
  return catalog.summaries().flatMap((summary) => {
    if (
      !summary.published ||
      summary.state !== "approved" ||
      summary.sourceKind !== "oem_technical"
    )
      return [];
    const record = catalog.detail(summary.documentId);
    if (!record || record.state !== "approved") return [];
    // The normalized vehicle matcher does not cover modified configurations.
    if (
      record.extraction.applicability.some(
        (a) =>
          a.required_modifications.length || a.excluded_modifications.length,
      )
    )
      return [];
    return inspectTopics(record.normalized).flatMap(({ scope, ...edge }) => {
      if (
        edge.branch !== branch ||
        (edge.topic === "cold-advance" &&
          vehicle.acsdConfiguration !== "present")
      )
        return [];
      if (
        scope.transmissionCodes.length ||
        scope.productionDateStart ||
        scope.productionDateEnd ||
        scope.chassisCodes.length ||
        !scope.series.includes(vehicle.series)
      )
        return [];
      if (
        evaluateApplicability(toApplicabilityShape(scope), vehicle).verdict !==
        "applicable"
      )
        return [];
      return [{ ...edge, revision: summary.revision }];
    });
  });
}

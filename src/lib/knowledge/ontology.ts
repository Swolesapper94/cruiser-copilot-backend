import type { DiagnosticSession } from "@/types";
import type { NormalizedExtraction } from "@/lib/evidence/normalize";
import type { EvidenceCatalog } from "@/lib/evidence/catalog";
import { evaluateApplicability } from "@/lib/retrieval/applicability";
import { toApplicabilityShape } from "@/lib/evidence/retrieval";

import { topics, topicDetail, type Topic } from "./topics";
import { failureModes } from "./pump-diagnostics";
import { pumpComponentsForTopic } from "./pump";
export { topics };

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
    return [
      {
        branch: claim.subject,
        relation: claim.predicate,
        ...topicDetail(topic as Topic),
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
      const ids =
        vehicle.engineCode === "1HD-T"
          ? pumpComponentsForTopic(edge.topic)
          : [];
      // These links are navigation hints only. Narrow by branch as well as
      // topic, so a no-start cannot surface a failure to shut off.
      const relatedPumpModeIds =
        branch === "normal-no-start" && edge.relation === "lists_candidate"
          ? failureModes
              .filter(
                (m) =>
                  ids.includes(m.group) &&
                  m.topic.topic === edge.topic &&
                  m.observations.includes("noStart") &&
                  m.branches.some(
                    (b) => b.printedPage === "EM-6" || b.printedPage === "EM-7",
                  ) &&
                  (!m.option ||
                    (m.option === "ACSD" &&
                      vehicle.acsdConfiguration === "present")),
              )
              .map((m) => m.id)
          : [];
      return [
        {
          ...edge,
          ...(relatedPumpModeIds.length ? { relatedPumpModeIds } : {}),
          ...(ids.length ? { pumpComponentIds: ids } : {}),
          revision: summary.revision,
        },
      ];
    });
  });
}

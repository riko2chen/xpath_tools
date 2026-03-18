import type { RankedXPathCandidate } from "../types";

export const buildTargetIntroduction = (candidate: RankedXPathCandidate): string => {
  const primaryReason = candidate.reason?.[0] ?? "it uniquely matches one stable element";
  const riskNote = candidate.risks && candidate.risks.length > 0 ? ` Risk: ${candidate.risks[0]}.` : "";

  return `Best Match because ${primaryReason} and uniquely matches ${candidate.matchCount} element.${riskNote}`;
};

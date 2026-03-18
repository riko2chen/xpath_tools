import type { XPathCandidate } from "../types";
import type { Preferences } from "../../storage/preferences";
import { generateSmartXPathCandidates } from "./core/engine";

export const generateCandidates = (
  element: Element,
  root: Document,
  preferences?: Pick<Preferences, "disableTextMatching" | "disableLabelMatching">
): XPathCandidate[] => {
  return generateSmartXPathCandidates(element, root, 20, preferences).map((candidate) => ({
    kind: candidate.kind,
    expression: candidate.expression,
    matchCount: candidate.matchCount,
    matchedText: candidate.matchedText,
    priority: candidate.priority,
    validationStatus: candidate.validationStatus,
    reason: candidate.reason,
    risks: candidate.risks
  }));
};

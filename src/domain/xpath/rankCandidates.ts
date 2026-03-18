import type { RankedXPathCandidate, XPathCandidate } from "../types";

const PRIORITY_WEIGHT = {
  P0: 95,
  P1: 84,
  P2: 78,
  P3: 72,
  P4: 68,
  P5: 60,
  P6: 54,
  P7: 42,
  P8: 28,
  P9: 10
} as const;

const countIndexSegments = (expression: string) => (expression.match(/\[\d+\]/g) ?? []).length;

const scoreCandidate = (candidate: XPathCandidate) => {
  if ("score" in candidate && typeof candidate.score === "number") {
    return candidate.score;
  }

  let score = 0;

  if (candidate.validationStatus === "valid_unique" || candidate.matchCount === 1) {
    score += 100;
  } else {
    score += Math.max(0, 20 - candidate.matchCount * 5);
  }

  score += PRIORITY_WEIGHT[candidate.priority ?? "P9"];

  if (candidate.kind === "id") {
    score += 35;
  }

  if (candidate.kind === "attribute") {
    score += 20;
  }

  if (candidate.kind === "anchor") {
    score += 22;
  }

  score -= countIndexSegments(candidate.expression) * 25;

  if (candidate.expression.startsWith("/html/body")) {
    score -= 60;
  }

  if (candidate.expression.includes("normalize-space(@class)")) {
    score -= 8;
  }

  score -= Math.max(0, candidate.expression.split("/").filter(Boolean).length - 4) * 3;

  return score;
};

export const rankCandidates = (
  candidates: XPathCandidate[]
): RankedXPathCandidate[] => {
  return candidates
    .map((candidate) => ({
      ...candidate,
      score: scoreCandidate(candidate)
    }))
    .sort((left, right) => right.score - left.score);
};

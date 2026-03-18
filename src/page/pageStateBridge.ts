import { extractMatchedText } from "../domain/inspection/extractMatchedText";
import type { RankedXPathCandidate } from "../domain/types";
import { evaluateXPath } from "../domain/xpath/evaluateXPath";
import { generateCandidates } from "../domain/xpath/generateCandidates";
import { rankCandidates } from "../domain/xpath/rankCandidates";
import type { HighlightOverlay } from "./highlightOverlay";
import type { Preferences } from "../storage/preferences";

type PageStateBridgeOptions = {
  overlay: HighlightOverlay;
  getPreferences: () => Pick<Preferences, "disableTextMatching" | "disableLabelMatching">;
};

type PanelUpdateDetail = {
  bestCandidate: RankedXPathCandidate | null;
  alternatives: RankedXPathCandidate[];
  bestMatchExpression: string;
  matchedText: string;
  error: string | null;
};

export type PageStateBridge = {
  setHoveredElement: (element: Element | null) => void;
  cleanup: () => void;
};

const PANEL_UPDATE_EVENT = "xpath-tools:panel-update";
const EVALUATE_XPATH_EVENT = "xpath-tools:evaluate-xpath";

const dispatchPanelUpdate = (detail: PanelUpdateDetail) => {
  window.dispatchEvent(new CustomEvent(PANEL_UPDATE_EVENT, { detail }));
};

const toBestCandidate = (
  candidate: RankedXPathCandidate,
  overrides?: Partial<RankedXPathCandidate>
): RankedXPathCandidate => ({
  ...candidate,
  ...overrides,
  kind: "best"
});

export const createPageStateBridge = ({
  overlay,
  getPreferences
}: PageStateBridgeOptions): PageStateBridge => {
  const buildCandidates = (element: Element) =>
    rankCandidates(generateCandidates(element, document, getPreferences()));

  const publishElementState = (
    element: Element,
    expressionOverride?: string
  ) => {
    const rankedCandidates = buildCandidates(element);
    const uniqueCandidates = rankedCandidates.filter((candidate) => candidate.matchCount === 1);
    const [topCandidate, ...alternatives] = uniqueCandidates;

    if (!topCandidate) {
      dispatchPanelUpdate({
        bestCandidate: null,
        alternatives: [],
        bestMatchExpression: "",
        matchedText: extractMatchedText(element),
        error: null
      });
      return;
    }

    dispatchPanelUpdate({
      bestCandidate: toBestCandidate(topCandidate, {
        expression: expressionOverride ?? topCandidate.expression
      }),
      alternatives,
      bestMatchExpression: expressionOverride ?? topCandidate.expression,
      matchedText: extractMatchedText(element),
      error: null
    });
  };

  const handleEvaluateXPath = (event: Event) => {
    const customEvent = event as CustomEvent<{ expression?: string }>;
    const expression = customEvent.detail?.expression?.trim();

    if (!expression) {
      overlay.clear();
      return;
    }

    const result = evaluateXPath(expression, document);
    if (!result.ok) {
      overlay.clear();
      dispatchPanelUpdate({
        bestCandidate: null,
        alternatives: [],
        bestMatchExpression: expression,
        matchedText: "",
        error: null
      });
      return;
    }

    const matchedElement = result.nodes[0] ?? null;
    if (!matchedElement) {
      overlay.clear();
      dispatchPanelUpdate({
        bestCandidate: null,
        alternatives: [],
        bestMatchExpression: expression,
        matchedText: "",
        error: null
      });
      return;
    }

    overlay.highlight(matchedElement);
    const rankedCandidates = buildCandidates(matchedElement).filter(
      (candidate) => candidate.matchCount === 1
    );
    const [topCandidate, ...alternatives] = rankedCandidates;
    dispatchPanelUpdate({
      bestCandidate: topCandidate
        ? toBestCandidate(topCandidate, { expression })
        : null,
      alternatives,
      bestMatchExpression: expression,
      matchedText: extractMatchedText(matchedElement),
      error: null
    });
  };

  window.addEventListener(EVALUATE_XPATH_EVENT, handleEvaluateXPath as EventListener);

  const setHoveredElement = (element: Element | null) => {
    if (!element) {
      overlay.clear();
      return;
    }

    overlay.highlight(element);
    publishElementState(element);
  };

  const cleanup = () => {
    window.removeEventListener(EVALUATE_XPATH_EVENT, handleEvaluateXPath as EventListener);
    overlay.clear();
  };

  return {
    setHoveredElement,
    cleanup
  };
};

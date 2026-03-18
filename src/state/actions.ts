import type { PanelState } from "./store";

export const updateBestMatchExpression = (
  state: PanelState,
  expression: string
): PanelState => ({
  ...state,
  bestMatchExpression: expression,
  bestCandidate: state.bestCandidate
    ? {
        ...state.bestCandidate,
        expression
      }
    : null,
  pendingEvaluation: true
});

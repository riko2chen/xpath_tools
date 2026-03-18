import type { RankedXPathCandidate } from "../domain/types";
import { DEFAULT_LOCALE, type Locale } from "../i18n/config";
import type { ThemeName } from "../storage/preferences";

export type PanelState = {
  bestCandidate: RankedXPathCandidate | null;
  bestMatchExpression: string;
  matchedText: string;
  alternatives: RankedXPathCandidate[];
  targetIntroduction: string;
  error: string | null;
  theme: ThemeName;
  language: Locale;
  pendingEvaluation: boolean;
};

export const createInitialPanelState = (): PanelState => ({
  bestCandidate: null,
  bestMatchExpression: "",
  matchedText: "",
  alternatives: [],
  targetIntroduction:
    "Best Match because it uniquely matches one stable element and keeps a readable content signal.",
  error: null,
  theme: "pink",
  language: DEFAULT_LOCALE,
  pendingEvaluation: false
});

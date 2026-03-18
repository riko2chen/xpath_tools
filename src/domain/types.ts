export type XPathCandidateKind =
  | "best"
  | "id"
  | "attribute"
  | "anchor"
  | "relation"
  | "context"
  | "class"
  | "index"
  | "absolute"
  | "text"
  | "fallback";

export type XPathPriority =
  | "P0"
  | "P1"
  | "P2"
  | "P3"
  | "P4"
  | "P5"
  | "P6"
  | "P7"
  | "P8"
  | "P9";

export type XPathValidationStatus =
  | "valid_unique"
  | "valid_multiple"
  | "invalid_not_found"
  | "invalid_wrong_target"
  | "invalid_expression";

export type XPathCandidate = {
  kind: XPathCandidateKind;
  expression: string;
  matchCount: number;
  matchedText?: string;
  priority?: XPathPriority;
  validationStatus?: XPathValidationStatus;
  reason?: string[];
  risks?: string[];
};

export type RankedXPathCandidate = XPathCandidate & {
  score: number;
};

export type XPathEvaluationSuccess = {
  ok: true;
  nodes: Element[];
  matchCount: number;
};

export type XPathEvaluationFailure = {
  ok: false;
  error: {
    kind: "invalid_xpath";
    message: string;
  };
};

export type XPathResultState = XPathEvaluationSuccess | XPathEvaluationFailure;

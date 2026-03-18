import type {
  RankedXPathCandidate,
  XPathCandidateKind,
  XPathPriority,
  XPathValidationStatus
} from "../../types";
import { evaluateXPath } from "../evaluateXPath";
import type { Preferences } from "../../../storage/preferences";

const TOP_N = 6;
const STABLE_UNIQUE_ATTRIBUTES = ["id", "data-testid", "data-test", "data-qa", "data-cy"] as const;
const STABLE_SINGLE_ATTRIBUTES = [
  "name",
  "role",
  "aria-label",
  "placeholder",
  "title",
  "alt",
  "type"
] as const;
const STATE_CLASS_PATTERN = /^(active|selected|open|focus|focused|disabled|enabled|hover|current)$/i;
const DYNAMIC_CLASS_PATTERN = /(^css-|^sc-|^jsx-|^ng-|^[A-Za-z]+__[A-Za-z]+--[A-Za-z0-9]+$|[a-f0-9]{6,})/;
const MAX_MULTI_ATTRIBUTE_COMBINATIONS = 3;
const MAX_ANCESTOR_DEPTH = 4;

type DraftCandidate = {
  kind: XPathCandidateKind;
  priority: XPathPriority;
  expression: string;
  reason: string[];
  risks: string[];
  anchorDepth?: number;
};

const PRIORITY_WEIGHT: Record<XPathPriority, number> = {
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
};

const escapeXPathString = (value: string) => value.replace(/'/g, "\\'");

const quoteValue = (value: string) => `'${escapeXPathString(value)}'`;

const normalizeText = (value: string | null | undefined) => value?.trim() ?? "";

const getMatchedText = (element: Element) => normalizeText(element.textContent) || undefined;

const getAttributeValue = (element: Element, name: string) => normalizeText(element.getAttribute(name));

const isDynamicToken = (token: string) =>
  token.length <= 1 || /^\d+$/.test(token) || STATE_CLASS_PATTERN.test(token) || DYNAMIC_CLASS_PATTERN.test(token);

const isStableAttributeValue = (name: string, value: string) => {
  if (!value) {
    return false;
  }

  if (name === "id" && /(react|ember|vue|radix|headlessui|mui|chakra|next-)/i.test(value)) {
    return false;
  }

  return true;
};

const buildAttributePredicate = (name: string, value: string) => `@${name}=${quoteValue(value)}`;

const buildClassPredicate = (token: string) =>
  `contains(concat(' ', normalize-space(@class), ' '), ' ${escapeXPathString(token)} ')`;

const getStableClassTokens = (element: Element) =>
  Array.from(element.classList).filter((token) => !isDynamicToken(token)).slice(0, 3);

const getTagName = (element: Element) => element.tagName.toLowerCase();

const getIndexAmongSameTagSiblings = (element: Element) => {
  const siblings = element.parentElement
    ? Array.from(element.parentElement.children).filter((child) => child.tagName === element.tagName)
    : [element];

  return siblings.indexOf(element) + 1;
};

const buildAbsoluteXPath = (element: Element): string => {
  const segments: string[] = [];
  let current: Element | null = element;

  while (current && current.tagName.toLowerCase() !== "html") {
    segments.unshift(`${getTagName(current)}[${getIndexAmongSameTagSiblings(current)}]`);
    current = current.parentElement;
  }

  return `/html/${segments.join("/")}`;
};

const buildRelativeXPathFromAncestor = (ancestor: Element, element: Element): string => {
  const segments: string[] = [];
  let current: Element | null = element;

  while (current && current !== ancestor) {
    segments.unshift(`${getTagName(current)}[${getIndexAmongSameTagSiblings(current)}]`);
    current = current.parentElement;
  }

  return segments.join("/");
};

const validateCandidate = (
  expression: string,
  element: Element,
  root: Document
): { status: XPathValidationStatus; matchCount: number } => {
  const result = evaluateXPath(expression, root);

  if (!result.ok) {
    return { status: "invalid_expression", matchCount: 0 };
  }

  if (result.nodes.length === 0) {
    return { status: "invalid_not_found", matchCount: 0 };
  }

  if (!result.nodes.includes(element)) {
    return { status: "invalid_wrong_target", matchCount: result.nodes.length };
  }

  if (result.nodes.length === 1) {
    return { status: "valid_unique", matchCount: 1 };
  }

  return { status: "valid_multiple", matchCount: result.nodes.length };
};

const dedupeCandidates = (candidates: DraftCandidate[]) => {
  const seen = new Set<string>();

  return candidates.filter((candidate) => {
    if (seen.has(candidate.expression)) {
      return false;
    }

    seen.add(candidate.expression);
    return true;
  });
};

const getStableAttributeEntries = (element: Element, names: readonly string[]) =>
  names
    .map((name) => [name, getAttributeValue(element, name)] as const)
    .filter(([, value]) => isStableAttributeValue("attribute", value));

const getStableDataAttributes = (element: Element) =>
  element.getAttributeNames()
    .filter((name) => name.startsWith("data-") && !STABLE_UNIQUE_ATTRIBUTES.includes(name as never))
    .map((name) => [name, getAttributeValue(element, name)] as const)
    .filter(([name, value]) => isStableAttributeValue(name, value));

const buildAttributeCombinations = (entries: Array<readonly [string, string]>) => {
  const combinations: Array<Array<readonly [string, string]>> = [];

  const walk = (startIndex: number, picked: Array<readonly [string, string]>) => {
    if (picked.length >= 2) {
      combinations.push([...picked]);
    }

    if (picked.length === MAX_MULTI_ATTRIBUTE_COMBINATIONS) {
      return;
    }

    for (let index = startIndex; index < entries.length; index += 1) {
      walk(index + 1, [...picked, entries[index]]);
    }
  };

  walk(0, []);
  return combinations;
};

const buildAnchorExpressions = (element: Element): DraftCandidate[] => {
  const drafts: DraftCandidate[] = [];

  for (const attributeName of STABLE_UNIQUE_ATTRIBUTES) {
    const value = getAttributeValue(element, attributeName);
    if (!isStableAttributeValue(attributeName, value)) {
      continue;
    }

    drafts.push({
      kind: "id",
      priority: "P0",
      expression: `//*[@${attributeName}=${quoteValue(value)}]`,
      reason: ["stable unique attribute", "short path", "no numeric index"],
      risks: []
    });
  }

  return drafts;
};

const buildSingleAttributeExpressions = (element: Element): DraftCandidate[] => {
  const tagName = getTagName(element);
  const drafts: DraftCandidate[] = [];
  const entries = [
    ...getStableAttributeEntries(element, STABLE_SINGLE_ATTRIBUTES),
    ...getStableDataAttributes(element)
  ];

  for (const [name, value] of entries) {
    drafts.push({
      kind: "attribute",
      priority: "P1",
      expression: `//${tagName}[${buildAttributePredicate(name, value)}]`,
      reason: ["semantic single attribute", "tag constrained lookup"],
      risks: []
    });
  }

  return drafts;
};

const buildMultiAttributeExpressions = (element: Element): DraftCandidate[] => {
  const tagName = getTagName(element);
  const entries = [
    ...getStableAttributeEntries(element, STABLE_SINGLE_ATTRIBUTES),
    ...getStableDataAttributes(element)
  ];

  return buildAttributeCombinations(entries).map((combination) => ({
    kind: "attribute" as const,
    priority: "P2" as const,
    expression: `//${tagName}[${combination
      .map(([name, value]) => buildAttributePredicate(name, value))
      .join(" and ")}]`,
    reason: ["multi-attribute combination", "semantic attributes", "avoids numeric index"],
    risks: []
  }));
};

const buildTargetSelectors = (element: Element) => {
  const tagName = getTagName(element);
  const selectors: Array<{ expression: string; reason: string[]; risks: string[]; kind: XPathCandidateKind }> = [];
  const singleAttributes = [
    ...getStableAttributeEntries(element, STABLE_SINGLE_ATTRIBUTES),
    ...getStableDataAttributes(element)
  ];

  for (const [name, value] of singleAttributes) {
    selectors.push({
      kind: "attribute",
      expression: `//${tagName}[${buildAttributePredicate(name, value)}]`,
      reason: ["semantic descendant attribute"],
      risks: []
    });
  }

  for (const combination of buildAttributeCombinations(singleAttributes)) {
    selectors.push({
      kind: "attribute",
      expression: `//${tagName}[${combination
        .map(([name, value]) => buildAttributePredicate(name, value))
        .join(" and ")}]`,
      reason: ["descendant multi-attribute combination"],
      risks: []
    });
  }

  for (const token of getStableClassTokens(element)) {
    selectors.push({
      kind: "class",
      expression: `//${tagName}[${buildClassPredicate(token)}]`,
      reason: ["descendant class token"],
      risks: []
    });
  }

  const localIndex = getIndexAmongSameTagSiblings(element);
  selectors.push({
    kind: "index",
    expression: `//${tagName}[${localIndex}]`,
    reason: ["local index fallback"],
    risks: ["depends on sibling order"]
  });

  return dedupeCandidates(
    selectors.map((selector) => ({
      ...selector,
      priority: "P4"
    }))
  );
};

const buildAncestorAnchorCandidates = (element: Element): DraftCandidate[] => {
  const drafts: DraftCandidate[] = [];
  const targetSelectors = buildTargetSelectors(element);
  let current = element.parentElement;
  let depth = 1;

  while (current && depth <= MAX_ANCESTOR_DEPTH) {
    const currentTagName = getTagName(current);
    const anchorDrafts = [
      ...buildAnchorExpressions(current).map((draft) => ({
        ...draft,
        kind: "anchor" as const,
        priority: "P4" as const
      })),
      ...buildSingleAttributeExpressions(current)
        .slice(0, 2)
        .map((draft) => ({
          ...draft,
          kind: "anchor" as const,
          priority: "P4" as const
        })),
      ...getStableClassTokens(current).map((token) => ({
        kind: "anchor" as const,
        priority: "P4" as const,
        expression: `//${currentTagName}[${buildClassPredicate(token)}]`,
        reason: ["stable ancestor class token"],
        risks: [] as string[]
      }))
    ];

    for (const anchor of anchorDrafts) {
      const relativePath = buildRelativeXPathFromAncestor(current, element);
      drafts.push({
        kind: "anchor",
        priority: /\[\d+\]/.test(relativePath) ? "P8" : "P4",
        expression: `${anchor.expression}/${relativePath}`,
        reason: ["stable ancestor anchor", "precise relative path"],
        risks: /\[\d+\]/.test(relativePath) ? ["depends on local child order"] : [],
        anchorDepth: depth
      });

      for (const selector of targetSelectors) {
        drafts.push({
          kind: selector.kind === "index" ? "index" : "anchor",
          priority: selector.kind === "index" ? "P8" : "P4",
          expression: `${anchor.expression}${selector.expression}`,
          reason: ["stable ancestor anchor", ...selector.reason],
          risks: [...anchor.risks, ...selector.risks],
          anchorDepth: depth
        });
      }
    }

    current = current.parentElement;
    depth += 1;
  }

  return drafts;
};

const buildRelationshipCandidates = (
  element: Element,
  options: {
    disableLabelMatching: boolean;
    disableTextMatching: boolean;
  }
): DraftCandidate[] => {
  const drafts: DraftCandidate[] = [];
  const tagName = getTagName(element);

  if (!options.disableLabelMatching && (tagName === "input" || tagName === "textarea" || tagName === "select")) {
    const label = element.previousElementSibling;
    const labelText = label?.tagName.toLowerCase() === "label" ? normalizeText(label.textContent) : "";
    if (label && labelText) {
      drafts.push({
        kind: "relation",
        priority: "P5",
        expression: `//label[normalize-space()=${quoteValue(labelText)}]/following-sibling::${tagName}`,
        reason: ["label relationship", "semantic form context"],
        risks: ["depends on sibling label structure"]
      });
    }
  }

  const section = element.closest("section, form, article, tr, li");
  const heading = section?.querySelector("h1, h2, h3, h4, legend, th, td, label");
  const headingText = normalizeText(heading?.textContent);
  if (!options.disableTextMatching && section && heading && heading !== element && headingText) {
    drafts.push({
      kind: "relation",
      priority: "P5",
      expression: `//${getTagName(heading)}[normalize-space()=${quoteValue(headingText)}]/ancestor::${getTagName(section)}//${tagName}`,
      reason: ["heading relationship", "contextual ancestor lookup"],
      risks: ["depends on nearby heading structure"]
    });
  }

  return drafts;
};

const buildContextCandidates = (
  element: Element,
  options: {
    disableTextMatching: boolean;
  }
): DraftCandidate[] => {
  const drafts: DraftCandidate[] = [];
  const tagName = getTagName(element);
  const container = element.closest("form, dialog, [role='dialog'], tr, article, section");
  if (!container) {
    return drafts;
  }

  const containerTag = getTagName(container);
  const stableAttrs = getStableAttributeEntries(container, STABLE_SINGLE_ATTRIBUTES);
  if (stableAttrs.length > 0) {
    const [name, value] = stableAttrs[0];
    drafts.push({
      kind: "context",
      priority: "P6",
      expression: `//${containerTag}[${buildAttributePredicate(name, value)}]//${tagName}`,
      reason: ["structural context", "semantic container"],
      risks: ["depends on container semantics"]
    });
  }

  const heading = container.querySelector("h1, h2, h3, legend");
  const headingText = normalizeText(heading?.textContent);
  if (!options.disableTextMatching && heading && headingText) {
    drafts.push({
      kind: "context",
      priority: "P6",
      expression: `//${containerTag}[.//${getTagName(heading)}[normalize-space()=${quoteValue(headingText)}]]//${tagName}`,
      reason: ["structural context", "local heading signature"],
      risks: ["depends on internal container content"]
    });
  }

  return drafts;
};

const buildClassCandidates = (element: Element): DraftCandidate[] => {
  const tagName = getTagName(element);
  return getStableClassTokens(element).map((token) => ({
    kind: "class" as const,
    priority: "P7" as const,
    expression: `//${tagName}[${buildClassPredicate(token)}]`,
    reason: ["stable class token"],
    risks: []
  }));
};

const buildIndexCandidates = (element: Element): DraftCandidate[] => {
  const parent = element.parentElement;
  const tagName = getTagName(element);
  const index = getIndexAmongSameTagSiblings(element);

  if (!parent) {
    return [];
  }

  const parentTag = getTagName(parent);
  const parentAnchors = [
    ...buildAnchorExpressions(parent),
    ...buildSingleAttributeExpressions(parent).slice(0, 1),
    ...getStableClassTokens(parent).slice(0, 1).map((token) => ({
      kind: "class" as const,
      priority: "P7" as const,
      expression: `//${parentTag}[${buildClassPredicate(token)}]`,
      reason: ["stable parent class token"],
      risks: [] as string[]
    }))
  ];

  return parentAnchors.map((anchor) => ({
    kind: "index" as const,
    priority: "P8" as const,
    expression: `${anchor.expression}//${tagName}[${index}]`,
    reason: ["stable container", "local numeric index"],
    risks: ["depends on sibling order"]
  }));
};

const buildAbsoluteFallback = (element: Element): DraftCandidate[] => [
  {
    kind: "absolute",
    priority: "P9",
    expression: buildAbsoluteXPath(element),
    reason: ["absolute fallback"],
    risks: ["fragile absolute path", "depends on full DOM structure"]
  }
];

const scoreCandidate = (
  candidate: RankedXPathCandidate & {
    anchorDepth?: number;
  }
) => {
  let score = 0;

  if (candidate.validationStatus === "valid_unique") {
    score += 100;
  } else if (candidate.validationStatus === "valid_multiple") {
    score += Math.max(0, 20 - candidate.matchCount * 5);
  }

  if (candidate.priority === "P0") {
    score += 35;
  }

  if (candidate.kind === "attribute") {
    score += 20;
  }

  if (candidate.kind === "anchor") {
    score += 22;
  }

  if (/[@](id|data-testid|data-test|data-qa|data-cy)=/.test(candidate.expression)) {
    score += 30;
  }

  if (candidate.kind === "context" || candidate.kind === "relation") {
    score += 15;
  }

  score += PRIORITY_WEIGHT[candidate.priority ?? "P9"];

  if (!candidate.expression.includes("[") || !/\[\d+\]/.test(candidate.expression)) {
    score += 10;
  }

  if ((candidate.reason?.length ?? 0) >= 2) {
    score += 10;
  }

  const numericIndexes = candidate.expression.match(/\[\d+\]/g)?.length ?? 0;
  score -= numericIndexes * 25;

  if (candidate.expression.startsWith("/html/body")) {
    score -= 60;
  }

  const dynamicClassHits = candidate.risks?.filter((risk) => risk.includes("dynamic class")).length ?? 0;
  score -= dynamicClassHits * 20;

  if (candidate.kind === "class" || candidate.expression.includes("normalize-space(@class)")) {
    score -= 8;
  }

  score -= (candidate.anchorDepth ?? 0) * 5;

  const pathLength = candidate.expression.split("/").filter(Boolean).length;
  score -= Math.max(0, pathLength - 4) * 3;

  const axisMatches = candidate.expression.match(/ancestor::|following-sibling::|preceding-sibling::/g)?.length ?? 0;
  if (axisMatches > 1) {
    score -= 10;
  }

  if (candidate.expression.includes("contains(")) {
    score -= 8;
  }

  return score;
};

const enrichCandidate = (
  draft: DraftCandidate,
  element: Element,
  root: Document
): RankedXPathCandidate => {
  const validation = validateCandidate(draft.expression, element, root);
  const risks = [...draft.risks];

  if (draft.kind === "class" && /contains\(concat\(' ', normalize-space\(@class\), ' '\)/.test(draft.expression)) {
    risks.push("class token may still drift with styling changes");
  }

  const candidate: RankedXPathCandidate = {
    kind: draft.kind,
    priority: draft.priority,
    expression: draft.expression,
    matchCount: validation.matchCount,
    matchedText: getMatchedText(element),
    validationStatus: validation.status,
    reason: draft.reason,
    risks,
    score: 0
  };

  candidate.score = scoreCandidate({ ...candidate, anchorDepth: draft.anchorDepth } as RankedXPathCandidate & {
    anchorDepth?: number;
  });

  return candidate;
};

export const generateSmartXPathCandidates = (
  element: Element,
  root: Document,
  topN = TOP_N,
  preferences?: Pick<Preferences, "disableTextMatching" | "disableLabelMatching">
): RankedXPathCandidate[] => {
  const disableTextMatching = preferences?.disableTextMatching ?? true;
  const disableLabelMatching = preferences?.disableLabelMatching ?? true;
  const drafts = dedupeCandidates([
    ...buildAnchorExpressions(element),
    ...buildSingleAttributeExpressions(element),
    ...buildMultiAttributeExpressions(element),
    ...buildAncestorAnchorCandidates(element),
    ...buildRelationshipCandidates(element, {
      disableLabelMatching,
      disableTextMatching
    }),
    ...buildContextCandidates(element, {
      disableTextMatching
    }),
    ...buildClassCandidates(element),
    ...buildIndexCandidates(element),
    ...buildAbsoluteFallback(element)
  ]);

  const rankedCandidates = drafts
    .map((draft) => enrichCandidate(draft, element, root))
    .sort((left, right) => right.score - left.score);

  const visibleCandidates = rankedCandidates.slice(0, topN);
  const hasUniqueCandidate = visibleCandidates.some((candidate) => candidate.validationStatus === "valid_unique");

  if (hasUniqueCandidate) {
    return visibleCandidates;
  }

  const bestUniqueFallback = rankedCandidates.find((candidate) => candidate.validationStatus === "valid_unique");
  if (!bestUniqueFallback) {
    return visibleCandidates;
  }

  if (visibleCandidates.length < topN) {
    return [...visibleCandidates, bestUniqueFallback];
  }

  return [...visibleCandidates.slice(0, Math.max(0, topN - 1)), bestUniqueFallback];
};

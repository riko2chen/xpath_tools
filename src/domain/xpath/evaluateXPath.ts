import type { XPathResultState } from "../types";

export const evaluateXPath = (
  expression: string,
  root: Document
): XPathResultState => {
  try {
    const snapshot = root.evaluate(
      expression,
      root,
      null,
      XPathResult.ORDERED_NODE_SNAPSHOT_TYPE,
      null
    );

    const nodes: Element[] = [];
    for (let index = 0; index < snapshot.snapshotLength; index += 1) {
      const node = snapshot.snapshotItem(index);
      if (node instanceof Element) {
        nodes.push(node);
      }
    }

    return {
      ok: true,
      nodes,
      matchCount: nodes.length
    };
  } catch (error) {
    return {
      ok: false,
      error: {
        kind: "invalid_xpath",
        message: error instanceof Error ? error.message : "Invalid XPath"
      }
    };
  }
};

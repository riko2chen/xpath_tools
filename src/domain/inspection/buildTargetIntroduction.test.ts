import type { RankedXPathCandidate } from "../types";
import { buildTargetIntroduction } from "./buildTargetIntroduction";

describe("buildTargetIntroduction", () => {
  it("explains why the best candidate is preferred", () => {
    const candidate: RankedXPathCandidate = {
      kind: "class",
      expression: "//a[contains(concat(' ', normalize-space(@class), ' '), ' product-link ')]",
      matchCount: 1,
      matchedText: "Example Product",
      score: 130
    };

    const description = buildTargetIntroduction(candidate);

    expect(description).toContain("Best Match");
    expect(description).toContain("uniquely matches");
    expect(description).toContain("stable element");
  });
});

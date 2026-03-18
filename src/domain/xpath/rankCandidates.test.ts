import type { XPathCandidate } from "../types";
import { rankCandidates } from "./rankCandidates";

describe("rankCandidates", () => {
  it("prefers unique readable candidates over fragile index-heavy ones", () => {
    const candidates: XPathCandidate[] = [
      {
        kind: "class",
        expression: "//a[contains(concat(' ', normalize-space(@class), ' '), ' product-card ')]",
        matchCount: 1,
        matchedText: "Example Product"
      },
      {
        kind: "absolute",
        expression: "/html/body/div[4]/main/section[2]/div[3]/a[1]",
        matchCount: 1,
        matchedText: "Example Product"
      },
      {
        kind: "id",
        expression: "//*[@id='product-link']",
        matchCount: 1,
        matchedText: "Example Product"
      },
      {
        kind: "fallback",
        expression: "//a[1]",
        matchCount: 3,
        matchedText: "Example Product"
      }
    ];

    const ranked = rankCandidates(candidates);

    expect(ranked[0]?.expression).toBe("//*[@id='product-link']");
    expect(ranked[0]?.score).toBeGreaterThan(ranked[1]?.score ?? 0);
  });

  it("demotes non-unique candidates below unique ones even if they are shorter", () => {
    const candidates: XPathCandidate[] = [
      {
        kind: "class",
        expression: "//button[contains(concat(' ', normalize-space(@class), ' '), ' cta ')]",
        matchCount: 2,
        matchedText: "Buy now"
      },
      {
        kind: "absolute",
        expression: "/html/body/main/section/button[1]",
        matchCount: 1,
        matchedText: "Buy now"
      }
    ];

    const ranked = rankCandidates(candidates);

    expect(ranked[0]?.matchCount).toBe(1);
    expect(ranked[0]?.expression).toBe("/html/body/main/section/button[1]");
  });
});

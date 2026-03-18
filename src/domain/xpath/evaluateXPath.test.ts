import { evaluateXPath } from "./evaluateXPath";

describe("evaluateXPath", () => {
  it("returns matching nodes for a valid XPath", () => {
    document.body.innerHTML = `
      <main>
        <button id="save-button">Save</button>
      </main>
    `;

    const result = evaluateXPath("//*[@id='save-button']", document);

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("expected a successful XPath evaluation");
    }

    expect(result.matchCount).toBe(1);
    expect(result.nodes[0]?.id).toBe("save-button");
  });

  it("returns a typed error for invalid XPath syntax", () => {
    const result = evaluateXPath("//*invalid[", document);

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("expected a failed XPath evaluation");
    }

    expect(result.error.kind).toBe("invalid_xpath");
  });
});

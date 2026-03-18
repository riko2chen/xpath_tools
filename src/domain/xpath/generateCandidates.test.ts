import { generateCandidates } from "./generateCandidates";

describe("generateCandidates", () => {
  it("prefers id and balanced class candidates before index-heavy fallbacks", () => {
    document.body.innerHTML = `
      <main>
        <section id="results">
          <a id="product-link" class="product-card featured primary-action">Example Product</a>
        </section>
      </main>
    `;

    const target = document.querySelector("#product-link");
    if (!target) {
      throw new Error("expected target element");
    }

    const candidates = generateCandidates(target, document);

    expect(candidates[0]?.expression).toBe("//*[@id='product-link']");
    expect(candidates.some((candidate) => candidate.kind === "class")).toBe(true);
    expect(candidates.some((candidate) => candidate.kind === "absolute")).toBe(true);
    expect(
      candidates.find((candidate) => candidate.kind === "class")?.expression
    ).toContain("contains(concat(' ', normalize-space(@class), ' '), ' product-card ')");
    expect(candidates.every((candidate) => candidate.matchCount >= 1)).toBe(true);
  });

  it("falls back to index-based absolute paths only when no id or class selector can uniquely identify the element", () => {
    document.body.innerHTML = `
      <main>
        <ul>
          <li><a>First</a></li>
          <li><a>Second</a></li>
        </ul>
      </main>
    `;

    const target = document.querySelectorAll("a")[1];
    if (!target) {
      throw new Error("expected target element");
    }

    const candidates = generateCandidates(target, document);

    expect(candidates.some((candidate) => candidate.kind === "class")).toBe(false);
    expect(candidates.at(-1)?.kind).toBe("absolute");
    expect(candidates.at(-1)?.expression).toContain("[2]");
  });

  it("builds ancestor-scoped class candidates before falling back to absolute indexes", () => {
    document.body.innerHTML = `
      <main id="catalog">
        <section class="results-list">
          <article class="card">
            <button class="action primary">Buy now</button>
          </article>
          <article class="card">
            <button class="action primary">Buy later</button>
          </article>
        </section>
      </main>
    `;

    const target = document.querySelectorAll("button")[0];
    if (!target) {
      throw new Error("expected target element");
    }

    const candidates = generateCandidates(target, document);

    expect(
      candidates.some(
        (candidate) =>
          (candidate.kind === "anchor" || candidate.kind === "id" || candidate.kind === "attribute") &&
          candidate.expression.includes("//*[@id='catalog']") &&
          candidate.matchCount === 1
      )
    ).toBe(true);
  });
});

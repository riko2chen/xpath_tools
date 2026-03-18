import { generateSmartXPathCandidates } from "./engine";

describe("generateSmartXPathCandidates", () => {
  it("uses unique stable attributes as the top P0 candidate", () => {
    document.body.innerHTML = `
      <main>
        <button data-testid="login-submit">Submit</button>
      </main>
    `;

    const target = document.querySelector("button");
    if (!target) {
      throw new Error("expected target element");
    }

    const candidates = generateSmartXPathCandidates(target, document);

    expect(candidates[0]?.priority).toBe("P0");
    expect(candidates[0]?.expression).toBe("//*[@data-testid='login-submit']");
    expect(candidates[0]?.validationStatus).toBe("valid_unique");
    expect(candidates[0]?.reason).toContain("stable unique attribute");
  });

  it("prefers multi-attribute combinations over weaker ambiguous single-attribute matches", () => {
    document.body.innerHTML = `
      <main>
        <input type="text" name="credential" />
        <input type="password" name="credential" />
        <input type="password" name="secret" />
      </main>
    `;

    const target = document.querySelector("input[type='password'][name='credential']");
    if (!target) {
      throw new Error("expected target element");
    }

    const candidates = generateSmartXPathCandidates(target, document);
    const bestUnique = candidates.find((candidate) => candidate.validationStatus === "valid_unique");

    expect(bestUnique?.priority).toBe("P2");
    expect(bestUnique?.expression).toContain("@type='password'");
    expect(bestUnique?.expression).toContain("@name='credential'");
  });

  it("prefers anchored attribute candidates before class or index fallbacks", () => {
    document.body.innerHTML = `
      <form id="danger-zone">
        <button class="danger">Delete</button>
        <button class="danger">Cancel</button>
      </form>
    `;

    const target = document.querySelectorAll("button")[0];
    if (!target) {
      throw new Error("expected target element");
    }

    const candidates = generateSmartXPathCandidates(target, document);

    expect(
      candidates.some(
        (candidate) =>
          candidate.priority === "P4" &&
          candidate.expression.includes("//*[@id='danger-zone']")
      )
    ).toBe(true);
  });

  it("prefers anchored ancestor paths over absolute paths when self attributes are weak", () => {
    document.body.innerHTML = `
      <section id="login-form">
        <div class="field-group">
          <button class="primary"><span aria-hidden="true"></span></button>
        </div>
        <div class="field-group">
          <button class="primary"><span aria-hidden="true"></span></button>
        </div>
      </section>
    `;

    const target = document.querySelectorAll("button")[0];
    if (!target) {
      throw new Error("expected target element");
    }

    const candidates = generateSmartXPathCandidates(target, document);
    const best = candidates[0];

    expect(best?.priority).toBe("P8");
    expect(best?.expression).toContain("//*[@id='login-form']");
    expect(best?.expression.startsWith("/html/body")).toBe(false);
  });

  it("keeps absolute paths as the lowest-priority fallback", () => {
    document.body.innerHTML = `
      <main>
        <ul>
          <li><span></span></li>
          <li><span></span></li>
        </ul>
      </main>
    `;

    const target = document.querySelectorAll("span")[1];
    if (!target) {
      throw new Error("expected target element");
    }

    const candidates = generateSmartXPathCandidates(target, document);

    expect(candidates.at(-1)?.priority).toBe("P9");
    expect(candidates.at(-1)?.expression.startsWith("/html/body")).toBe(true);
    expect(candidates.at(-1)?.risks).toContain("fragile absolute path");
  });

  it("does not emit label-based relationship candidates when label matching is disabled", () => {
    document.body.innerHTML = `
      <form>
        <label>Email</label>
        <input name="email" />
      </form>
    `;

    const target = document.querySelector("input");
    if (!target) {
      throw new Error("expected target element");
    }

    const candidates = generateSmartXPathCandidates(target, document, 10, {
      disableTextMatching: true,
      disableLabelMatching: true
    });

    expect(
      candidates.some((candidate) => candidate.expression.includes("following-sibling::input"))
    ).toBe(false);
  });

  it("still returns a unique fallback candidate for svg elements", () => {
    document.body.innerHTML = `
      <main>
        <button>
          <svg viewBox="0 0 24 24">
            <path d="M0 0h24v24H0z"></path>
          </svg>
        </button>
      </main>
    `;

    const target = document.querySelector("path");
    if (!target) {
      throw new Error("expected target element");
    }

    const candidates = generateSmartXPathCandidates(target, document, 20, {
      disableTextMatching: true,
      disableLabelMatching: true
    });

    expect(candidates.some((candidate) => candidate.validationStatus === "valid_unique")).toBe(true);
  });

  it("keeps a unique fallback candidate even when many stronger-looking candidates are ambiguous", () => {
    document.body.innerHTML = `
      <main>
        <section class="results zone" role="region" data-kind="bucket">
          <article class="card shell" data-slot="entry">
            <div class="stack frame" role="group" data-node="target">
              <button
                class="action primary cta"
                type="button"
                name="open-item"
                aria-label="Open item"
                title="Open item"
              ></button>
            </div>
          </article>
        </section>
        <section class="results zone" role="region" data-kind="bucket">
          <article class="card shell" data-slot="entry">
            <div class="stack frame" role="group" data-node="target">
              <button
                class="action primary cta"
                type="button"
                name="open-item"
                aria-label="Open item"
                title="Open item"
              ></button>
            </div>
          </article>
        </section>
      </main>
    `;

    const target = document.querySelectorAll("button")[0];
    if (!target) {
      throw new Error("expected target element");
    }

    const candidates = generateSmartXPathCandidates(target, document, 20, {
      disableTextMatching: true,
      disableLabelMatching: true
    });

    expect(candidates.some((candidate) => candidate.validationStatus === "valid_unique")).toBe(true);
  });
});

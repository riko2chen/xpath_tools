import { createHighlightOverlay } from "./highlightOverlay";
import { createHoverInspector } from "./hoverInspector";
import { createPageStateBridge } from "./pageStateBridge";

const getPreferences = () => ({
  disableTextMatching: true,
  disableLabelMatching: true
});

describe("hover inspector", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    document.head.querySelector('[data-xpath-tools="highlight-overlay"]')?.remove();
    Object.defineProperty(window, "scrollX", {
      configurable: true,
      value: 0
    });
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      value: 0
    });
  });

  it("does not inspect hovered elements until Shift is pressed", () => {
    const target = document.createElement("button");
    document.body.append(target);

    const seen: Element[] = [];
    const inspector = createHoverInspector({
      onTargetChange: (element) => {
        if (element) {
          seen.push(element);
        }
      }
    });

    target.dispatchEvent(new MouseEvent("pointermove", { bubbles: true }));

    expect(seen).toEqual([]);

    inspector.cleanup();
  });

  it("publishes the hovered target when Shift is pressed and ignores the plugin host subtree", () => {
    const target = document.createElement("button");
    target.textContent = "Inspect me";

    const host = document.createElement("div");
    host.id = "xpath-tools-host";
    const ignoredChild = document.createElement("div");
    ignoredChild.textContent = "Ignore me";
    host.append(ignoredChild);

    document.body.append(target, host);

    const seen: Element[] = [];
    const inspector = createHoverInspector({
      ignoreRoot: host,
      onTargetChange: (element) => {
        if (element) {
          seen.push(element);
        }
      }
    });

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift", bubbles: true }));
    target.dispatchEvent(new MouseEvent("pointermove", { bubbles: true }));
    ignoredChild.dispatchEvent(new MouseEvent("pointermove", { bubbles: true }));

    expect(seen).toEqual([target]);

    inspector.cleanup();
  });

  it("can inspect on pointer move when the event already carries shiftKey without a prior page keydown", () => {
    const target = document.createElement("button");
    document.body.append(target);

    const seen: Element[] = [];
    const inspector = createHoverInspector({
      onTargetChange: (element) => {
        if (element) {
          seen.push(element);
        }
      }
    });

    target.dispatchEvent(new MouseEvent("pointermove", { bubbles: true, shiftKey: true }));

    expect(seen).toEqual([target]);

    inspector.cleanup();
  });

  it("updates the highlight overlay to the latest hovered target", () => {
    const first = document.createElement("div");
    const second = document.createElement("div");

    Object.defineProperty(first, "getBoundingClientRect", {
      value: () => ({ top: 10, left: 20, width: 100, height: 50, right: 120, bottom: 60 })
    });
    Object.defineProperty(second, "getBoundingClientRect", {
      value: () => ({ top: 40, left: 60, width: 140, height: 80, right: 200, bottom: 120 })
    });

    document.body.append(first, second);

    const overlay = createHighlightOverlay();
    const bridge = createPageStateBridge({ overlay, getPreferences });

    bridge.setHoveredElement(first);

    expect(overlay.element.style.display).toBe("block");
    expect(overlay.element.style.top).toBe("10px");
    expect(overlay.element.style.left).toBe("20px");

    bridge.setHoveredElement(second);

    expect(overlay.element.style.top).toBe("40px");
    expect(overlay.element.style.left).toBe("60px");
    expect(overlay.element.style.width).toBe("140px");
    expect(overlay.element.style.height).toBe("80px");

    bridge.cleanup();
    overlay.cleanup();
  });

  it("accounts for window scroll offsets when positioning the highlight overlay", () => {
    const target = document.createElement("div");

    Object.defineProperty(window, "scrollX", {
      configurable: true,
      value: 120
    });
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      value: 240
    });
    Object.defineProperty(target, "getBoundingClientRect", {
      value: () => ({ top: 10, left: 20, width: 100, height: 50, right: 120, bottom: 60 })
    });

    document.body.append(target);

    const overlay = createHighlightOverlay();
    const bridge = createPageStateBridge({ overlay, getPreferences });

    bridge.setHoveredElement(target);

    expect(overlay.element.style.top).toBe("10px");
    expect(overlay.element.style.left).toBe("20px");

    bridge.cleanup();
    overlay.cleanup();
  });

  it("publishes inspected XPath data when hovering an element", () => {
    const target = document.createElement("button");
    target.id = "cta-button";
    target.textContent = "Buy now";
    document.body.append(target);

    const dispatchEventSpy = vi.spyOn(window, "dispatchEvent");
    const overlay = createHighlightOverlay();
    const bridge = createPageStateBridge({ overlay, getPreferences });

    bridge.setHoveredElement(target);

    expect(
      dispatchEventSpy.mock.calls.some(
        ([event]) =>
          event instanceof CustomEvent &&
          event.type === "xpath-tools:panel-update" &&
          event.detail.bestCandidate.expression === "//*[@id='cta-button']" &&
          event.detail.matchedText === "Buy now"
      )
    ).toBe(true);

    bridge.cleanup();
    overlay.cleanup();
  });

  it("falls back to structural indexing when class selectors are non-unique and text matching is disabled", () => {
    document.body.innerHTML = `
      <main>
        <button class="cta">Buy now</button>
        <button class="cta">Buy later</button>
      </main>
    `;

    const target = document.querySelectorAll("button")[0];
    if (!target) {
      throw new Error("expected target element");
    }

    const dispatchEventSpy = vi.spyOn(window, "dispatchEvent");
    const overlay = createHighlightOverlay();
    const bridge = createPageStateBridge({ overlay, getPreferences });

    bridge.setHoveredElement(target);

    const panelUpdateEvent = dispatchEventSpy.mock.calls.find(
      ([event]) => event instanceof CustomEvent && event.type === "xpath-tools:panel-update"
    )?.[0] as CustomEvent | undefined;

    expect(panelUpdateEvent?.detail.bestCandidate?.expression).toContain("/html/");
    expect(panelUpdateEvent?.detail.bestCandidate?.matchCount).toBe(1);
    expect(
      panelUpdateEvent?.detail.bestCandidate?.expression.includes("contains(concat")
    ).toBe(false);

    bridge.cleanup();
    overlay.cleanup();
  });

  it("prefers ancestor-scoped class selectors over absolute indexed paths when they uniquely match", () => {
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

    const dispatchEventSpy = vi.spyOn(window, "dispatchEvent");
    const overlay = createHighlightOverlay();
    const bridge = createPageStateBridge({ overlay, getPreferences });

    bridge.setHoveredElement(target);

    const panelUpdateEvent = dispatchEventSpy.mock.calls.find(
      ([event]) => event instanceof CustomEvent && event.type === "xpath-tools:panel-update"
    )?.[0] as CustomEvent | undefined;

    expect(panelUpdateEvent?.detail.bestCandidate?.expression).toMatch(
      /(\[@id='catalog'\]|normalize-space\(@class\))/
    );
    expect(panelUpdateEvent?.detail.bestCandidate?.expression).not.toContain("/html/");
    expect(panelUpdateEvent?.detail.bestCandidate?.matchCount).toBe(1);

    bridge.cleanup();
    overlay.cleanup();
  });

  it("re-evaluates edited XPath expressions and re-highlights the matching element", () => {
    const button = document.createElement("button");
    button.id = "cta-button";
    button.textContent = "Buy now";
    document.body.append(button);

    Object.defineProperty(button, "getBoundingClientRect", {
      value: () => ({ top: 12, left: 24, width: 88, height: 32, right: 112, bottom: 44 })
    });

    const overlay = createHighlightOverlay();
    const bridge = createPageStateBridge({ overlay, getPreferences });

    window.dispatchEvent(
      new CustomEvent("xpath-tools:evaluate-xpath", {
        detail: { expression: "//*[@id='cta-button']" }
      })
    );

    expect(overlay.element.style.display).toBe("block");
    expect(overlay.element.style.top).toBe("12px");
    expect(overlay.element.style.left).toBe("24px");

    bridge.cleanup();
    overlay.cleanup();
  });

  it("publishes a best candidate when hovering svg child elements", () => {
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

    const dispatchEventSpy = vi.spyOn(window, "dispatchEvent");
    const overlay = createHighlightOverlay();
    const bridge = createPageStateBridge({ overlay, getPreferences });

    bridge.setHoveredElement(target);

    const panelUpdateEvent = dispatchEventSpy.mock.calls.find(
      ([event]) => event instanceof CustomEvent && event.type === "xpath-tools:panel-update"
    )?.[0] as CustomEvent | undefined;

    expect(panelUpdateEvent?.detail.bestCandidate).not.toBeNull();
    expect(panelUpdateEvent?.detail.bestCandidate?.matchCount).toBe(1);

    bridge.cleanup();
    overlay.cleanup();
  });
});

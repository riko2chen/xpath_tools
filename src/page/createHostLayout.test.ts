import { createHostLayout } from "./createHostLayout";

describe("createHostLayout", () => {
  afterEach(() => {
    vi.useRealTimers();
    document.documentElement.classList.remove("xpath-tools-hosted");
    document.documentElement.classList.remove("xpath-tools-hosted--open");
    document.getElementById("xpath-tools-host-style")?.remove();
    document.getElementById("xpath-tools-host")?.remove();
    document.getElementById("xpath-tools-page-wrapper")?.remove();
    document.body.innerHTML = "";
  });

  it("creates the host, mount point, and page style once", () => {
    document.body.innerHTML = "<main><p>Page</p></main>";
    const first = createHostLayout();
    const second = createHostLayout();

    expect(first.mount.id).toBe("xpath-tools-mount");
    expect(second.mount).toBe(first.mount);
    expect(document.querySelectorAll("#xpath-tools-host")).toHaveLength(1);
    expect(document.querySelectorAll("#xpath-tools-host-style")).toHaveLength(1);
    expect(document.querySelectorAll("#xpath-tools-page-wrapper")).toHaveLength(1);
    expect(document.documentElement.classList.contains("xpath-tools-hosted")).toBe(true);
    expect(document.getElementById("xpath-tools-host")?.shadowRoot).not.toBeNull();
    expect(document.getElementById("xpath-tools-page-wrapper")?.firstElementChild?.tagName).toBe("MAIN");
  });

  it("animates the layout into the open state", () => {
    vi.useFakeTimers();
    document.body.innerHTML = "<main><p>Page</p></main>";
    const layout = createHostLayout();

    layout.open();
    vi.runAllTimers();

    expect(document.documentElement.classList.contains("xpath-tools-hosted--open")).toBe(true);
  });

  it("cleans up the host artifacts it created", () => {
    document.body.innerHTML = "<main><p>Page</p></main>";
    const layout = createHostLayout();

    layout.cleanup();

    expect(document.getElementById("xpath-tools-host")).toBeNull();
    expect(document.getElementById("xpath-tools-host-style")).toBeNull();
    expect(document.getElementById("xpath-tools-page-wrapper")).toBeNull();
    expect(document.body.querySelector("main")).not.toBeNull();
    expect(document.documentElement.classList.contains("xpath-tools-hosted")).toBe(false);
  });

  it("keeps shared layout artifacts alive until the last consumer cleans up", () => {
    document.body.innerHTML = "<main><p>Page</p></main>";
    const first = createHostLayout();
    const second = createHostLayout();

    first.cleanup();

    expect(document.getElementById("xpath-tools-host")).not.toBeNull();
    expect(document.getElementById("xpath-tools-page-wrapper")).not.toBeNull();
    expect(document.documentElement.classList.contains("xpath-tools-hosted")).toBe(true);

    second.cleanup();

    expect(document.getElementById("xpath-tools-host")).toBeNull();
    expect(document.getElementById("xpath-tools-page-wrapper")).toBeNull();
  });

  it("moves body nodes added after mount into the reserved page wrapper", async () => {
    document.body.innerHTML = "<main><p>Page</p></main>";
    createHostLayout();

    const lateNode = document.createElement("div");
    lateNode.id = "late-node";
    document.body.append(lateNode);

    await Promise.resolve();

    expect(document.getElementById("xpath-tools-page-wrapper")?.contains(lateNode)).toBe(true);
    expect(document.body.lastElementChild?.id).not.toBe("late-node");
  });

  it("animates closed before cleanup", async () => {
    vi.useFakeTimers();
    document.body.innerHTML = "<main><p>Page</p></main>";
    const layout = createHostLayout();

    layout.open();
    vi.runAllTimers();
    expect(document.documentElement.classList.contains("xpath-tools-hosted--open")).toBe(true);

    const closePromise = layout.close();
    vi.advanceTimersByTime(280);
    await closePromise;

    expect(document.documentElement.classList.contains("xpath-tools-hosted--open")).toBe(false);
  });
});

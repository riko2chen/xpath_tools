import { initializeContentRuntime, onExecute } from "./index";

describe("content runtime", () => {
  beforeEach(() => {
    globalThis.chrome = {
      runtime: {
        onMessage: {
          addListener: vi.fn(),
          removeListener: vi.fn()
        },
        sendMessage: vi.fn().mockResolvedValue(undefined)
      },
      storage: {
        local: {
          get: vi.fn().mockResolvedValue({})
        },
        onChanged: {
          addListener: vi.fn(),
          removeListener: vi.fn()
        }
      }
    } as unknown as typeof chrome;
  });

  afterEach(async () => {
    const runtime = (window as Window & {
      __xpathToolsRuntime__?: { cleanup?: () => void };
    }).__xpathToolsRuntime__;
    runtime?.cleanup?.();
    await Promise.resolve();

    document.body.innerHTML = "";
    document.head.querySelector("#xpath-tools-host-style")?.remove();
    document.querySelector('[data-xpath-tools="highlight-overlay"]')?.remove();
    (window as Window & { __xpathToolsRuntime__?: unknown }).__xpathToolsRuntime__ = undefined;
    document.documentElement.classList.remove("xpath-tools-hosted", "xpath-tools-hosted--open");
  });

  it("initializes the page runtime only once", async () => {
    document.body.innerHTML = "<main><h1>Page</h1></main>";

    const first = await initializeContentRuntime();
    const second = await initializeContentRuntime();

    expect(first).toBe(second);
    expect(document.querySelector('[data-xpath-tools="highlight-overlay"]')).toBeInTheDocument();
  });

  it("exposes an onExecute hook for the CRX content loader", async () => {
    document.body.innerHTML = "<main><h1>Page</h1></main>";

    onExecute();
    await vi.waitFor(() => {
      expect(document.querySelector('[data-xpath-tools="highlight-overlay"]')).toBeInTheDocument();
    });
  });

  it("cleans up the legacy injected host layout before starting the side panel runtime", async () => {
    document.body.innerHTML = `
      <div id="xpath-tools-page-wrapper">
        <main id="page-content"><h1>Page</h1></main>
      </div>
      <div id="xpath-tools-host"></div>
    `;
    document.head.innerHTML += '<style id="xpath-tools-host-style"></style>';
    document.documentElement.classList.add("xpath-tools-hosted", "xpath-tools-hosted--open");

    await initializeContentRuntime();

    expect(document.getElementById("xpath-tools-page-wrapper")).toBeNull();
    expect(document.getElementById("xpath-tools-host")).toBeNull();
    expect(document.getElementById("xpath-tools-host-style")).toBeNull();
    expect(document.documentElement.classList.contains("xpath-tools-hosted")).toBe(false);
    expect(document.documentElement.classList.contains("xpath-tools-hosted--open")).toBe(false);
    expect(document.getElementById("page-content")).toBeInTheDocument();
  });
});

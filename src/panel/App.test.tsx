import { act, fireEvent, render, screen } from "@testing-library/react";
import { createInitialPanelState } from "../state/store";
import App from "./App";

describe("Panel App shell", () => {
  const addListenerMock = vi.fn();
  const removeListenerMock = vi.fn();

  beforeEach(() => {
    addListenerMock.mockReset();
    removeListenerMock.mockReset();

    globalThis.chrome = {
      runtime: {
        openOptionsPage: vi.fn()
      },
      storage: {
        onChanged: {
          addListener: addListenerMock,
          removeListener: removeListenerMock
        }
      }
    } as unknown as typeof chrome;
  });

  it("renders the current information architecture", async () => {
    render(<App />);

    await screen.findByRole("heading", { name: "Best Match" });

    expect(screen.getByLabelText("Language")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open settings" })).toBeInTheDocument();
    expect(screen.queryByText("Target Introduction")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Best Match" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Matched Text" })).toBeInTheDocument();
    expect(screen.queryByText("No element is currently selected.")).not.toBeInTheDocument();
  });

  it("uses material-style action button variants for runtime controls", async () => {
    render(<App />);

    await screen.findByRole("heading", { name: "Best Match" });

    expect(screen.getByRole("button", { name: "Inject Current Page" })).toHaveClass(
      "xpath-panel__action-button--primary",
      "xpath-panel__action-button--header"
    );
    expect(screen.getByRole("button", { name: "Add to Whitelist" })).toHaveClass(
      "xpath-panel__action-button--tonal"
    );
    expect(screen.getByRole("button", { name: "Add to Blacklist" })).toHaveClass(
      "xpath-panel__action-button--outline"
    );
  });

  it("moves runtime status into the title and disables inject when already injected", async () => {
    render(<App />);

    await screen.findByRole("heading", { name: "Best Match" });

    act(() => {
      window.dispatchEvent(
        new CustomEvent("xpath-tools:runtime-status", {
          detail: {
            autoInject: true,
            currentPageInjected: true,
            currentDomain: "example.com",
            supported: true,
            reason: "eligible"
          }
        })
      );
    });

    expect(
      await screen.findByRole("heading", { name: "Current Page: Injected" })
    ).toBeInTheDocument();
    expect(screen.queryByText("Not Injected")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Inject Current Page" })).toBeDisabled();
  });

  it("does not render More Options by default", async () => {
    render(<App />);

    await screen.findByRole("heading", { name: "Best Match" });

    expect(screen.queryByText(/More Options/i)).not.toBeInTheDocument();
  });

  it("renders at most five alternatives", async () => {
    const initialState = {
      ...createInitialPanelState(),
      bestCandidate: {
        kind: "best" as const,
        expression: "//*[@id='target']",
        matchCount: 1,
        matchedText: "Target",
        score: 120
      },
      alternatives: Array.from({ length: 7 }, (_, index) => ({
        kind: "absolute" as const,
        expression: `/html/body/main/div[${index + 1}]`,
        matchCount: 1,
        matchedText: `Option ${index + 1}`,
        score: 80 - index
      }))
    };

    render(<App initialState={initialState} />);

    await screen.findByText("5 alternatives");
    expect(screen.getAllByRole("button", { name: /Copy .* XPath/i })).toHaveLength(5);
  });

  it("uses English by default and updates UI copy when language changes", async () => {
    render(<App />);

    await screen.findByRole("heading", { name: "Best Match" });
    expect(screen.getByRole("heading", { name: "Best Match" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Language"), {
      target: { value: "zh-CN" }
    });

    expect(await screen.findByRole("heading", { name: "最佳匹配" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "命中文案" })).toBeInTheDocument();
  });

  it("keeps raw matched text unchanged when switching languages", async () => {
    const initialState = {
      ...createInitialPanelState(),
      matchedText: "Matched text placeholder"
    };

    render(<App initialState={initialState} />);

    await screen.findByRole("heading", { name: "Best Match" });

    fireEvent.change(screen.getByLabelText("Language"), {
      target: { value: "zh-CN" }
    });

    expect(screen.getByLabelText("Matched Text")).toHaveValue("Matched text placeholder");
  });

  it("applies hover inspection updates pushed from the page bridge", async () => {
    render(<App />);

    await screen.findByRole("heading", { name: "Best Match" });

    act(() => {
      window.dispatchEvent(
        new CustomEvent("xpath-tools:panel-update", {
          detail: {
            bestCandidate: {
              kind: "best",
              expression: "//*[@id='cta-button']",
              matchCount: 1,
              matchedText: "Buy now",
              score: 140
            },
            alternatives: [
              {
                kind: "absolute",
                expression: "/html/body/main/button[1]",
                matchCount: 1,
                matchedText: "Buy now",
                score: 80
              }
            ],
            bestMatchExpression: "//*[@id='cta-button']",
            matchedText: "Buy now",
            error: null
          }
        })
      );
    });

    expect(await screen.findByDisplayValue("//*[@id='cta-button']")).toBeInTheDocument();
    expect(screen.getByLabelText("Matched Text")).toHaveValue("Buy now");
    expect(await screen.findByText("1 alternatives")).toBeInTheDocument();
  });

  it("opens the options page from the top-right settings button", async () => {
    render(<App />);

    await screen.findByRole("heading", { name: "Best Match" });

    fireEvent.click(screen.getByRole("button", { name: "Open settings" }));

    expect(chrome.runtime.openOptionsPage).toHaveBeenCalled();
  });

  it("clears highlight without showing an alert when XPath evaluation has no active match", async () => {
    const dispatchEventSpy = vi.spyOn(window, "dispatchEvent");
    const initialState = {
      ...createInitialPanelState(),
      bestCandidate: null,
      bestMatchExpression: "",
      matchedText: "",
      error: null
    };

    render(<App initialState={initialState} />);

    await screen.findByRole("heading", { name: "Best Match" });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(dispatchEventSpy).toHaveBeenCalledWith(expect.any(CustomEvent));
    expect(
      dispatchEventSpy.mock.calls.some(
        ([event]) =>
          event instanceof CustomEvent && event.type === "xpath-tools:clear-highlight"
      )
    ).toBe(true);
  });

  it("dispatches XPath evaluation requests when the best match input changes", async () => {
    const dispatchEventSpy = vi.spyOn(window, "dispatchEvent");
    render(<App />);

    await screen.findByRole("heading", { name: "Best Match" });

    fireEvent.change(screen.getByLabelText("Best Match"), {
      target: { value: "//*[@data-testid='live-target']" }
    });

    expect(
      dispatchEventSpy.mock.calls.some(
        ([event]) =>
          event instanceof CustomEvent &&
          event.type === "xpath-tools:evaluate-xpath" &&
          event.detail.expression === "//*[@data-testid='live-target']"
      )
    ).toBe(true);
  });

  it("dispatches XPath evaluation when the best match input receives focus", async () => {
    const dispatchEventSpy = vi.spyOn(window, "dispatchEvent");
    const initialState = {
      ...createInitialPanelState(),
      bestCandidate: {
        kind: "best" as const,
        expression: "//*[@id='focus-target']",
        matchCount: 1,
        matchedText: "Focus target",
        score: 120
      },
      bestMatchExpression: "//*[@id='focus-target']"
    };

    render(<App initialState={initialState} />);

    const input = await screen.findByLabelText("Best Match");
    fireEvent.focus(input);

    expect(
      dispatchEventSpy.mock.calls.some(
        ([event]) =>
          event instanceof CustomEvent &&
          event.type === "xpath-tools:evaluate-xpath" &&
          event.detail.expression === "//*[@id='focus-target']"
      )
    ).toBe(true);
  });

  it("refreshes panel theme immediately when the stored theme changes", async () => {
    render(<App />);

    await screen.findByRole("heading", { name: "Best Match" });

    const storageListener = addListenerMock.mock.calls[0]?.[0] as
      | ((changes: Record<string, chrome.storage.StorageChange>, areaName: string) => void)
      | undefined;

    if (!storageListener) {
      throw new Error("expected storage listener");
    }

    act(() => {
      storageListener(
        {
          theme: {
            oldValue: "pink",
            newValue: "blue"
          }
        },
        "local"
      );
    });

    expect(document.documentElement.style.getPropertyValue("--xpath-primary")).toBe("#1e88e5");
    expect(document.body.style.getPropertyValue("--xpath-primary-container")).toBe("#e3f2fd");
  });

  it("shows the best match hint inside the input when no element is selected", async () => {
    render(<App />);

    const input = await screen.findByLabelText("Best Match");
    expect(input).toHaveAttribute("placeholder", "Hold Shift and hover any element");
  });

  it("shows a toast when a copy-success event is received", async () => {
    render(<App />);

    await screen.findByRole("heading", { name: "Best Match" });

    act(() => {
      window.dispatchEvent(
        new CustomEvent("xpath-tools:show-toast", {
          detail: { kind: "copy-success" }
        })
      );
    });

    expect(await screen.findByRole("status")).toHaveTextContent("Copied");
  });
});

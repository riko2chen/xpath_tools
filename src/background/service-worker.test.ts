import contentScriptFile from "../content/index.tsx?script";
import type { XPathToolsMessage } from "../runtime/messages";

describe("service worker injection", () => {
  const setup = async () => {
    const executeScript = vi.fn().mockResolvedValue(undefined);
    const open = vi.fn().mockResolvedValue(undefined);
    const close = vi.fn().mockResolvedValue(undefined);
    const sendMessage = vi.fn().mockResolvedValue(undefined);
    const tabsQuery = vi.fn().mockResolvedValue([
      { id: 7, windowId: 3, url: "https://example.com" } as chrome.tabs.Tab
    ]);
    const tabsGet = vi.fn().mockResolvedValue({
      id: 8,
      windowId: 3,
      url: "https://example.com/account"
    } as chrome.tabs.Tab);

    let actionClickListener: ((tab: chrome.tabs.Tab) => void) | undefined;
    let runtimeMessageListener:
      | ((
          message: XPathToolsMessage,
          sender: chrome.runtime.MessageSender,
          sendResponse: (response?: unknown) => void
        ) => boolean | void)
      | undefined;
    let onActivatedListener:
      | ((activeInfo: chrome.tabs.TabActiveInfo) => void)
      | undefined;

    vi.resetModules();
    globalThis.chrome = {
      action: {
        onClicked: {
          addListener: vi.fn((listener: (tab: chrome.tabs.Tab) => void) => {
            actionClickListener = listener;
          })
        }
      },
      runtime: {
        onInstalled: {
          addListener: vi.fn()
        },
        onMessage: {
          addListener: vi.fn((listener) => {
            runtimeMessageListener = listener;
          })
        },
        getManifest: vi.fn()
      },
      sidePanel: {
        open,
        close,
        onOpened: {
          addListener: vi.fn()
        },
        onClosed: {
          addListener: vi.fn()
        }
      },
      scripting: {
        executeScript
      },
      storage: {
        local: {
          get: vi.fn().mockResolvedValue({
            autoInject: true,
            whitelist: [],
            blacklist: []
          }),
          set: vi.fn().mockResolvedValue(undefined)
        }
      },
      tabs: {
        query: tabsQuery,
        get: tabsGet,
        sendMessage,
        onActivated: {
          addListener: vi.fn((listener) => {
            onActivatedListener = listener;
          })
        },
        onUpdated: {
          addListener: vi.fn()
        },
        onRemoved: {
          addListener: vi.fn()
        }
      }
    } as unknown as typeof chrome;

    await import("./service-worker");

    return {
      actionClickListener,
      runtimeMessageListener,
      onActivatedListener,
      executeScript,
      open,
      close,
      sendMessage,
      tabsQuery,
      tabsGet
    };
  };

  it("injects the built content script files when opening the side panel from the action button", async () => {
    const { actionClickListener, executeScript, open, close } = await setup();

    actionClickListener?.({ id: 7, windowId: 3, url: "https://example.com" } as chrome.tabs.Tab);

    expect(open).toHaveBeenCalledWith({ windowId: 3 });
    expect(close).not.toHaveBeenCalled();
    await vi.waitFor(() => {
      expect(executeScript).toHaveBeenCalledWith({
        target: { tabId: 7 },
        files: [contentScriptFile]
      });
    });
  });

  it("re-injects the active tab when the side panel page re-announces itself after a worker restart", async () => {
    const { runtimeMessageListener, executeScript } = await setup();
    const sendResponse = vi.fn();

    runtimeMessageListener?.(
      {
        type: "xpath-tools:panel-mounted",
        windowId: 3
      },
      {} as chrome.runtime.MessageSender,
      sendResponse
    );

    await vi.waitFor(() => {
      expect(executeScript).toHaveBeenCalledWith({
        target: { tabId: 7 },
        files: [contentScriptFile]
      });
    });
  });

  it("injects the current page from the manual inject action even without prior in-memory open state", async () => {
    const { runtimeMessageListener, executeScript } = await setup();
    const sendResponse = vi.fn();

    runtimeMessageListener?.(
      {
        type: "xpath-tools:inject-current-page"
      },
      {} as chrome.runtime.MessageSender,
      sendResponse
    );

    await vi.waitFor(() => {
      expect(executeScript).toHaveBeenCalledWith({
        target: { tabId: 7 },
        files: [contentScriptFile]
      });
    });
  });

  it("auto-injects the newly active tab while the side panel is open", async () => {
    const { runtimeMessageListener, onActivatedListener, executeScript, tabsGet } = await setup();
    const sendResponse = vi.fn();

    runtimeMessageListener?.(
      {
        type: "xpath-tools:panel-mounted",
        windowId: 3
      },
      {} as chrome.runtime.MessageSender,
      sendResponse
    );

    await vi.waitFor(() => {
      expect(executeScript).toHaveBeenCalledTimes(1);
    });

    onActivatedListener?.({
      tabId: 8,
      windowId: 3
    } as chrome.tabs.TabActiveInfo);

    expect(tabsGet).toHaveBeenCalledWith(8);
    await vi.waitFor(() => {
      expect(executeScript).toHaveBeenCalledWith({
        target: { tabId: 8 },
        files: [contentScriptFile]
      });
    });
  });

  it("reports the current page as injected when the content runtime responds after a worker restart", async () => {
    const { runtimeMessageListener, sendMessage } = await setup();
    const sendResponse = vi.fn();

    sendMessage.mockResolvedValueOnce({
      bestCandidate: null,
      alternatives: [],
      bestMatchExpression: "",
      matchedText: "",
      error: null
    });

    runtimeMessageListener?.(
      {
        type: "xpath-tools:get-runtime-status"
      },
      {} as chrome.runtime.MessageSender,
      sendResponse
    );

    await vi.waitFor(() => {
      expect(sendMessage).toHaveBeenCalledWith(7, {
        type: "xpath-tools:get-panel-state"
      });
      expect(sendResponse).toHaveBeenCalledWith(
        expect.objectContaining({
          currentPageInjected: true
        })
      );
    });
  });
});

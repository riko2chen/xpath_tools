import { createRoot } from "react-dom/client";
import App from "../panel/App";
import type { XPathToolsMessage, RuntimeStatusPayload } from "../runtime/messages";
import "../panel/panel.css";

const PANEL_UPDATE_EVENT = "xpath-tools:panel-update";
const CLEAR_HIGHLIGHT_EVENT = "xpath-tools:clear-highlight";
const EVALUATE_XPATH_EVENT = "xpath-tools:evaluate-xpath";
const RUNTIME_STATUS_EVENT = "xpath-tools:runtime-status";
const TOGGLE_AUTO_INJECT_EVENT = "xpath-tools:toggle-auto-inject";
const REQUEST_INJECT_EVENT = "xpath-tools:request-inject-current-page";
const ADD_DOMAIN_RULE_EVENT = "xpath-tools:add-domain-rule";

const EMPTY_PANEL_STATE = {
  bestCandidate: null,
  alternatives: [],
  bestMatchExpression: "",
  matchedText: "",
  error: null
};

const getActiveTabId = async () => {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });

  return tab?.id;
};

const getCurrentWindowId = async () => {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });

  return tab?.windowId;
};

const bootstrapBridge = async () => {
  const announcePanelMounted = async () => {
    const windowId = await getCurrentWindowId();
    if (typeof windowId !== "number") {
      return;
    }

    await chrome.runtime.sendMessage({
      type: "xpath-tools:panel-mounted",
      windowId
    } satisfies XPathToolsMessage);
  };

  const syncRuntimeStatus = async () => {
    let response: unknown;
    try {
      response = await chrome.runtime.sendMessage({
        type: "xpath-tools:get-runtime-status"
      } satisfies XPathToolsMessage);
    } catch {
      return;
    }

    if (response) {
      window.dispatchEvent(
        new CustomEvent(RUNTIME_STATUS_EVENT, {
          detail: response as RuntimeStatusPayload
        })
      );
    }
  };

  const syncCurrentTabState = async () => {
    const tabId = await getActiveTabId();
    if (typeof tabId !== "number") {
      window.dispatchEvent(
        new CustomEvent(PANEL_UPDATE_EVENT, {
          detail: EMPTY_PANEL_STATE
        })
      );
      return;
    }

    let response: unknown;
    try {
      response = await chrome.tabs.sendMessage(tabId, {
        type: "xpath-tools:get-panel-state"
      } satisfies XPathToolsMessage);
    } catch {
      window.dispatchEvent(
        new CustomEvent(PANEL_UPDATE_EVENT, {
          detail: EMPTY_PANEL_STATE
        })
      );
      return;
    }

    if (response) {
      window.dispatchEvent(
        new CustomEvent(PANEL_UPDATE_EVENT, {
          detail: response
        })
      );
    }
  };

  const handleRuntimeMessage = (
    message: XPathToolsMessage,
    sender: chrome.runtime.MessageSender
  ) => {
    if (message.type !== "xpath-tools:panel-update") {
      return;
    }

    void getActiveTabId().then((activeTabId) => {
      if (typeof activeTabId !== "number" || sender.tab?.id !== activeTabId) {
        return;
      }

      window.dispatchEvent(
        new CustomEvent(PANEL_UPDATE_EVENT, {
          detail: message.payload
        })
      );
    });
  };

  const forwardToContentScript = async (message: XPathToolsMessage) => {
    const tabId = await getActiveTabId();
    if (typeof tabId !== "number") {
      return;
    }

    try {
      await chrome.tabs.sendMessage(tabId, message);
    } catch {
      // Ignore tabs that do not have the content runtime injected yet.
    }
  };

  chrome.runtime.onMessage.addListener(handleRuntimeMessage);
  chrome.tabs.onActivated.addListener(() => {
    void announcePanelMounted();
    void syncCurrentTabState();
    void syncRuntimeStatus();
  });
  chrome.tabs.onUpdated.addListener((_tabId, info) => {
    if (info.status === "complete") {
      void announcePanelMounted();
      void syncCurrentTabState();
      void syncRuntimeStatus();
    }
  });
  chrome.storage?.onChanged?.addListener((changes, areaName) => {
    if (
      areaName === "local" &&
      (changes.autoInject || changes.whitelist || changes.blacklist)
    ) {
      void syncRuntimeStatus();
    }
  });

  window.addEventListener(EVALUATE_XPATH_EVENT, ((event: Event) => {
    const customEvent = event as CustomEvent<{ expression: string }>;
    void forwardToContentScript({
      type: "xpath-tools:evaluate-xpath",
      expression: customEvent.detail.expression
    });
  }) as EventListener);

  window.addEventListener(CLEAR_HIGHLIGHT_EVENT, (() => {
    void forwardToContentScript({
      type: "xpath-tools:clear-highlight"
    });
  }) as EventListener);

  window.addEventListener(TOGGLE_AUTO_INJECT_EVENT, ((event: Event) => {
    const customEvent = event as CustomEvent<{ enabled: boolean }>;
    void chrome.runtime
      .sendMessage({
        type: "xpath-tools:set-auto-inject",
        enabled: customEvent.detail.enabled
      } satisfies XPathToolsMessage)
      .then(() => syncRuntimeStatus());
  }) as EventListener);

  window.addEventListener(REQUEST_INJECT_EVENT, (() => {
    void chrome.runtime
      .sendMessage({
        type: "xpath-tools:inject-current-page"
      } satisfies XPathToolsMessage)
      .then(async () => {
        await syncRuntimeStatus();
        await syncCurrentTabState();
      });
  }) as EventListener);

  window.addEventListener(ADD_DOMAIN_RULE_EVENT, ((event: Event) => {
    const customEvent = event as CustomEvent<{ list: "whitelist" | "blacklist"; domain: string }>;
    void chrome.runtime
      .sendMessage({
        type: "xpath-tools:add-domain-rule",
        list: customEvent.detail.list,
        domain: customEvent.detail.domain
      } satisfies XPathToolsMessage)
      .then(() => syncRuntimeStatus());
  }) as EventListener);

  const windowId = await getCurrentWindowId();
  if (typeof windowId === "number") {
    await announcePanelMounted();

    window.addEventListener("beforeunload", () => {
      void chrome.runtime.sendMessage({
        type: "xpath-tools:panel-unmounted",
        windowId
      } satisfies XPathToolsMessage);
    });
  }

  await syncCurrentTabState();
  await syncRuntimeStatus();
};

const mount = document.getElementById("root");

if (!mount) {
  throw new Error("Missing side panel root");
}

const root = createRoot(mount);
root.render(<App />);

void bootstrapBridge();

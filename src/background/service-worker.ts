import contentScriptFile from "../content/index.tsx?script";
import { evaluateInjectionPolicy } from "../domain/url/injectionPolicy";
import type { XPathToolsMessage, RuntimeStatusPayload } from "../runtime/messages";
import {
  loadPreferences,
  saveAutoInjectPreference,
  saveDomainListPreference
} from "../storage/preferences";

const handleInstalled = () => {
  console.info("XPath Tools service worker initialized");
};

export const getContentScriptFiles = () => [contentScriptFile];
const openWindowIds = new Set<number>();
const injectedTabWindowIds = new Map<number, number>();

const setPanelOpenForWindow = (windowId: number, isOpen: boolean) => {
  if (isOpen) {
    openWindowIds.add(windowId);
    return;
  }

  openWindowIds.delete(windowId);
};

const getActiveTab = async (windowId?: number) => {
  const [tab] = await chrome.tabs.query({
    active: true,
    ...(typeof windowId === "number" ? { windowId } : { currentWindow: true })
  });

  return tab;
};

const markInjected = (tabId: number, windowId: number) => {
  injectedTabWindowIds.set(tabId, windowId);
};

const clearInjected = (tabId: number) => {
  injectedTabWindowIds.delete(tabId);
};

const hasInjectedRuntime = async (tabId: number) => {
  try {
    const response = await chrome.tabs.sendMessage(tabId, {
      type: "xpath-tools:get-panel-state"
    } satisfies XPathToolsMessage);
    return typeof response === "object" && response !== null;
  } catch {
    return false;
  }
};

const injectTab = async (tab: chrome.tabs.Tab) => {
  if (typeof tab.id !== "number" || typeof tab.windowId !== "number") {
    return false;
  }

  if (await hasInjectedRuntime(tab.id)) {
    markInjected(tab.id, tab.windowId);
    return true;
  }

  const files = getContentScriptFiles();
  if (files.length === 0) {
    return false;
  }

  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files
  });

  markInjected(tab.id, tab.windowId);
  return true;
};

const destroyTabRuntime = async (tabId: number) => {
  try {
    await chrome.tabs.sendMessage(tabId, {
      type: "xpath-tools:destroy-runtime"
    } satisfies XPathToolsMessage);
  } catch {
    // Ignore tabs that have no active runtime.
  }

  clearInjected(tabId);
};

const destroyWindowRuntimes = async (windowId: number) => {
  const targets = Array.from(injectedTabWindowIds.entries())
    .filter(([, injectedWindowId]) => injectedWindowId === windowId)
    .map(([tabId]) => tabId);

  await Promise.all(targets.map((tabId) => destroyTabRuntime(tabId)));
};

const buildRuntimeStatus = async (windowId?: number): Promise<RuntimeStatusPayload> => {
  const preferences = await loadPreferences();
  const tab = await getActiveTab(windowId);
  const policy = evaluateInjectionPolicy(tab?.url, preferences);
  const isInjected =
    typeof tab?.id === "number"
      ? injectedTabWindowIds.has(tab.id) || (await hasInjectedRuntime(tab.id))
      : false;

  if (typeof tab?.id === "number" && typeof tab.windowId === "number" && isInjected) {
    markInjected(tab.id, tab.windowId);
  }

  return {
    autoInject: preferences.autoInject,
    currentPageInjected: isInjected,
    currentDomain: policy.hostname,
    supported: policy.supported,
    reason: policy.supported && isInjected ? "eligible" : policy.reason
  };
};

const maybeAutoInjectTab = async (tab: chrome.tabs.Tab | undefined) => {
  if (!tab || typeof tab.id !== "number" || typeof tab.windowId !== "number") {
    return false;
  }

  if (!openWindowIds.has(tab.windowId)) {
    return false;
  }

  const preferences = await loadPreferences();
  const policy = evaluateInjectionPolicy(tab.url, preferences);
  if (!policy.autoInjectAllowed) {
    return false;
  }

  return injectTab(tab);
};

const handleActionClick = async (tab: chrome.tabs.Tab) => {
  if (typeof tab.windowId !== "number") {
    return;
  }

  if (openWindowIds.has(tab.windowId)) {
    await chrome.sidePanel.close({
      windowId: tab.windowId
    });
    setPanelOpenForWindow(tab.windowId, false);
    await destroyWindowRuntimes(tab.windowId);
    return;
  }

  await chrome.sidePanel.open({
    windowId: tab.windowId
  });
  setPanelOpenForWindow(tab.windowId, true);
  await maybeAutoInjectTab(tab);
};

chrome.runtime.onInstalled.addListener(handleInstalled);
chrome.sidePanel?.onOpened?.addListener((info) => {
  setPanelOpenForWindow(info.windowId, true);
  void getActiveTab(info.windowId).then((tab) => maybeAutoInjectTab(tab));
});
chrome.sidePanel?.onClosed?.addListener((info) => {
  setPanelOpenForWindow(info.windowId, false);
  void destroyWindowRuntimes(info.windowId);
});
chrome.action.onClicked.addListener((tab) => {
  void handleActionClick(tab);
});
chrome.tabs.onActivated.addListener(({ tabId, windowId }) => {
  if (!openWindowIds.has(windowId)) {
    return;
  }

  void chrome.tabs.get(tabId).then((tab) => maybeAutoInjectTab(tab));
});
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "loading") {
    clearInjected(tabId);
    return;
  }

  if (changeInfo.status === "complete") {
    void maybeAutoInjectTab(tab);
  }
});
chrome.tabs.onRemoved.addListener((tabId) => {
  clearInjected(tabId);
});
chrome.runtime.onMessage.addListener((
  message: XPathToolsMessage,
  _sender,
  sendResponse
) => {
  if (message.type === "xpath-tools:get-runtime-status") {
    void buildRuntimeStatus().then(sendResponse);
    return true;
  }

  if (message.type === "xpath-tools:set-auto-inject") {
    void (async () => {
      await saveAutoInjectPreference(message.enabled);
      if (message.enabled) {
        const tab = await getActiveTab();
        await maybeAutoInjectTab(tab);
      }
      sendResponse(await buildRuntimeStatus());
    })();
    return true;
  }

  if (message.type === "xpath-tools:inject-current-page") {
    void (async () => {
      const tab = await getActiveTab();
      if (tab) {
        await injectTab(tab);
      }
      sendResponse(await buildRuntimeStatus());
    })();
    return true;
  }

  if (message.type === "xpath-tools:add-domain-rule") {
    void (async () => {
      const preferences = await loadPreferences();
      const current = preferences[message.list];
      const next = Array.from(new Set([...current, message.domain.trim().toLowerCase()])).filter(Boolean);
      await saveDomainListPreference(message.list, next);
      const tab = await getActiveTab();
      if (tab && typeof tab.id === "number") {
        const policy = evaluateInjectionPolicy(tab.url, {
          ...preferences,
          [message.list]: next
        });
        if (!policy.autoInjectAllowed && injectedTabWindowIds.has(tab.id)) {
          await destroyTabRuntime(tab.id);
        }
      }
      sendResponse(await buildRuntimeStatus());
    })();
    return true;
  }

  if (message.type === "xpath-tools:panel-mounted") {
    setPanelOpenForWindow(message.windowId, true);
    void getActiveTab(message.windowId).then((tab) => maybeAutoInjectTab(tab));
    sendResponse({ ok: true });
    return true;
  }

  if (message.type === "xpath-tools:panel-unmounted") {
    setPanelOpenForWindow(message.windowId, false);
    void destroyWindowRuntimes(message.windowId);
    sendResponse({ ok: true });
    return true;
  }

  return false;
});

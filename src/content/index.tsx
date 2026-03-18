import { createHighlightOverlay } from "../page/highlightOverlay";
import { createHoverInspector } from "../page/hoverInspector";
import { createPageStateBridge } from "../page/pageStateBridge";
import type { XPathToolsMessage } from "../runtime/messages";
import { loadPreferences, THEME_TOKENS, type Preferences } from "../storage/preferences";
import type { PanelState } from "../state/store";

type RuntimeState = {
  initialized: boolean;
  preferences: Preferences;
  latestPayload: Pick<
    PanelState,
    "bestCandidate" | "alternatives" | "bestMatchExpression" | "matchedText" | "error"
  >;
  cleanup?: () => void;
};

type XPathToolsWindow = Window & {
  __xpathToolsRuntime__?: RuntimeState;
};

const PANEL_UPDATE_EVENT = "xpath-tools:panel-update";
const EVALUATE_XPATH_EVENT = "xpath-tools:evaluate-xpath";

const getRuntime = () => (window as XPathToolsWindow).__xpathToolsRuntime__;

const setRuntime = (runtime: RuntimeState) => {
  (window as XPathToolsWindow).__xpathToolsRuntime__ = runtime;
};

const clearRuntime = () => {
  delete (window as XPathToolsWindow).__xpathToolsRuntime__;
};

const cleanupLegacyInjectedLayout = () => {
  const wrapper = document.getElementById("xpath-tools-page-wrapper");
  if (wrapper?.parentNode === document.body) {
    while (wrapper.firstChild) {
      document.body.insertBefore(wrapper.firstChild, wrapper);
    }
    wrapper.remove();
  }

  document.getElementById("xpath-tools-host")?.remove();
  document.getElementById("xpath-tools-host-style")?.remove();
  document.documentElement.classList.remove("xpath-tools-hosted");
  document.documentElement.classList.remove("xpath-tools-hosted--open");
};

const createInitialPayload = (): RuntimeState["latestPayload"] => ({
  bestCandidate: null,
  alternatives: [],
  bestMatchExpression: "",
  matchedText: "",
  error: null
});

export const initializeContentRuntime = async () => {
  const existingRuntime = getRuntime();
  if (existingRuntime?.initialized) {
    return existingRuntime;
  }

  cleanupLegacyInjectedLayout();

  const preferences = await loadPreferences();
  const overlay = createHighlightOverlay(THEME_TOKENS[preferences.theme]);
  const bridge = createPageStateBridge({
    overlay,
    getPreferences: () => {
      const runtime = getRuntime();
      return {
        disableTextMatching: runtime?.preferences.disableTextMatching ?? true,
        disableLabelMatching: runtime?.preferences.disableLabelMatching ?? true
      };
    }
  });
  const inspector = createHoverInspector({
    onTargetChange: (element) => {
      bridge.setHoveredElement(element);
    }
  });

  const runtime: RuntimeState = {
    initialized: true,
    preferences,
    latestPayload: createInitialPayload()
  };

  const handlePanelUpdate = (event: Event) => {
    const customEvent = event as CustomEvent<RuntimeState["latestPayload"]>;
    runtime.latestPayload = customEvent.detail;
    void chrome.runtime?.sendMessage({
      type: "xpath-tools:panel-update",
      payload: customEvent.detail
    } satisfies XPathToolsMessage);
  };

  const handleRuntimeMessage = (
    message: XPathToolsMessage,
    _sender: chrome.runtime.MessageSender,
    sendResponse: (response?: unknown) => void
  ) => {
    if (message.type === "xpath-tools:get-panel-state") {
      sendResponse(runtime.latestPayload);
      return true;
    }

    if (message.type === "xpath-tools:evaluate-xpath") {
      window.dispatchEvent(
        new CustomEvent(EVALUATE_XPATH_EVENT, {
          detail: { expression: message.expression }
        })
      );
      sendResponse({ ok: true });
      return true;
    }

    if (message.type === "xpath-tools:clear-highlight") {
      overlay.clear();
      sendResponse({ ok: true });
      return true;
    }

    if (message.type === "xpath-tools:destroy-runtime") {
      runtime.cleanup?.();
      clearRuntime();
      sendResponse({ ok: true });
      return true;
    }

    return false;
  };

  const handleStorageChange = (
    changes: Record<string, chrome.storage.StorageChange>,
    areaName: string
  ) => {
    if (areaName !== "local") {
      return;
    }

    const nextPreferences: Preferences = {
      ...runtime.preferences,
      theme: (changes.theme?.newValue as Preferences["theme"] | undefined) ?? runtime.preferences.theme,
      language:
        (changes.language?.newValue as Preferences["language"] | undefined) ??
        runtime.preferences.language,
      disableTextMatching:
        (changes.disableTextMatching?.newValue as boolean | undefined) ??
        runtime.preferences.disableTextMatching,
      disableLabelMatching:
        (changes.disableLabelMatching?.newValue as boolean | undefined) ??
        runtime.preferences.disableLabelMatching
    };

    runtime.preferences = nextPreferences;
    overlay.setTheme(THEME_TOKENS[nextPreferences.theme]);
  };

  window.addEventListener(PANEL_UPDATE_EVENT, handlePanelUpdate as EventListener);
  chrome.runtime?.onMessage.addListener(handleRuntimeMessage);
  chrome.storage?.onChanged.addListener(handleStorageChange);

  runtime.cleanup = () => {
    window.removeEventListener(PANEL_UPDATE_EVENT, handlePanelUpdate as EventListener);
    chrome.runtime?.onMessage.removeListener(handleRuntimeMessage);
    chrome.storage?.onChanged.removeListener(handleStorageChange);
    inspector.cleanup();
    bridge.cleanup();
    overlay.cleanup();
  };

  setRuntime(runtime);
  return runtime;
};

export const onExecute = () => {
  void initializeContentRuntime();
};

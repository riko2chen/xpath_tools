import { useEffect, useState } from "react";
import { getMessage, type Locale } from "../i18n/config";
import type { RuntimeStatusPayload } from "../runtime/messages";
import { updateBestMatchExpression } from "../state/actions";
import { createInitialPanelState, type PanelState } from "../state/store";
import { applyThemeToDocument, loadPreferences, saveLanguagePreference } from "../storage/preferences";
import BestMatchInput from "./components/BestMatchInput";
import LanguageSwitcher from "./components/LanguageSwitcher";
import MatchedTextCard from "./components/MatchedTextCard";
import MoreOptionsCard from "./components/MoreOptionsCard";

type AppProps = {
  initialState?: PanelState;
};

const RUNTIME_STATUS_EVENT = "xpath-tools:runtime-status";
const TOGGLE_AUTO_INJECT_EVENT = "xpath-tools:toggle-auto-inject";
const REQUEST_INJECT_EVENT = "xpath-tools:request-inject-current-page";
const ADD_DOMAIN_RULE_EVENT = "xpath-tools:add-domain-rule";
const SHOW_TOAST_EVENT = "xpath-tools:show-toast";

const createInitialRuntimeStatus = (): RuntimeStatusPayload => ({
  autoInject: true,
  currentPageInjected: false,
  currentDomain: null,
  supported: false,
  reason: "unsupported"
});

const App = ({ initialState }: AppProps) => {
  const [state, setState] = useState(() => initialState ?? createInitialPanelState());
  const [runtimeStatus, setRuntimeStatus] = useState<RuntimeStatusPayload>(createInitialRuntimeStatus);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const bestMatchValue = state.bestMatchExpression;
  const alternatives = state.alternatives;

  useEffect(() => {
    void loadPreferences().then((preferences) => {
      setState((currentState) => ({
        ...currentState,
        theme: preferences.theme,
        language: preferences.language
      }));
      setRuntimeStatus((currentStatus) => ({
        ...currentStatus,
        autoInject: preferences.autoInject
      }));
    });
  }, []);

  useEffect(() => {
    applyThemeToDocument(state.theme);
  }, [state.theme]);

  useEffect(() => {
    if (!state.bestCandidate && !state.matchedText) {
      window.dispatchEvent(new CustomEvent("xpath-tools:clear-highlight"));
    }
  }, [state.bestCandidate, state.matchedText]);

  useEffect(() => {
    const handlePanelUpdate = (
      event: Event
    ) => {
      const customEvent = event as CustomEvent<{
        bestCandidate: PanelState["bestCandidate"];
        alternatives: PanelState["alternatives"];
        bestMatchExpression: string;
        matchedText: string;
        error: string | null;
      }>;

      setState((currentState) => ({
        ...currentState,
        bestCandidate: customEvent.detail.bestCandidate,
        bestMatchExpression: customEvent.detail.bestMatchExpression,
        alternatives: customEvent.detail.alternatives,
        matchedText: customEvent.detail.matchedText,
        error: customEvent.detail.error,
        pendingEvaluation: false
      }));
    };

    window.addEventListener("xpath-tools:panel-update", handlePanelUpdate as EventListener);

    return () => {
      window.removeEventListener("xpath-tools:panel-update", handlePanelUpdate as EventListener);
    };
  }, []);

  useEffect(() => {
    const handleRuntimeStatus = (event: Event) => {
      const customEvent = event as CustomEvent<RuntimeStatusPayload>;
      setRuntimeStatus(customEvent.detail);
    };

    window.addEventListener(RUNTIME_STATUS_EVENT, handleRuntimeStatus as EventListener);

    return () => {
      window.removeEventListener(RUNTIME_STATUS_EVENT, handleRuntimeStatus as EventListener);
    };
  }, []);

  useEffect(() => {
    const handleStorageChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string
    ) => {
      if (areaName !== "local") {
        return;
      }

      setState((currentState) => ({
        ...currentState,
        theme: (changes.theme?.newValue as typeof currentState.theme | undefined) ?? currentState.theme,
        language:
          (changes.language?.newValue as typeof currentState.language | undefined) ??
          currentState.language
      }));
      setRuntimeStatus((currentStatus) => ({
        ...currentStatus,
        autoInject:
          (changes.autoInject?.newValue as boolean | undefined) ?? currentStatus.autoInject
      }));
    };

    chrome.storage?.onChanged.addListener(handleStorageChange);

    return () => {
      chrome.storage?.onChanged.removeListener(handleStorageChange);
    };
  }, []);

  useEffect(() => {
    let timeoutId = 0;

    const handleToast = (event: Event) => {
      const customEvent = event as CustomEvent<{ kind?: string }>;
      if (customEvent.detail?.kind !== "copy-success") {
        return;
      }

      window.clearTimeout(timeoutId);
      setToastMessage(t("copiedToast"));
      timeoutId = window.setTimeout(() => {
        setToastMessage(null);
      }, 1400);
    };

    window.addEventListener(SHOW_TOAST_EVENT, handleToast as EventListener);

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener(SHOW_TOAST_EVENT, handleToast as EventListener);
    };
  }, [state.language]);

  const t = (key: Parameters<typeof getMessage>[1]) => getMessage(state.language, key);
  const statusMessage =
    runtimeStatus.currentPageInjected
      ? t("injectionInjected")
      : runtimeStatus.reason === "blacklist"
        ? t("injectionBlocked")
        : runtimeStatus.reason === "whitelist"
          ? t("injectionWhitelist")
          : runtimeStatus.reason === "unsupported"
            ? t("injectionUnsupported")
            : t("injectionIdle");

  return (
    <div className="xpath-panel">
      <div className="xpath-panel__toolbar">
        <div className="xpath-panel__lang">
          <span className="xpath-panel__label">{t("language")}</span>
          <LanguageSwitcher
            label={t("language")}
            value={state.language}
            onChange={(language) => {
              const nextLanguage = language as Locale;
              setState((currentState) => ({
                ...currentState,
                language: nextLanguage
              }));
              void saveLanguagePreference(nextLanguage);
            }}
          />
        </div>
        <button
          aria-label="Open settings"
          className="xpath-panel__settings-button"
          type="button"
          onClick={() => {
            void chrome.runtime.openOptionsPage();
          }}
        >
          <svg aria-hidden="true" className="xpath-panel__settings-icon" viewBox="0 0 24 24">
            <path
              d="M10.33 1.96c.53-1.08 1.81-1.08 2.34 0l.76 1.57c.22.46.66.79 1.17.9l1.73.37c1.19.25 1.59 1.71.69 2.52l-1.3 1.17c-.38.34-.54.86-.44 1.36l.34 1.77c.23 1.2-.8 2.14-1.89 1.73L12.1 12.8a1.68 1.68 0 0 0-1.2 0l-1.63.55c-1.1.37-2.13-.53-1.89-1.73l.34-1.77c.1-.5-.06-1.02-.44-1.36L6 7.32c-.9-.81-.5-2.27.69-2.52l1.73-.37c.5-.11.95-.44 1.17-.9l.74-1.57Z"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
            />
            <circle cx="12" cy="7.9" r="1.9" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
      </div>

      <section className="xpath-panel__section xpath-panel__runtime">
        <div className="xpath-panel__section-header">
          <h2>{t("pageInjection")}</h2>
          <span className="xpath-panel__chip">{statusMessage}</span>
        </div>
        <label className="xpath-panel__runtime-toggle">
          <span>{t("autoApply")}</span>
          <input
            aria-label={t("autoApply")}
            checked={runtimeStatus.autoInject}
            type="checkbox"
            onChange={(event) => {
              window.dispatchEvent(
                new CustomEvent(TOGGLE_AUTO_INJECT_EVENT, {
                  detail: { enabled: event.target.checked }
                })
              );
            }}
          />
        </label>
        <div className="xpath-panel__runtime-actions">
          <button
            className="xpath-panel__action-button xpath-panel__action-button--primary"
            type="button"
            onClick={() => {
              window.dispatchEvent(new CustomEvent(REQUEST_INJECT_EVENT));
            }}
          >
            {t("injectCurrentPage")}
          </button>
        </div>
        <div className="xpath-panel__runtime-domain">
          <span className="xpath-panel__label">{t("currentDomain")}</span>
          <strong>{runtimeStatus.currentDomain ?? t("unknownDomain")}</strong>
        </div>
        <div className="xpath-panel__runtime-actions">
          <button
            className="xpath-panel__action-button"
            disabled={!runtimeStatus.currentDomain}
            type="button"
            onClick={() => {
              if (!runtimeStatus.currentDomain) {
                return;
              }
              window.dispatchEvent(
                new CustomEvent(ADD_DOMAIN_RULE_EVENT, {
                  detail: {
                    list: "whitelist",
                    domain: runtimeStatus.currentDomain
                  }
                })
              );
            }}
          >
            {t("addToWhitelist")}
          </button>
          <button
            className="xpath-panel__action-button"
            disabled={!runtimeStatus.currentDomain}
            type="button"
            onClick={() => {
              if (!runtimeStatus.currentDomain) {
                return;
              }
              window.dispatchEvent(
                new CustomEvent(ADD_DOMAIN_RULE_EVENT, {
                  detail: {
                    list: "blacklist",
                    domain: runtimeStatus.currentDomain
                  }
                })
              );
            }}
          >
            {t("addToBlacklist")}
          </button>
        </div>
      </section>
      <BestMatchInput
        title={t("bestMatch")}
        label={t("bestMatch")}
        hint={bestMatchValue ? undefined : t("bestMatchHint")}
        pendingLabel="Pending XPath re-evaluation"
        value={bestMatchValue}
        pending={state.pendingEvaluation}
        onChange={(value) => {
          setState((currentState) => updateBestMatchExpression(currentState, value));
          window.dispatchEvent(
            new CustomEvent("xpath-tools:evaluate-xpath", {
              detail: { expression: value }
            })
          );
        }}
        onFocus={(value) => {
          if (!value.trim()) {
            return;
          }
          window.dispatchEvent(
            new CustomEvent("xpath-tools:evaluate-xpath", {
              detail: { expression: value }
            })
          );
        }}
      />

      <MatchedTextCard title={t("matchedText")} label="Matched Text" value={state.matchedText} />

      {!state.bestCandidate ? (
        <section className="xpath-panel__section xpath-panel__empty">
          <p>{t("noSelection")}</p>
        </section>
      ) : null}

      <MoreOptionsCard
        title={t("moreOptions")}
        countLabel={(count) => `${count} alternatives`}
        alternatives={alternatives}
      />

      {toastMessage ? (
        <div className="xpath-panel__toast" role="status" aria-live="polite">
          {toastMessage}
        </div>
      ) : null}
    </div>
  );
};

export default App;

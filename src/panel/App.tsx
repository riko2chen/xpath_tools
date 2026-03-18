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
  const injectionTitle = `${t("pageInjection")}${statusMessage}`;
  const canInjectCurrentPage = !runtimeStatus.currentPageInjected && runtimeStatus.supported;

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
          <svg aria-hidden="true" className="xpath-panel__settings-icon" viewBox="-103.98 -103.98 680.58 680.58" fill="currentColor">
            <path d="M472.615,274.117V198.4l-55.335-9.255c-4.332-16.64-10.929-32.492-19.692-47.458L430.178,96l-53.563-53.563 l-45.686,32.591c-14.966-8.763-30.917-15.36-47.557-19.692L274.215,0H198.4l-9.157,55.335 c-16.64,4.332-32.591,10.929-47.557,19.692L96,42.437L42.437,96l32.591,45.686c-8.763,14.966-15.36,30.818-19.692,47.458L0,198.4 v75.717l55.335,9.255c4.332,16.64,10.929,32.591,19.692,47.557l-32.591,45.686L96,430.178l45.686-32.689 c14.966,8.862,30.917,15.458,47.557,19.791l9.157,55.335h75.815l9.157-55.335c16.64-4.332,32.591-10.929,47.557-19.791 l45.686,32.689l53.563-53.563l-32.591-45.686c8.763-14.966,15.36-30.917,19.692-47.557L472.615,274.117z M236.308,334.769 c-54.252,0-98.462-44.209-98.462-98.462c0-54.351,44.209-98.462,98.462-98.462s98.462,44.111,98.462,98.462 C334.769,290.56,290.56,334.769,236.308,334.769z" />
          </svg>
        </button>
      </div>

      <section className="xpath-panel__section xpath-panel__runtime">
        <div className="xpath-panel__section-header">
          <h2>{injectionTitle}</h2>
          <button
            className="xpath-panel__action-button xpath-panel__action-button--primary xpath-panel__action-button--header"
            disabled={!canInjectCurrentPage}
            type="button"
            onClick={() => {
              if (!canInjectCurrentPage) {
                return;
              }
              window.dispatchEvent(new CustomEvent(REQUEST_INJECT_EVENT));
            }}
          >
            {t("injectCurrentPage")}
          </button>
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
        <div className="xpath-panel__runtime-domain">
          <span className="xpath-panel__label">{t("currentDomain")}</span>
          <strong>{runtimeStatus.currentDomain ?? t("unknownDomain")}</strong>
        </div>
        <div className="xpath-panel__runtime-actions">
          <button
            className="xpath-panel__action-button xpath-panel__action-button--tonal"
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
            className="xpath-panel__action-button xpath-panel__action-button--outline"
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

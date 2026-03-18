import { createRoot } from "react-dom/client";
import { useEffect, useState, type CSSProperties } from "react";
import {
  applyThemeToDocument,
  getThemeLabel,
  THEME_NAMES,
  THEME_TOKENS,
  loadPreferences,
  saveAutoInjectPreference,
  saveDomainListPreference,
  saveLanguagePreference,
  saveMatchingPreference,
  saveThemePreference,
  type DomainListKey,
  type Preferences
} from "../storage/preferences";
import { getMessage, type Locale } from "../i18n/config";
import LanguageSwitcher from "../panel/components/LanguageSwitcher";
import "./options.css";

const parseDomains = (value: string) =>
  value
    .split(/\n|,|;/)
    .map((entry) => entry.trim().toLowerCase().replace(/^\.+/, ""))
    .filter(Boolean);

export const OptionsApp = () => {
  const [preferences, setPreferences] = useState<Preferences | null>(null);
  const [whitelistInput, setWhitelistInput] = useState("");
  const [blacklistInput, setBlacklistInput] = useState("");

  useEffect(() => {
    void loadPreferences().then((nextPreferences) => {
      setPreferences(nextPreferences);
      setWhitelistInput(nextPreferences.whitelist.join("\n"));
      setBlacklistInput(nextPreferences.blacklist.join("\n"));
    });
  }, []);

  useEffect(() => {
    if (!preferences) {
      return;
    }

    applyThemeToDocument(preferences.theme);
  }, [preferences]);

  useEffect(() => {
    const handleStorageChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string
    ) => {
      if (areaName !== "local" || !preferences) {
        return;
      }

      const nextTheme = (changes.theme?.newValue as Preferences["theme"] | undefined) ?? preferences.theme;
      const nextLanguage =
        (changes.language?.newValue as Preferences["language"] | undefined) ?? preferences.language;

      setPreferences((current) =>
        current
          ? {
              ...current,
              theme: nextTheme,
              language: nextLanguage,
              autoInject:
                (changes.autoInject?.newValue as boolean | undefined) ?? current.autoInject,
              disableTextMatching:
                (changes.disableTextMatching?.newValue as boolean | undefined) ??
                current.disableTextMatching,
              disableLabelMatching:
                (changes.disableLabelMatching?.newValue as boolean | undefined) ??
                current.disableLabelMatching,
              whitelist: (changes.whitelist?.newValue as string[] | undefined) ?? current.whitelist,
              blacklist: (changes.blacklist?.newValue as string[] | undefined) ?? current.blacklist
            }
          : current
      );

      if (changes.whitelist?.newValue) {
        setWhitelistInput((changes.whitelist.newValue as string[]).join("\n"));
      }

      if (changes.blacklist?.newValue) {
        setBlacklistInput((changes.blacklist.newValue as string[]).join("\n"));
      }
    };

    chrome.storage?.onChanged.addListener(handleStorageChange);

    return () => {
      chrome.storage?.onChanged.removeListener(handleStorageChange);
    };
  }, [preferences]);

  if (!preferences) {
    return null;
  }

  const t = (key: Parameters<typeof getMessage>[1]) => getMessage(preferences.language, key);
  const isChinese = preferences.language === "zh-CN";
  const aboutVersionText = isChinese ? "版本 0.4.0" : "Version 0.4.0";
  const aboutPrivacyText = isChinese
    ? "本扩展不收集、存储或上传任何个人数据。"
    : "This extension does not collect, store, or upload any personal data.";
  const aboutCopyrightText = "Copyright © 2026 Riko. All rights reserved.";
  const openSourceUrl = "https://github.com/riko2chen/xpath_tools";

  const persistDomainList = async (key: DomainListKey, rawValue: string) => {
    const nextDomains = parseDomains(rawValue);
    setPreferences((current) =>
      current
        ? {
            ...current,
            [key]: nextDomains
          }
        : current
    );
    await saveDomainListPreference(key, nextDomains);
  };

  return (
    <main className="xpath-options">
      <div className="xpath-options__layout">
        <div className="xpath-options__toolbar">
          <div className="xpath-options__lang xpath-options__lang-card">
            <span className="xpath-options__label">{t("language")}</span>
            <LanguageSwitcher
              label={t("language")}
              value={preferences.language}
              onChange={(language) => {
                const nextLanguage = language as Locale;
                setPreferences((current) =>
                  current
                    ? {
                        ...current,
                        language: nextLanguage
                      }
                    : current
                );
                void saveLanguagePreference(nextLanguage);
              }}
            />
          </div>
        </div>

        <section className="xpath-options__hero">
          <h1>{t("settingsTitle")}</h1>
          <p>
            {t("settingsIntro")}
          </p>
        </section>

        <div className="xpath-options__grid">
          <section className="xpath-options__card">
            <h2>{t("matchingRules")}</h2>

            <label className="xpath-options__switch">
              <div>
                <strong>{t("optionsAutoApplyTitle")}</strong>
                <p>{t("optionsAutoApplyDescription")}</p>
              </div>
              <input
                className="xpath-options__toggle"
                type="checkbox"
                checked={preferences.autoInject}
                onChange={(event) => {
                  const value = event.target.checked;
                  setPreferences((current) =>
                    current
                      ? {
                          ...current,
                          autoInject: value
                        }
                      : current
                  );
                  void saveAutoInjectPreference(value);
                }}
              />
            </label>

            <label className="xpath-options__switch">
              <div>
                <strong>{t("optionsDisableTextTitle")}</strong>
                <p>{t("optionsDisableTextDescription")}</p>
              </div>
              <input
                className="xpath-options__toggle"
                type="checkbox"
                checked={preferences.disableTextMatching}
                onChange={(event) => {
                  const value = event.target.checked;
                  setPreferences((current) =>
                    current
                      ? {
                          ...current,
                          disableTextMatching: value
                        }
                      : current
                  );
                  void saveMatchingPreference("disableTextMatching", value);
                }}
              />
            </label>

            <label className="xpath-options__switch">
              <div>
                <strong>{t("optionsDisableLabelTitle")}</strong>
                <p>{t("optionsDisableLabelDescription")}</p>
              </div>
              <input
                className="xpath-options__toggle"
                type="checkbox"
                checked={preferences.disableLabelMatching}
                onChange={(event) => {
                  const value = event.target.checked;
                  setPreferences((current) =>
                    current
                      ? {
                          ...current,
                          disableLabelMatching: value
                        }
                      : current
                  );
                  void saveMatchingPreference("disableLabelMatching", value);
                }}
              />
            </label>

            <div className="xpath-options__textarea-group">
              <label className="xpath-options__textarea-label" htmlFor="whitelist">
                {t("whitelistDomains")}
              </label>
              <p>{t("domainListHelp")}</p>
              <textarea
                id="whitelist"
                className="xpath-options__textarea"
                value={whitelistInput}
                onChange={(event) => setWhitelistInput(event.target.value)}
              />
              <button
                className="xpath-options__action"
                type="button"
                onClick={() => {
                  void persistDomainList("whitelist", whitelistInput);
                }}
              >
                {t("saveWhitelist")}
              </button>
            </div>

            <div className="xpath-options__textarea-group">
              <label className="xpath-options__textarea-label" htmlFor="blacklist">
                {t("blacklistDomains")}
              </label>
              <p>{t("blacklistHelp")}</p>
              <textarea
                id="blacklist"
                className="xpath-options__textarea"
                value={blacklistInput}
                onChange={(event) => setBlacklistInput(event.target.value)}
              />
              <button
                className="xpath-options__action"
                type="button"
                onClick={() => {
                  void persistDomainList("blacklist", blacklistInput);
                }}
              >
                {t("saveBlacklist")}
              </button>
            </div>
          </section>

          <div className="xpath-options__side">
            <section className="xpath-options__card xpath-options__card--theme">
              <h2>{t("theme")}</h2>
              <div className="xpath-options__theme-grid">
                {THEME_NAMES.map((theme) => (
                  <button
                    key={theme}
                    className={`xpath-options__theme-button${
                      preferences.theme === theme ? " xpath-options__theme-button--active" : ""
                    }`}
                    type="button"
                    style={{ "--xpath-theme-swatch": THEME_TOKENS[theme].primary } as CSSProperties}
                    onClick={() => {
                      setPreferences((current) =>
                      current
                        ? {
                            ...current,
                            theme
                          }
                        : current
                      );
                      void saveThemePreference(theme);
                    }}
                  >
                    <span className="xpath-options__theme-swatch" aria-hidden="true" />
                    <span className="xpath-options__theme-name">
                      {getThemeLabel(preferences.language, theme)}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section className="xpath-options__card xpath-options__about">
              <h2>{t("aboutTitle")}</h2>
              <div>
                <strong>XPath Tools</strong>
                <p>{t("aboutDescription")}</p>
              </div>
              <div className="xpath-options__about-meta">
                <p>{aboutVersionText}</p>
                <p>{aboutPrivacyText}</p>
                <p>{aboutCopyrightText}</p>
              </div>
              <div className="xpath-options__actions">
                <a
                  className="xpath-options__link xpath-options__link--full"
                  href={openSourceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="xpath-options__link-title">{t("openSourceTitle")}</span>
                  <span className="xpath-options__link-url">{openSourceUrl}</span>
                </a>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
};

const mount = document.getElementById("root");

if (mount) {
  createRoot(mount).render(<OptionsApp />);
}

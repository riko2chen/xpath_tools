import { createHighlightOverlay } from "../page/highlightOverlay";
import {
  DEFAULT_PREFERENCES,
  applyThemeToDocument,
  loadPreferences,
  saveAutoInjectPreference,
  saveDomainListPreference,
  saveMatchingPreference,
  saveLanguagePreference,
  saveThemePreference,
  THEME_NAMES,
  THEME_TOKENS
} from "./preferences";

describe("preferences", () => {
  const getMock = vi.fn();
  const setMock = vi.fn();

  beforeEach(() => {
    getMock.mockReset();
    setMock.mockReset();

    globalThis.chrome = {
      storage: {
        local: {
          get: getMock,
          set: setMock
        } as unknown as chrome.storage.LocalStorageArea
      }
    } as typeof chrome;
  });

  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("uses pink as the default theme", async () => {
    getMock.mockResolvedValue({});

    const preferences = await loadPreferences();

    expect(preferences.theme).toBe(DEFAULT_PREFERENCES.theme);
    expect(preferences.theme).toBe("pink");
    expect(preferences.autoInject).toBe(true);
    expect(preferences.whitelist).toEqual([]);
    expect(preferences.blacklist).toEqual([]);
    expect(preferences.disableTextMatching).toBe(true);
    expect(preferences.disableLabelMatching).toBe(true);
  });

  it("exposes the full 12-color theme palette", () => {
    expect(THEME_NAMES).toHaveLength(12);
    expect(THEME_NAMES[0]).toBe("pink");
    expect(THEME_NAMES).toContain("deep-purple");
  });

  it("restores the saved theme from chrome.storage.local", async () => {
    getMock.mockResolvedValue({
      theme: "indigo",
      language: "zh-CN",
      autoInject: false,
      whitelist: ["example.com"],
      blacklist: ["blocked.example.com"],
      disableTextMatching: false,
      disableLabelMatching: false
    });

    const preferences = await loadPreferences();

    expect(preferences.theme).toBe("indigo");
    expect(preferences.language).toBe("zh-CN");
    expect(preferences.autoInject).toBe(false);
    expect(preferences.whitelist).toEqual(["example.com"]);
    expect(preferences.blacklist).toEqual(["blocked.example.com"]);
    expect(preferences.disableTextMatching).toBe(false);
    expect(preferences.disableLabelMatching).toBe(false);
  });

  it("persists theme changes and applies theme tokens to the highlight overlay", async () => {
    await saveThemePreference("indigo");

    expect(setMock).toHaveBeenCalledWith({ theme: "indigo" });

    const overlay = createHighlightOverlay(THEME_TOKENS.indigo);

    expect(overlay.element.style.borderTopColor).toBe("rgb(63, 81, 181)");
    expect(overlay.element.style.background).toBe(THEME_TOKENS.indigo.overlay);

    overlay.cleanup();
  });

  it("persists language changes", async () => {
    await saveLanguagePreference("zh-CN");

    expect(setMock).toHaveBeenCalledWith({ language: "zh-CN" });
  });

  it("persists XPath matching switches", async () => {
    await saveMatchingPreference("disableTextMatching", true);
    await saveMatchingPreference("disableLabelMatching", true);

    expect(setMock).toHaveBeenCalledWith({ disableTextMatching: true });
    expect(setMock).toHaveBeenCalledWith({ disableLabelMatching: true });
  });

  it("persists auto inject and domain list settings", async () => {
    await saveAutoInjectPreference(false);
    await saveDomainListPreference("whitelist", ["example.com"]);
    await saveDomainListPreference("blacklist", ["blocked.example.com"]);

    expect(setMock).toHaveBeenCalledWith({ autoInject: false });
    expect(setMock).toHaveBeenCalledWith({ whitelist: ["example.com"] });
    expect(setMock).toHaveBeenCalledWith({ blacklist: ["blocked.example.com"] });
  });

  it("applies theme variables directly to panel and options roots", () => {
    document.body.innerHTML = `
      <div class="xpath-panel"></div>
      <main class="xpath-options"></main>
    `;

    applyThemeToDocument("blue");

    const panel = document.querySelector(".xpath-panel") as HTMLElement | null;
    const options = document.querySelector(".xpath-options") as HTMLElement | null;

    expect(panel?.style.getPropertyValue("--xpath-primary")).toBe(THEME_TOKENS.blue.primary);
    expect(options?.style.getPropertyValue("--xpath-primary-container")).toBe(
      THEME_TOKENS.blue.primaryContainer
    );
  });
});

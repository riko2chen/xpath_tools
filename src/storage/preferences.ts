import { DEFAULT_LOCALE, type ExposedLocale, type Locale } from "../i18n/config";

export const THEME_NAMES = [
  "pink",
  "rose",
  "red",
  "deep-orange",
  "amber",
  "lime",
  "green",
  "teal",
  "cyan",
  "blue",
  "indigo",
  "deep-purple"
] as const;

export type ThemeName = (typeof THEME_NAMES)[number];

export const THEME_LABELS: Record<ExposedLocale, Record<ThemeName, string>> = {
  en: {
    pink: "Pink",
    rose: "Rose",
    red: "Red",
    "deep-orange": "Deep Orange",
    amber: "Amber",
    lime: "Lime",
    green: "Green",
    teal: "Teal",
    cyan: "Cyan",
    blue: "Blue",
    indigo: "Indigo",
    "deep-purple": "Deep Purple"
  },
  "zh-CN": {
    pink: "粉色",
    rose: "玫红",
    red: "红色",
    "deep-orange": "深橙",
    amber: "琥珀",
    lime: "青柠",
    green: "绿色",
    teal: "蓝绿",
    cyan: "青色",
    blue: "蓝色",
    indigo: "靛蓝",
    "deep-purple": "深紫"
  }
};

export const getThemeLabel = (locale: ExposedLocale, theme: ThemeName) =>
  THEME_LABELS[locale][theme];

export type ThemeTokens = {
  primary: string;
  primaryContainer: string;
  overlay: string;
};

export type Preferences = {
  theme: ThemeName;
  language: Locale;
  autoInject: boolean;
  whitelist: string[];
  blacklist: string[];
  disableTextMatching: boolean;
  disableLabelMatching: boolean;
};

export type DomainListKey = "whitelist" | "blacklist";

export const THEME_TOKENS: Record<ThemeName, ThemeTokens> = {
  pink: {
    primary: "#d81b60",
    primaryContainer: "#fce4ec",
    overlay: "rgba(216, 27, 96, 0.16)"
  },
  rose: {
    primary: "#e91e63",
    primaryContainer: "#fce4ec",
    overlay: "rgba(233, 30, 99, 0.16)"
  },
  red: {
    primary: "#e53935",
    primaryContainer: "#ffebee",
    overlay: "rgba(229, 57, 53, 0.16)"
  },
  "deep-orange": {
    primary: "#f4511e",
    primaryContainer: "#fbe9e7",
    overlay: "rgba(244, 81, 30, 0.16)"
  },
  amber: {
    primary: "#ffb300",
    primaryContainer: "#fff8e1",
    overlay: "rgba(255, 179, 0, 0.18)"
  },
  lime: {
    primary: "#9e9d24",
    primaryContainer: "#f9fbe7",
    overlay: "rgba(158, 157, 36, 0.18)"
  },
  green: {
    primary: "#43a047",
    primaryContainer: "#e8f5e9",
    overlay: "rgba(67, 160, 71, 0.16)"
  },
  teal: {
    primary: "#00897b",
    primaryContainer: "#e0f2f1",
    overlay: "rgba(0, 137, 123, 0.16)"
  },
  cyan: {
    primary: "#00acc1",
    primaryContainer: "#e0f7fa",
    overlay: "rgba(0, 172, 193, 0.16)"
  },
  blue: {
    primary: "#1e88e5",
    primaryContainer: "#e3f2fd",
    overlay: "rgba(30, 136, 229, 0.16)"
  },
  indigo: {
    primary: "#3f51b5",
    primaryContainer: "#e8eaf6",
    overlay: "rgba(63, 81, 181, 0.16)"
  },
  "deep-purple": {
    primary: "#6750a4",
    primaryContainer: "#ede7f6",
    overlay: "rgba(103, 80, 164, 0.16)"
  }
};

export const DEFAULT_PREFERENCES: Preferences = {
  theme: "pink",
  language: DEFAULT_LOCALE,
  autoInject: true,
  whitelist: [],
  blacklist: [],
  disableTextMatching: true,
  disableLabelMatching: true
};

const getStorageArea = () => globalThis.chrome?.storage?.local;

export const loadPreferences = async (): Promise<Preferences> => {
  const storage = getStorageArea();
  if (!storage) {
    return DEFAULT_PREFERENCES;
  }

  const result = await storage.get([
    "theme",
    "language",
    "autoInject",
    "whitelist",
    "blacklist",
    "disableTextMatching",
    "disableLabelMatching"
  ]);

  return {
    theme: (result.theme as ThemeName | undefined) ?? DEFAULT_PREFERENCES.theme,
    language: (result.language as Locale | undefined) ?? DEFAULT_PREFERENCES.language,
    autoInject: (result.autoInject as boolean | undefined) ?? DEFAULT_PREFERENCES.autoInject,
    whitelist: (result.whitelist as string[] | undefined) ?? DEFAULT_PREFERENCES.whitelist,
    blacklist: (result.blacklist as string[] | undefined) ?? DEFAULT_PREFERENCES.blacklist,
    disableTextMatching:
      (result.disableTextMatching as boolean | undefined) ??
      DEFAULT_PREFERENCES.disableTextMatching,
    disableLabelMatching:
      (result.disableLabelMatching as boolean | undefined) ??
      DEFAULT_PREFERENCES.disableLabelMatching
  };
};

export const saveThemePreference = async (theme: ThemeName) => {
  const storage = getStorageArea();
  if (!storage) {
    return;
  }

  await storage.set({ theme });
};

export const saveLanguagePreference = async (language: Locale) => {
  const storage = getStorageArea();
  if (!storage) {
    return;
  }

  await storage.set({ language });
};

export const saveAutoInjectPreference = async (autoInject: boolean) => {
  const storage = getStorageArea();
  if (!storage) {
    return;
  }

  await storage.set({ autoInject });
};

export const saveDomainListPreference = async (key: DomainListKey, domains: string[]) => {
  const storage = getStorageArea();
  if (!storage) {
    return;
  }

  await storage.set({ [key]: domains });
};

export const applyThemeToDocument = (themeName: ThemeName) => {
  const theme = THEME_TOKENS[themeName];

  const themedRoots = [
    document.documentElement,
    document.body,
    ...Array.from(document.querySelectorAll<HTMLElement>(".xpath-panel, .xpath-options"))
  ];

  for (const node of themedRoots) {
    node?.style.setProperty("--xpath-primary", theme.primary);
    node?.style.setProperty("--xpath-primary-container", theme.primaryContainer);
    node?.style.setProperty("--xpath-highlight-overlay", theme.overlay);
  }
};

export const saveMatchingPreference = async (
  key: "disableTextMatching" | "disableLabelMatching",
  value: boolean
) => {
  const storage = getStorageArea();
  if (!storage) {
    return;
  }

  await storage.set({ [key]: value });
};

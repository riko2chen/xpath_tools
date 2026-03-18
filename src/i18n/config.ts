import ar from "./messages/ar";
import cs from "./messages/cs";
import de from "./messages/de";
import el from "./messages/el";
import en from "./messages/en";
import es from "./messages/es";
import fr from "./messages/fr";
import hi from "./messages/hi";
import id from "./messages/id";
import it from "./messages/it";
import ja from "./messages/ja";
import ko from "./messages/ko";
import nl from "./messages/nl";
import pl from "./messages/pl";
import pt from "./messages/pt";
import ro from "./messages/ro";
import ru from "./messages/ru";
import sv from "./messages/sv";
import th from "./messages/th";
import tr from "./messages/tr";
import uk from "./messages/uk";
import vi from "./messages/vi";
import zhCN from "./messages/zh-CN";
import zhTW from "./messages/zh-TW";

export const SUPPORTED_LOCALES = [
  "en",
  "zh-CN",
  "zh-TW",
  "ja",
  "ko",
  "de",
  "fr",
  "es",
  "pt",
  "it",
  "nl",
  "ru",
  "tr",
  "ar",
  "hi",
  "id",
  "vi",
  "th",
  "pl",
  "uk",
  "cs",
  "ro",
  "sv",
  "el"
] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const EXPOSED_LOCALES = [
  "en",
  "zh-CN",
  "zh-TW",
  "ja",
  "ko",
  "de",
  "fr",
  "es",
  "pt",
  "it",
  "nl",
  "ru",
  "tr",
  "ar",
  "hi",
  "id",
  "vi",
  "th",
  "pl",
  "uk"
] as const satisfies readonly Locale[];
export type ExposedLocale = (typeof EXPOSED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  "zh-CN": "简体中文",
  "zh-TW": "繁體中文",
  ja: "日本語",
  ko: "한국어",
  de: "Deutsch",
  fr: "Français",
  es: "Español",
  pt: "Português",
  it: "Italiano",
  nl: "Nederlands",
  ru: "Русский",
  tr: "Türkçe",
  ar: "العربية",
  hi: "हिन्दी",
  id: "Bahasa Indonesia",
  vi: "Tiếng Việt",
  th: "ไทย",
  pl: "Polski",
  uk: "Українська",
  cs: "Čeština",
  ro: "Română",
  sv: "Svenska",
  el: "Ελληνικά"
};

export const MESSAGES = {
  en,
  "zh-CN": zhCN,
  "zh-TW": zhTW,
  ja,
  ko,
  de,
  fr,
  es,
  pt,
  it,
  nl,
  ru,
  tr,
  ar,
  hi,
  id,
  vi,
  th,
  pl,
  uk,
  cs,
  ro,
  sv,
  el
} as const;

export const MESSAGE_KEYS = Object.keys(en) as Array<keyof typeof en>;
export type MessageKey = keyof typeof en;

export const isExposedLocale = (locale: Locale): locale is ExposedLocale =>
  EXPOSED_LOCALES.includes(locale as ExposedLocale);

export const normalizeExposedLocale = (locale: Locale): ExposedLocale =>
  isExposedLocale(locale) ? locale : "en";

export const getMessage = (locale: Locale, key: MessageKey) => {
  return MESSAGES[locale]?.[key] ?? MESSAGES.en[key];
};

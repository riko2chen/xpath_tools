import { EXPOSED_LOCALES, LOCALE_LABELS, MESSAGES, MESSAGE_KEYS } from "./config";

describe("i18n config", () => {
  it("exposes only complete locales", () => {
    expect(EXPOSED_LOCALES).toHaveLength(20);
    expect(EXPOSED_LOCALES).toEqual([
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
    ]);
  });

  it("keeps every exposed locale complete", () => {
    expect(MESSAGE_KEYS).toEqual(Object.keys(MESSAGES.en));

    for (const locale of EXPOSED_LOCALES) {
      expect(Object.keys(MESSAGES[locale])).toEqual(MESSAGE_KEYS);
    }
  });
});

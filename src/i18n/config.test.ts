import { EXPOSED_LOCALES, LOCALE_LABELS, MESSAGES, MESSAGE_KEYS } from "./config";

describe("i18n config", () => {
  it("exposes only complete locales", () => {
    expect(EXPOSED_LOCALES).toEqual(["en", "zh-CN"]);
    expect(EXPOSED_LOCALES.map((locale) => LOCALE_LABELS[locale])).toEqual([
      "English",
      "简体中文"
    ]);
  });

  it("keeps every exposed locale complete", () => {
    expect(MESSAGE_KEYS).toEqual(Object.keys(MESSAGES.en));

    for (const locale of EXPOSED_LOCALES) {
      expect(Object.keys(MESSAGES[locale])).toEqual(MESSAGE_KEYS);
    }
  });
});

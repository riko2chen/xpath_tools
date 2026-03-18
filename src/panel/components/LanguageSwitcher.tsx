import {
  DEFAULT_LOCALE,
  EXPOSED_LOCALES,
  LOCALE_LABELS,
  normalizeExposedLocale,
  type ExposedLocale,
  type Locale
} from "../../i18n/config";

type LanguageSwitcherProps = {
  label: string;
  value: Locale;
  onChange: (locale: ExposedLocale) => void;
};

const LanguageSwitcher = ({ label, value, onChange }: LanguageSwitcherProps) => {
  return (
    <label className="xpath-panel__select-wrap">
      <select
        aria-label={label}
        className="xpath-panel__select"
        value={normalizeExposedLocale(value)}
        onChange={(event) =>
          onChange((event.target.value as ExposedLocale) ?? DEFAULT_LOCALE)
        }
      >
        {EXPOSED_LOCALES.map((locale) => (
          <option key={locale} value={locale}>
            {LOCALE_LABELS[locale]}
          </option>
        ))}
      </select>
    </label>
  );
};

export default LanguageSwitcher;

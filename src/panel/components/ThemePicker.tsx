import type { CSSProperties } from "react";
import { THEME_NAMES, THEME_TOKENS, type ThemeName } from "../../storage/preferences";
import CollapsibleCard from "./CollapsibleCard";

type ThemePickerProps = {
  title: string;
  value: ThemeName;
  onChange: (theme: ThemeName) => void;
  defaultCollapsed?: boolean;
};

const ThemePicker = ({
  title,
  value,
  onChange,
  defaultCollapsed = false
}: ThemePickerProps) => {
  return (
    <CollapsibleCard
      title={title}
      chip={value}
      defaultCollapsed={defaultCollapsed}
      collapsible={false}
    >
      <div className="xpath-panel__theme-options">
        {THEME_NAMES.map((theme) => (
          <button
            key={theme}
            className={`xpath-panel__theme-button${
              value === theme ? " xpath-panel__theme-button--active" : ""
            }`}
            type="button"
            onClick={() => onChange(theme)}
            style={{ "--xpath-theme-swatch": THEME_TOKENS[theme].primary } as CSSProperties}
          >
            <span className="xpath-panel__theme-swatch" aria-hidden="true" />
            <span>{theme}</span>
          </button>
        ))}
      </div>
    </CollapsibleCard>
  );
};

export default ThemePicker;

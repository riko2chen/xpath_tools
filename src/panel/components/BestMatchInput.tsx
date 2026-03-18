import { useEffect, useRef } from "react";
import CopyButton from "./CopyButton";

type BestMatchInputProps = {
  title: string;
  label: string;
  hint?: string;
  pendingLabel: string;
  value: string;
  pending: boolean;
  onChange: (value: string) => void;
  onFocus?: (value: string) => void;
};

const BestMatchInput = ({
  title,
  label,
  hint,
  pendingLabel,
  value,
  pending,
  onChange,
  onFocus
}: BestMatchInputProps) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const node = textareaRef.current;
    if (!node) {
      return;
    }

    node.style.height = "0px";
    node.style.height = `${Math.max(node.scrollHeight, 92)}px`;
  }, [value, hint]);

  return (
    <section className="xpath-panel__section">
      <div className="xpath-panel__section-header">
        <h2>{title}</h2>
      </div>
      {hint ? <p className="xpath-panel__hint">{hint}</p> : null}
      <label className="xpath-panel__field">
        <span className="xpath-panel__sr-only">{label}</span>
        <div className="xpath-panel__field-shell">
          <textarea
            ref={textareaRef}
            aria-label={label}
            className="xpath-panel__editable-input xpath-panel__editable-input--multiline"
            placeholder={hint}
            value={value}
            rows={1}
            spellCheck={false}
            onFocus={() => onFocus?.(value)}
            onChange={(event) => onChange(event.target.value)}
          />
          <CopyButton
            label="Copy Best Match"
            text={value}
            className="xpath-panel__copy-button--field"
          />
        </div>
      </label>
      {pending ? <p className="xpath-panel__status">{pendingLabel}</p> : null}
    </section>
  );
};

export default BestMatchInput;

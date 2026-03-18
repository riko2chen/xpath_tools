import { useEffect, useRef } from "react";
import CopyButton from "./CopyButton";

type MatchedTextCardProps = {
  title: string;
  label: string;
  value: string;
};

const MatchedTextCard = ({ title, label, value }: MatchedTextCardProps) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const node = textareaRef.current;
    if (!node) {
      return;
    }

    node.style.height = "0px";
    node.style.height = `${Math.max(node.scrollHeight, 92)}px`;
  }, [value]);

  return (
    <section className="xpath-panel__section">
      <div className="xpath-panel__section-header">
        <h2>{title}</h2>
      </div>
      <label className="xpath-panel__field">
        <span className="xpath-panel__sr-only">{label}</span>
        <div className="xpath-panel__field-shell">
          <textarea
            ref={textareaRef}
            aria-label={label}
            className="xpath-panel__readonly-input"
            value={value}
            readOnly
            rows={1}
          />
          <CopyButton
            label="Copy Matched Text"
            text={value}
            className="xpath-panel__copy-button--field"
          />
        </div>
      </label>
    </section>
  );
};

export default MatchedTextCard;

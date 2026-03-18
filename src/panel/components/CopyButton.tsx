import { useState } from "react";

type CopyButtonProps = {
  text: string;
  label: string;
  className?: string;
};

const CopyButton = ({
  text,
  label,
  className
}: CopyButtonProps) => {
  const [copied, setCopied] = useState(false);

  const handleClick = async () => {
    await navigator.clipboard?.writeText(text);
    setCopied(true);
    window.dispatchEvent(
      new CustomEvent("xpath-tools:show-toast", {
        detail: { kind: "copy-success" }
      })
    );
    window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <button
      aria-label={label}
      className={["xpath-panel__copy-button", copied ? "xpath-panel__copy-button--copied" : "", className]
        .filter(Boolean)
        .join(" ")}
      type="button"
      onClick={() => {
        void handleClick();
      }}
    >
      <svg
        aria-hidden="true"
        className="xpath-panel__copy-icon"
        viewBox="0 0 24 24"
        focusable="false"
      >
        <path
          d="M9 9h9v11H9zM6 4h9v3H9a3 3 0 0 0-3 3v5H6z"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      </svg>
    </button>
  );
};

export default CopyButton;

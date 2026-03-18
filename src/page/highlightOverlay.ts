const OVERLAY_ATTR = "highlight-overlay";
import type { ThemeTokens } from "../storage/preferences";

const DEFAULT_THEME: ThemeTokens = {
  primary: "#d81b60",
  primaryContainer: "#fce4ec",
  overlay: "rgba(216, 27, 96, 0.16)"
};

export type HighlightOverlay = {
  element: HTMLDivElement;
  setTheme: (theme: ThemeTokens) => void;
  highlight: (element: Element) => void;
  clear: () => void;
  cleanup: () => void;
};

const createOverlayElement = (theme: ThemeTokens) => {
  const overlay = document.createElement("div");
  overlay.setAttribute("data-xpath-tools", OVERLAY_ATTR);
  overlay.style.position = "fixed";
  overlay.style.pointerEvents = "none";
  overlay.style.zIndex = "2147483646";
  overlay.style.border = `2px solid ${theme.primary}`;
  overlay.style.background = theme.overlay;
  overlay.style.borderRadius = "12px";
  overlay.style.boxSizing = "border-box";
  overlay.style.display = "none";
  return overlay;
};

export const createHighlightOverlay = (theme: ThemeTokens = DEFAULT_THEME): HighlightOverlay => {
  const existing = document.querySelector<HTMLDivElement>(
    `[data-xpath-tools="${OVERLAY_ATTR}"]`
  );
  const overlay = existing ?? createOverlayElement(theme);

  if (!existing) {
    document.body.append(overlay);
  } else {
    overlay.style.border = `2px solid ${theme.primary}`;
    overlay.style.background = theme.overlay;
  }

  const clear = () => {
    overlay.style.display = "none";
  };

  const setTheme = (nextTheme: ThemeTokens) => {
    overlay.style.border = `2px solid ${nextTheme.primary}`;
    overlay.style.background = nextTheme.overlay;
  };

  const highlight = (element: Element) => {
    const rect = element.getBoundingClientRect();

    overlay.style.display = "block";
    overlay.style.top = `${rect.top}px`;
    overlay.style.left = `${rect.left}px`;
    overlay.style.width = `${rect.width}px`;
    overlay.style.height = `${rect.height}px`;
  };

  const cleanup = () => {
    overlay.remove();
  };

  return {
    element: overlay,
    setTheme,
    highlight,
    clear,
    cleanup
  };
};

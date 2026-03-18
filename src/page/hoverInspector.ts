type HoverInspectorOptions = {
  ignoreRoot?: Element | null;
  onTargetChange: (element: Element | null) => void;
};

export type HoverInspector = {
  cleanup: () => void;
};

export const createHoverInspector = ({
  ignoreRoot,
  onTargetChange
}: HoverInspectorOptions): HoverInspector => {
  let shiftPressed = false;

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Shift") {
      shiftPressed = true;
    }
  };

  const handleKeyUp = (event: KeyboardEvent) => {
    if (event.key === "Shift") {
      shiftPressed = false;
      onTargetChange(null);
    }
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (!shiftPressed && !event.shiftKey) {
      return;
    }

    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    if (ignoreRoot?.contains(target)) {
      return;
    }

    onTargetChange(target);
  };

  document.addEventListener("keydown", handleKeyDown);
  document.addEventListener("keyup", handleKeyUp);
  document.addEventListener("pointermove", handlePointerMove);

  return {
    cleanup: () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("keyup", handleKeyUp);
      document.removeEventListener("pointermove", handlePointerMove);
    }
  };
};

export const extractMatchedText = (element: Element | null): string => {
  return element?.textContent?.trim() || "";
};

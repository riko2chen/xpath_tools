/// <reference types="@crxjs/vite-plugin/client" />

declare module "*.css?inline" {
  const content: string;
  export default content;
}

declare namespace chrome {
  namespace sidePanel {
    function open(options: { tabId: number }): Promise<void>;
    function open(options: { windowId: number }): Promise<void>;
    function close(options: { tabId: number }): Promise<void>;
    function close(options: { windowId: number }): Promise<void>;
    const onOpened: {
      addListener: (callback: (info: { tabId?: number; windowId: number }) => void) => void;
      removeListener: (callback: (info: { tabId?: number; windowId: number }) => void) => void;
    };
    const onClosed: {
      addListener: (callback: (info: { tabId?: number; windowId: number }) => void) => void;
      removeListener: (callback: (info: { tabId?: number; windowId: number }) => void) => void;
    };
  }
}

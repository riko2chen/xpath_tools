const HOST_ID = "xpath-tools-host";
const MOUNT_ID = "xpath-tools-mount";
const PAGE_WRAPPER_ID = "xpath-tools-page-wrapper";
const STYLE_ID = "xpath-tools-host-style";
const WRAPPER_CLASS = "xpath-tools-hosted";
const OPEN_CLASS = "xpath-tools-hosted--open";
const TRANSITION_MS = 280;
let activeLayouts = 0;
let bodyObserver: MutationObserver | null = null;

type HostLayout = {
  mount: HTMLElement;
  open: () => void;
  close: () => Promise<void>;
  cleanup: () => void;
};

const buildStyle = () => {
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
.${WRAPPER_CLASS} {
  --xpath-tools-panel-width: 360px;
}
.${WRAPPER_CLASS} body {
  margin: 0;
}
.${WRAPPER_CLASS} #${PAGE_WRAPPER_ID} {
  position: relative;
  width: 100vw;
  max-width: 100vw;
  min-height: 100vh;
  overflow-x: hidden;
  transform: translateZ(0);
  transition: width ${TRANSITION_MS}ms cubic-bezier(0.2, 0, 0, 1);
}
.${WRAPPER_CLASS}.${OPEN_CLASS} #${PAGE_WRAPPER_ID} {
  width: calc(100vw - var(--xpath-tools-panel-width));
  max-width: calc(100vw - var(--xpath-tools-panel-width));
}
.${WRAPPER_CLASS} #${HOST_ID} {
  position: fixed;
  top: 0;
  right: 0;
  width: var(--xpath-tools-panel-width);
  height: 100vh;
  z-index: 2147483647;
  box-sizing: border-box;
  background: #f8f8fa;
  border-left: 1px solid rgba(15, 23, 42, 0.12);
  box-shadow: -8px 0 18px rgba(15, 23, 42, 0.08);
  opacity: 0;
  transform: translateX(100%);
  pointer-events: none;
  transition:
    transform ${TRANSITION_MS}ms cubic-bezier(0.2, 0, 0, 1),
    opacity ${TRANSITION_MS}ms ease;
}
.${WRAPPER_CLASS}.${OPEN_CLASS} #${HOST_ID} {
  opacity: 1;
  transform: translateX(0);
  pointer-events: auto;
}
`;
  return style;
};

export const createHostLayout = (): HostLayout => {
  const existingHost = document.getElementById(HOST_ID) as HTMLElement | null;
  const existingWrapper = document.getElementById(PAGE_WRAPPER_ID) as HTMLElement | null;
  const existingStyle = document.getElementById(STYLE_ID) as HTMLStyleElement | null;

  if (!existingHost && !existingWrapper && !existingStyle) {
    activeLayouts = 0;
  }

  activeLayouts += 1;
  const addedClass = !document.documentElement.classList.contains(WRAPPER_CLASS);

  if (addedClass) {
    document.documentElement.classList.add(WRAPPER_CLASS);
  }

  const style = existingStyle ?? buildStyle();
  const addedStyle = !existingStyle;
  if (addedStyle) {
    document.head.append(style);
  }

  let wrapper = existingWrapper;
  const addedWrapper = !wrapper;
  if (!wrapper) {
    wrapper = document.createElement("div");
    wrapper.id = PAGE_WRAPPER_ID;

    const nodesToWrap = Array.from(document.body.childNodes);
    for (const node of nodesToWrap) {
      wrapper.appendChild(node);
    }

    document.body.append(wrapper);
  }

  if (!bodyObserver) {
    bodyObserver = new MutationObserver((records) => {
      const currentWrapper = document.getElementById(PAGE_WRAPPER_ID);
      const currentHost = document.getElementById(HOST_ID);

      if (!currentWrapper) {
        return;
      }

      for (const record of records) {
        for (const node of Array.from(record.addedNodes)) {
          if (node === currentWrapper || node === currentHost) {
            continue;
          }
          if (!(node instanceof Node) || !document.body.contains(node)) {
            continue;
          }
          currentWrapper.appendChild(node);
        }
      }
    });

    bodyObserver.observe(document.body, { childList: true });
  }

  const host = existingHost ?? document.createElement("div");
  const addedHost = !existingHost;
  if (addedHost) {
    host.id = HOST_ID;
    host.setAttribute("data-xpath-tools", "panel-root");
    const hostParent = document.body ?? document.documentElement;
    hostParent.append(host);
  }

  const shadowRoot = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  let mount = shadowRoot.getElementById(MOUNT_ID) as HTMLElement | null;
  if (!mount) {
    mount = document.createElement("div");
    mount.id = MOUNT_ID;
    shadowRoot.append(mount);
  }

  let released = false;
  const open = () => {
    requestAnimationFrame(() => {
      document.documentElement.classList.add(OPEN_CLASS);
    });
  };

  const close = () =>
    new Promise<void>((resolve) => {
      document.documentElement.classList.remove(OPEN_CLASS);
      window.setTimeout(resolve, TRANSITION_MS);
    });

  const cleanup = () => {
    if (released) {
      return;
    }
    released = true;
    activeLayouts = Math.max(0, activeLayouts - 1);

    if (activeLayouts > 0) {
      return;
    }

    if (host.parentNode) {
      host.remove();
    }
    if (wrapper?.parentNode === document.body) {
      while (wrapper.firstChild) {
        document.body.insertBefore(wrapper.firstChild, wrapper);
      }
      wrapper.remove();
    }
    if (style.parentNode) {
      style.remove();
    }
    bodyObserver?.disconnect();
    bodyObserver = null;
    document.documentElement.classList.remove(WRAPPER_CLASS);
    document.documentElement.classList.remove(OPEN_CLASS);
  };

  return { mount, open, close, cleanup };
};

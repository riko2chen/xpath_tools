import { defineManifest } from "@crxjs/vite-plugin";

const manifest = defineManifest({
  manifest_version: 3,
  name: "XPath Tools",
  short_name: "XPath Tools",
  version: "0.1.0",
  description: "Actions that help analyze and manipulate XPath expressions.",
  action: {
    default_title: "XPath Tools"
  },
  side_panel: {
    default_path: "sidepanel.html"
  },
  options_page: "options.html",
  background: {
    service_worker: "src/background/service-worker.ts"
  },
  permissions: ["activeTab", "scripting", "storage", "sidePanel", "tabs"],
  host_permissions: ["http://*/*", "https://*/*"]
});

export default manifest;

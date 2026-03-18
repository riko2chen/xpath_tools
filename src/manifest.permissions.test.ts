import { readFileSync } from "node:fs";
import { resolve } from "node:path";

describe("extension manifest source", () => {
  it("declares host permissions for regular web pages so side panel injection can work across tabs", () => {
    const source = readFileSync(resolve(__dirname, "manifest.ts"), "utf8");

    expect(source).toContain('host_permissions: ["http://*/*", "https://*/*"]');
  });

  it("declares PNG icons for the extension and action button", () => {
    const source = readFileSync(resolve(__dirname, "manifest.ts"), "utf8");

    expect(source).toContain('16: "icons/icon-16.png"');
    expect(source).toContain('32: "icons/icon-32.png"');
    expect(source).toContain('48: "icons/icon-48.png"');
    expect(source).toContain('128: "icons/icon-128.png"');
    expect(source).toContain("default_icon");
  });
});

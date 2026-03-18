import { readFileSync } from "node:fs";
import { resolve } from "node:path";

describe("extension manifest source", () => {
  it("declares host permissions for regular web pages so side panel injection can work across tabs", () => {
    const source = readFileSync(resolve(__dirname, "manifest.ts"), "utf8");

    expect(source).toContain('host_permissions: ["http://*/*", "https://*/*"]');
  });
});

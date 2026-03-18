import { describe, expect, it } from "vitest";
import {
  evaluateInjectionPolicy,
  matchDomainRule,
  normalizeDomainRule
} from "./injectionPolicy";

describe("injection policy", () => {
  it("normalizes domain rules and supports subdomain matches", () => {
    expect(normalizeDomainRule("  .Example.COM ")).toBe("example.com");
    expect(matchDomainRule("app.example.com", "example.com")).toBe(true);
    expect(matchDomainRule("example.com", "example.com")).toBe(true);
    expect(matchDomainRule("badexample.com", "example.com")).toBe(false);
  });

  it("blocks unsupported urls from injection", () => {
    expect(
      evaluateInjectionPolicy("chrome://extensions", {
        autoInject: true,
        whitelist: [],
        blacklist: []
      })
    ).toMatchObject({
      hostname: null,
      supported: false,
      autoInjectAllowed: false,
      reason: "unsupported"
    });
  });

  it("gives blacklist precedence over whitelist", () => {
    expect(
      evaluateInjectionPolicy("https://app.example.com/account", {
        autoInject: true,
        whitelist: ["example.com"],
        blacklist: ["app.example.com"]
      })
    ).toMatchObject({
      hostname: "app.example.com",
      supported: true,
      autoInjectAllowed: false,
      reason: "blacklist"
    });
  });

  it("requires whitelist match when a whitelist is configured", () => {
    expect(
      evaluateInjectionPolicy("https://docs.example.com", {
        autoInject: true,
        whitelist: ["allowed.com"],
        blacklist: []
      })
    ).toMatchObject({
      hostname: "docs.example.com",
      supported: true,
      autoInjectAllowed: false,
      reason: "whitelist"
    });
  });
});

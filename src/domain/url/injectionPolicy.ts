export type InjectionPolicyPreferences = {
  autoInject: boolean;
  whitelist: string[];
  blacklist: string[];
};

export type InjectionPolicyReason =
  | "eligible"
  | "manual"
  | "blacklist"
  | "whitelist"
  | "unsupported";

export type InjectionPolicy = {
  hostname: string | null;
  supported: boolean;
  autoInjectAllowed: boolean;
  reason: InjectionPolicyReason;
};

export const normalizeDomainRule = (value: string) =>
  value.trim().toLowerCase().replace(/^\.+/, "");

export const matchDomainRule = (hostname: string, rule: string) => {
  const normalizedHostname = normalizeDomainRule(hostname);
  const normalizedRule = normalizeDomainRule(rule);

  if (!normalizedHostname || !normalizedRule) {
    return false;
  }

  return (
    normalizedHostname === normalizedRule ||
    normalizedHostname.endsWith(`.${normalizedRule}`)
  );
};

export const getHostnameFromUrl = (url?: string | null) => {
  if (!url) {
    return null;
  }

  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return null;
    }

    return parsed.hostname.toLowerCase();
  } catch {
    return null;
  }
};

const UNSUPPORTED_HOSTS = new Set(["chrome.google.com", "chromewebstore.google.com"]);

export const isUnsupportedInjectionHost = (hostname: string) =>
  UNSUPPORTED_HOSTS.has(normalizeDomainRule(hostname));

export const evaluateInjectionPolicy = (
  url: string | null | undefined,
  preferences: InjectionPolicyPreferences
): InjectionPolicy => {
  const hostname = getHostnameFromUrl(url);
  if (!hostname) {
    return {
      hostname: null,
      supported: false,
      autoInjectAllowed: false,
      reason: "unsupported"
    };
  }

  if (isUnsupportedInjectionHost(hostname)) {
    return {
      hostname,
      supported: false,
      autoInjectAllowed: false,
      reason: "unsupported"
    };
  }

  const whitelist = preferences.whitelist.map(normalizeDomainRule).filter(Boolean);
  const blacklist = preferences.blacklist.map(normalizeDomainRule).filter(Boolean);

  if (blacklist.some((rule) => matchDomainRule(hostname, rule))) {
    return {
      hostname,
      supported: true,
      autoInjectAllowed: false,
      reason: "blacklist"
    };
  }

  if (whitelist.length > 0 && !whitelist.some((rule) => matchDomainRule(hostname, rule))) {
    return {
      hostname,
      supported: true,
      autoInjectAllowed: false,
      reason: "whitelist"
    };
  }

  if (!preferences.autoInject) {
    return {
      hostname,
      supported: true,
      autoInjectAllowed: false,
      reason: "manual"
    };
  }

  return {
    hostname,
    supported: true,
    autoInjectAllowed: true,
    reason: "eligible"
  };
};

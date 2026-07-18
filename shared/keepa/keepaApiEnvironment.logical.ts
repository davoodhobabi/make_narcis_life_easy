import type { KeepaApiEnvironment, KeepaApiEnvironmentOption } from "./keepaApiEnvironment.type";
import type { KeepaSettings } from "./keepaApi.type";

export const KEEPA_API_BASE_URL_BY_ENVIRONMENT: Record<KeepaApiEnvironment, string> = {
  production: "https://p.askdns.ir/creditcore/panelbff",
  staging: "https://s.askdns.ir/creditcore/panelbff",
  development: "https://api.keepa-dev.ir/creditcore/panelbff",
};

export const KEEPA_API_ENVIRONMENT_OPTIONS: KeepaApiEnvironmentOption[] = [
  { value: "production", label: "پروداکشن" },
  { value: "staging", label: "استیجینگ" },
  { value: "development", label: "دولوپمنت" },
];

export function getKeepaApiBaseUrlForEnvironment(environment: KeepaApiEnvironment): string {
  return KEEPA_API_BASE_URL_BY_ENVIRONMENT[environment];
}

export function getKeepaBootstrapApiBaseUrl(settings: Pick<KeepaSettings, "apiEnvironment" | "apiBaseUrl">): string {
  return getKeepaApiBaseUrlForEnvironment(
    normalizeKeepaApiEnvironment(settings.apiEnvironment, settings.apiBaseUrl),
  );
}

export function resolveKeepaApiEnvironment(apiBaseUrl: string): KeepaApiEnvironment {
  const normalized = apiBaseUrl.trim().toLowerCase();
  if (normalized.includes("://d.askdns.ir") || normalized.includes("keepa-dev.ir")) {
    return "development";
  }
  if (normalized.includes("://s.askdns.ir")) {
    return "staging";
  }
  return "production";
}

export function normalizeKeepaApiEnvironment(
  apiEnvironment: KeepaApiEnvironment | undefined,
  apiBaseUrl: string,
): KeepaApiEnvironment {
  if (apiEnvironment && apiEnvironment in KEEPA_API_BASE_URL_BY_ENVIRONMENT) {
    return apiEnvironment;
  }
  return resolveKeepaApiEnvironment(apiBaseUrl);
}

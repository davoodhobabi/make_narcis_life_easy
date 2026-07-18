import type { KeepaTenantConfigResponse } from "./keepaTenantSettings.type";

export const KEEPA_PANEL_BFF_PATH_SEGMENT = "creditcore/panelbff";

export function isKeepaBootstrapApiBaseUrl(apiBaseUrl: string): boolean {
  const normalized = apiBaseUrl.trim().toLowerCase();
  return (
    normalized.includes("://d.askdns.ir/") ||
    normalized.includes("://s.askdns.ir/") ||
    normalized.includes("://p.askdns.ir/")
  );
}

export function buildKeepaTenantApiBaseUrl(config: KeepaTenantConfigResponse): string | null {
  const portalApiPrefix = config.portalApiPrefix?.trim();
  const domainName = config.domainName?.trim();
  if (!portalApiPrefix || !domainName) {
    return null;
  }

  const host = portalApiPrefix.includes(".") ? portalApiPrefix : `${portalApiPrefix}.${domainName}`;
  return `https://${host}/${KEEPA_PANEL_BFF_PATH_SEGMENT}`;
}

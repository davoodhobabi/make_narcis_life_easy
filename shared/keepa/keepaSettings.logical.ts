import { DEFAULT_KEEPA_SETTINGS, type KeepaPanelMode, type KeepaSettings } from "./keepaApi.type";
import {
  getKeepaApiBaseUrlForEnvironment,
  getKeepaBootstrapApiBaseUrl,
  normalizeKeepaApiEnvironment,
} from "./keepaApiEnvironment.logical";
import {
  buildKeepaTenantApiBaseUrl,
  isKeepaBootstrapApiBaseUrl,
} from "./keepaTenantApiBaseUrl.logical";
import { keepaFetchTenantSettings } from "./keepaTenantSettingsApi.logical";

let settingsState: KeepaSettings = { ...DEFAULT_KEEPA_SETTINGS };

function withSyncedApiEnvironment(settings: KeepaSettings): KeepaSettings {
  const apiEnvironment = normalizeKeepaApiEnvironment(settings.apiEnvironment, settings.apiBaseUrl);
  const bootstrapUrl = getKeepaApiBaseUrlForEnvironment(apiEnvironment);
  const shouldUseBootstrap =
    !settings.apiBaseUrl.trim() || isKeepaBootstrapApiBaseUrl(settings.apiBaseUrl);

  return {
    ...settings,
    apiEnvironment,
    apiBaseUrl: shouldUseBootstrap ? bootstrapUrl : settings.apiBaseUrl,
  };
}

let persistHandler: ((s: KeepaSettings) => Promise<void>) | null = null;
let loadHandler: (() => Promise<KeepaSettings | null>) | null = null;

export function registerKeepaSettingsPersistence(handlers: {
  save: (s: KeepaSettings) => Promise<void>;
  load: () => Promise<KeepaSettings | null>;
}): void {
  persistHandler = handlers.save;
  loadHandler = handlers.load;
}

export function getKeepaSettings(): KeepaSettings {
  return settingsState;
}

export function isKeepaTenantConnected(value: KeepaSettings = settingsState): boolean {
  return Boolean(
    value.tenantPrefixCode.trim() && value.tenantId.trim() && value.panelMode,
  );
}

export function setKeepaSettings(next: KeepaSettings): void {
  settingsState = withSyncedApiEnvironment(next);
  void persistHandler?.(settingsState);
}

function panelModeFromTenantConfig(_isAdmin: boolean): KeepaPanelMode {
  return "tenant";
}

export async function syncKeepaSettingsFromTenantConfig(): Promise<KeepaSettings> {
  const current = getKeepaSettings();
  const domain = current.tenantSettingsDomain.trim();
  if (!domain || !current.apiBaseUrl.trim()) {
    return current;
  }

  const config = await keepaFetchTenantSettings(domain, getKeepaBootstrapApiBaseUrl(current));
  const tenantApiBaseUrl = buildKeepaTenantApiBaseUrl(config);
  const next: KeepaSettings = {
    ...current,
    tenantPrefixCode: String(config.tenantPrefixCode),
    tenantId: String(config.id),
    panelMode: panelModeFromTenantConfig(config.isAdmin),
    apiBaseUrl: tenantApiBaseUrl ?? getKeepaBootstrapApiBaseUrl(current),
  };
  setKeepaSettings(next);
  return next;
}

export async function hydrateKeepaSettings(): Promise<KeepaSettings> {
  if (loadHandler) {
    const loaded = await loadHandler();
    if (loaded) {
      settingsState = withSyncedApiEnvironment({ ...DEFAULT_KEEPA_SETTINGS, ...loaded });
    }
  }

  try {
    await syncKeepaSettingsFromTenantConfig();
  } catch {
    // keep persisted defaults when tenant settings API is unreachable
  }

  return settingsState;
}

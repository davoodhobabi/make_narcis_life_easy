import { useCallback, useEffect, useState } from "react";
import {
  getKeepaApiBaseUrlForEnvironment,
  normalizeKeepaApiEnvironment,
} from "@shared/keepa/keepaApiEnvironment.logical";
import type { KeepaApiEnvironment } from "@shared/keepa/keepaApiEnvironment.type";
import { isKeepaBootstrapApiBaseUrl } from "@shared/keepa/keepaTenantApiBaseUrl.logical";
import {
  getKeepaSettings,
  isKeepaTenantConnected,
  setKeepaSettings,
  syncKeepaSettingsFromTenantConfig,
} from "@shared/keepa/keepaSettings.logical";
import type { KeepaSettingsFormState } from "./KeepaSettingsModal.type";

function toFormState(): KeepaSettingsFormState {
  const settings = getKeepaSettings();
  return {
    apiEnvironment: normalizeKeepaApiEnvironment(settings.apiEnvironment, settings.apiBaseUrl),
    tenantSettingsDomain: settings.tenantSettingsDomain,
  };
}

function buildSettingsPatch(form: KeepaSettingsFormState) {
  const current = getKeepaSettings();
  const apiEnvironment = form.apiEnvironment;
  return {
    ...current,
    apiEnvironment,
    apiBaseUrl: getKeepaApiBaseUrlForEnvironment(apiEnvironment),
    tenantSettingsDomain: form.tenantSettingsDomain.trim(),
  };
}

export function useKeepaSettingsModal(open: boolean, onClose: () => void) {
  const [form, setForm] = useState<KeepaSettingsFormState>(() => toFormState());
  const [isConnected, setIsConnected] = useState(() => isKeepaTenantConnected());
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setForm(toFormState());
    setIsConnected(isKeepaTenantConnected());
    setSyncError(null);
  }, [open]);

  const patchForm = useCallback((patch: Partial<KeepaSettingsFormState>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const setApiEnvironment = useCallback((apiEnvironment: KeepaApiEnvironment) => {
    patchForm({ apiEnvironment });
  }, [patchForm]);

  const save = useCallback(() => {
    void (async () => {
      setKeepaSettings(buildSettingsPatch(form));
      try {
        const next = await syncKeepaSettingsFromTenantConfig();
        setIsConnected(isKeepaTenantConnected(next));
      } catch {
        setIsConnected(isKeepaTenantConnected());
      }
      onClose();
    })();
  }, [form, onClose]);

  const syncFromServer = useCallback(async () => {
    setSyncing(true);
    setSyncError(null);
    setKeepaSettings(buildSettingsPatch(form));
    try {
      const next = await syncKeepaSettingsFromTenantConfig();
      setIsConnected(isKeepaTenantConnected(next));
    } catch (err) {
      setIsConnected(isKeepaTenantConnected());
      setSyncError(err instanceof Error ? err.message : "خطا در بارگذاری تنظیمات tenant");
    } finally {
      setSyncing(false);
    }
  }, [form]);

  const bootstrapApiBaseUrl = getKeepaApiBaseUrlForEnvironment(form.apiEnvironment);
  const activeApiBaseUrl = getKeepaSettings().apiBaseUrl;
  const panelApiBaseUrl = isKeepaBootstrapApiBaseUrl(activeApiBaseUrl) ? null : activeApiBaseUrl;

  return {
    form,
    patchForm,
    setApiEnvironment,
    bootstrapApiBaseUrl,
    panelApiBaseUrl,
    save,
    syncFromServer,
    syncing,
    syncError,
    isConnected,
  };
}

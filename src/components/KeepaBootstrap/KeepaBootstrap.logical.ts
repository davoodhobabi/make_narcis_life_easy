import { useEffect, useState } from "react";
import { tryRefreshKeepaToken } from "@shared/keepa/keepaApiClient.logical";
import {
  clearKeepaAuthSession,
  getKeepaAuthSession,
  hydrateKeepaAuthSession,
  isKeepaAuthSessionValidForApiBase,
  isKeepaAuthenticated,
  registerKeepaAuthPersistence,
} from "@shared/keepa/keepaAuthSession.logical";
import {
  hydrateKeepaLoginCredentials,
  registerKeepaLoginCredentialsPersistence,
} from "@shared/keepa/keepaLoginCredentials.logical";
import {
  getKeepaSettings,
  hydrateKeepaSettings,
  registerKeepaSettingsPersistence,
} from "@shared/keepa/keepaSettings.logical";
import { notifyKeepaSessionChanged } from "../../keepaAuthUi.logical";

function hasElectronApi(): boolean {
  return typeof window !== "undefined" && Boolean(window.electronApi);
}

export function useKeepaBootstrap() {
  const [ready, setReady] = useState(!hasElectronApi());

  useEffect(() => {
    if (!hasElectronApi()) {
      setReady(true);
      return;
    }

    registerKeepaSettingsPersistence({
      save: (settings) => window.electronApi.saveKeepaSettings(settings),
      load: () => window.electronApi.loadKeepaSettings(),
    });

    registerKeepaAuthPersistence({
      save: (session) => window.electronApi.saveKeepaAuth(session),
      load: async () => {
        const session = await window.electronApi.loadKeepaAuth();
        return session.isAuthenticated ? session : null;
      },
    });

    registerKeepaLoginCredentialsPersistence({
      save: (credentials) => window.electronApi.saveKeepaLoginCredentials(credentials),
      load: () => window.electronApi.loadKeepaLoginCredentials(),
    });

    void hydrateKeepaLoginCredentials()
      .then(() => hydrateKeepaSettings())
      .then(() => hydrateKeepaAuthSession())
      .then(async () => {
        const apiBaseUrl = getKeepaSettings().apiBaseUrl;
        const session = getKeepaAuthSession();

        if (session.refreshToken.trim()) {
          if (!isKeepaAuthSessionValidForApiBase(apiBaseUrl) || !isKeepaAuthenticated()) {
            await tryRefreshKeepaToken(apiBaseUrl);
          }
          return;
        }

        if (!isKeepaAuthSessionValidForApiBase(apiBaseUrl) && isKeepaAuthenticated()) {
          clearKeepaAuthSession();
        }
      })
      .then(() => {
        notifyKeepaSessionChanged();
      })
      .finally(() => {
        setReady(true);
      });
  }, []);

  return { ready };
}

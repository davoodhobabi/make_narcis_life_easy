import type { KeepaAuthResponse, KeepaLoginRequest } from "./keepaApi.type";
import { getKeepaAuthSession, isKeepaAuthenticated, setKeepaAuthSession } from "./keepaAuthSession.logical";
import { keepaApiRequest } from "./keepaApiClient.logical";
import { KEEPA_AUTH_ENDPOINTS } from "./keepaEndpoints.logical";
import { resolveKeepaLoginPanelMode } from "./keepaPanelMode.logical";
import { getKeepaSettings } from "./keepaSettings.logical";

export async function keepaLogin(credentials: {
  userName: string;
  password: string;
}): Promise<KeepaAuthResponse> {
  const settings = getKeepaSettings();
  const payload: KeepaLoginRequest = {
    userName: credentials.userName,
    password: credentials.password,
    tenantPrefixCode: settings.tenantPrefixCode,
  };

  const data = await keepaApiRequest<KeepaAuthResponse>(KEEPA_AUTH_ENDPOINTS.login, {
    method: "POST",
    body: payload,
    skipAuth: true,
  });

  setKeepaAuthSession({
    isAuthenticated: true,
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    expiresIn: data.expiresIn,
    permissions: data.permissions ?? [],
    mode: resolveKeepaLoginPanelMode(),
    apiBaseUrl: settings.apiBaseUrl,
  });

  return data;
}

export async function keepaLogoutRemote(): Promise<void> {
  const session = getKeepaAuthSession();
  if (!isKeepaAuthenticated() || !session.refreshToken.trim()) {
    return;
  }

  try {
    await keepaApiRequest<void>(KEEPA_AUTH_ENDPOINTS.logout, {
      method: "POST",
      body: { refreshToken: session.refreshToken },
    });
  } catch {
    // local session is cleared even if server logout fails
  }
}

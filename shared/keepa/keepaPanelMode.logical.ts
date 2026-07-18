import type { KeepaPanelMode } from "./keepaApi.type";
import { getKeepaAuthSession, isKeepaAuthenticated } from "./keepaAuthSession.logical";
import { getKeepaSettings } from "./keepaSettings.logical";

export function resolveKeepaLoginPanelMode(): KeepaPanelMode {
  return "tenant";
}

export function getKeepaClientManagementPanelMode(): KeepaPanelMode {
  const session = getKeepaAuthSession();
  if (isKeepaAuthenticated() && session.mode) {
    return session.mode;
  }

  const settings = getKeepaSettings();
  if (settings.panelMode === "platform") {
    return "platform";
  }

  return "tenant";
}

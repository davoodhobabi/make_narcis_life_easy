import { contextBridge, ipcRenderer } from "electron";
import type { KeepaAuthSession, KeepaSettings } from "../shared/keepa/keepaApi.type";
import type { KeepaLoginCredentials } from "../shared/keepa/keepaLoginCredentials.type";
import type { ElectronApi, MerchantsFilePayload } from "../shared/ipc.type";

const api: ElectronApi = {
  loadMerchants: () => ipcRenderer.invoke("merchants:load") as Promise<MerchantsFilePayload>,
  saveMerchants: (payload) => ipcRenderer.invoke("merchants:save", payload),
  savePdfReport: (record) =>
    ipcRenderer.invoke("export:merchant-pdf", record) as Promise<{
      ok: boolean;
      path?: string;
      canceled?: boolean;
      error?: string;
    }>,
  saveContractDocx: (record) =>
    ipcRenderer.invoke("export:merchant-contract-docx", record) as Promise<{
      ok: boolean;
      path?: string;
      canceled?: boolean;
      error?: string;
    }>,
  openPathInOs: (targetPath) =>
    ipcRenderer.invoke("shell:openPath", targetPath) as Promise<{ ok: boolean; error?: string }>,
  loadKeepaSettings: () => ipcRenderer.invoke("keepa:settings:load") as Promise<KeepaSettings>,
  saveKeepaSettings: (payload) => ipcRenderer.invoke("keepa:settings:save", payload),
  loadKeepaAuth: () => ipcRenderer.invoke("keepa:auth:load") as Promise<KeepaAuthSession>,
  saveKeepaAuth: (payload) => ipcRenderer.invoke("keepa:auth:save", payload),
  loadKeepaLoginCredentials: () =>
    ipcRenderer.invoke("keepa:login-credentials:load") as Promise<KeepaLoginCredentials>,
  saveKeepaLoginCredentials: (payload) => ipcRenderer.invoke("keepa:login-credentials:save", payload),
};

contextBridge.exposeInMainWorld("electronApi", api);

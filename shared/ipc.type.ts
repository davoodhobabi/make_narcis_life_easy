import type { KeepaAuthSession, KeepaSettings } from "./keepa/keepaApi.type";
import type { KeepaLoginCredentials } from "./keepa/keepaLoginCredentials.type";
import type { MerchantRecord, MerchantsFilePayload } from "./merchantRegistration.type";

export type { MerchantsFilePayload };

export interface ElectronApi {
  loadMerchants: () => Promise<MerchantsFilePayload>;
  saveMerchants: (payload: MerchantsFilePayload) => Promise<void>;
  savePdfReport: (
    record: MerchantRecord,
  ) => Promise<{ ok: boolean; path?: string; canceled?: boolean; error?: string }>;
  saveContractDocx: (
    record: MerchantRecord,
  ) => Promise<{ ok: boolean; path?: string; canceled?: boolean; error?: string }>;
  openPathInOs: (targetPath: string) => Promise<{ ok: boolean; error?: string }>;
  loadKeepaSettings: () => Promise<KeepaSettings>;
  saveKeepaSettings: (payload: KeepaSettings) => Promise<void>;
  loadKeepaAuth: () => Promise<KeepaAuthSession>;
  saveKeepaAuth: (payload: KeepaAuthSession) => Promise<void>;
  loadKeepaLoginCredentials: () => Promise<KeepaLoginCredentials>;
  saveKeepaLoginCredentials: (payload: KeepaLoginCredentials) => Promise<void>;
}

declare global {
  interface Window {
    electronApi: ElectronApi;
  }
}

import type { KeepaApiEnvironment } from "@shared/keepa/keepaApiEnvironment.type";

export type KeepaSettingsModalProps = {
  open: boolean;
  onClose: () => void;
};

export type KeepaSettingsFormState = {
  apiEnvironment: KeepaApiEnvironment;
  tenantSettingsDomain: string;
};

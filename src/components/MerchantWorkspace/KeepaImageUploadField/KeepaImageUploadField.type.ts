import type { KeepaMerchantUploadKind } from "@shared/keepa/keepaMerchantsApi.logical";

export type MerchantImageFieldChange = {
  previewDataUrl: string;
  fileReference: string;
};

export type KeepaImageUploadFieldProps = {
  id: string;
  label: string;
  kind: KeepaMerchantUploadKind;
  fileReference: string;
  previewDataUrl: string;
  hint: string;
  invalid?: boolean;
  readOnly?: boolean;
  isLoggedIn: boolean;
  onChange: (patch: MerchantImageFieldChange) => void;
};

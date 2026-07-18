import type { MerchantRecord } from "../merchantRegistration.type";

export function isMerchantFormReadOnly(
  record: MerchantRecord | null | undefined,
  isKeepaLoggedIn: boolean,
): boolean {
  return Boolean(record?.keepaMerchantId != null && !isKeepaLoggedIn);
}

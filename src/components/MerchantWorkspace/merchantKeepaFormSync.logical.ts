import type { KeepaSelectItem } from "@shared/keepa/keepaApi.type";
import type { LegalEntityType, MerchantRegistrationForm, SalesChannelMode } from "@shared/merchantRegistration.type";

export function isStateLegalTypeLabel(label: string): boolean {
  const normalized = label.trim();
  return normalized.includes("دولت") || normalized.includes("دولتی");
}

export function syncLegalFieldsFromKeepaEnums(
  personType: number,
  legalTypeId: number | null,
  legalTypes: KeepaSelectItem[],
): Pick<MerchantRegistrationForm, "personType" | "legalEntityType" | "legalTypeId"> {
  if (personType === 2) {
    return { personType: 2, legalEntityType: "natural", legalTypeId: null };
  }

  const legalItem = legalTypes.find((item) => item.key === legalTypeId);
  const legalEntityType: LegalEntityType = legalItem && isStateLegalTypeLabel(legalItem.value)
    ? "state_legal"
    : "private_legal";

  return {
    personType: 1,
    legalEntityType,
    legalTypeId,
  };
}

export function syncSalesChannelFromSaleType(saleType: number): SalesChannelMode {
  if (saleType === 2) return "online_only";
  if (saleType === 3) return "offline_only";
  return "omnichannel";
}

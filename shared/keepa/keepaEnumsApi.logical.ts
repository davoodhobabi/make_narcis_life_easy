import type { KeepaSelectItem } from "./keepaApi.type";
import { keepaApiRequest } from "./keepaApiClient.logical";
import { KEEPA_ENUMS } from "./keepaEndpoints.logical";

type RawEnumItem = { key: number; value: string; title?: string };

function normalizeEnumItems(raw: RawEnumItem[]): KeepaSelectItem[] {
  return raw.map((item) => ({
    key: item.key,
    value: item.value?.trim() || item.title?.trim() || String(item.key),
  }));
}

async function fetchEnum(path: string): Promise<KeepaSelectItem[]> {
  const raw = await keepaApiRequest<RawEnumItem[]>(path, { skipAuth: true });
  return normalizeEnumItems(raw);
}

export async function keepaLoadMerchantEnums(): Promise<{
  identityTypes: KeepaSelectItem[];
  legalTypes: KeepaSelectItem[];
  saleDisplayTypes: KeepaSelectItem[];
  merchantSalesChannelTypes: KeepaSelectItem[];
  acceptorAttractionTypes: KeepaSelectItem[];
  positionConnectorTypes: KeepaSelectItem[];
  saleInPersonTypes: KeepaSelectItem[];
  saleCashTypes: KeepaSelectItem[];
}> {
  const [
    identityTypes,
    legalTypes,
    saleDisplayTypes,
    merchantSalesChannelTypes,
    acceptorAttractionTypes,
    positionConnectorTypes,
    saleInPersonTypes,
    saleCashTypes,
  ] = await Promise.all([
    keepaGetIdentityTypes(),
    keepaGetLegalTypesEnum(),
    keepaGetSaleDisplayTypes(),
    keepaGetMerchantSalesChannelTypes(),
    keepaGetAcceptorAttractionTypes(),
    keepaGetPositionConnectorTypes(),
    keepaGetSaleInPersonTypes(),
    keepaGetSaleCashTypes(),
  ]);
  return {
    identityTypes,
    legalTypes,
    saleDisplayTypes,
    merchantSalesChannelTypes,
    acceptorAttractionTypes,
    positionConnectorTypes,
    saleInPersonTypes,
    saleCashTypes,
  };
}

export function keepaGetIdentityTypes(): Promise<KeepaSelectItem[]> {
  return fetchEnum(KEEPA_ENUMS.identityType);
}

export function keepaGetLegalTypesEnum(): Promise<KeepaSelectItem[]> {
  return fetchEnum(KEEPA_ENUMS.legalType);
}

export function keepaGetSaleDisplayTypes(): Promise<KeepaSelectItem[]> {
  return fetchEnum(KEEPA_ENUMS.saleDisplayType);
}

export function keepaGetMerchantSalesChannelTypes(): Promise<KeepaSelectItem[]> {
  return fetchEnum(KEEPA_ENUMS.merchantSalesChannelType);
}

export function keepaGetAcceptorAttractionTypes(): Promise<KeepaSelectItem[]> {
  return fetchEnum(KEEPA_ENUMS.acceptorAttractionType);
}

export function keepaGetPositionConnectorTypes(): Promise<KeepaSelectItem[]> {
  return fetchEnum(KEEPA_ENUMS.positionConnectorType);
}

export function keepaGetSaleInPersonTypes(): Promise<KeepaSelectItem[]> {
  return fetchEnum(KEEPA_ENUMS.saleInPersonType);
}

export function keepaGetSaleCashTypes(): Promise<KeepaSelectItem[]> {
  return fetchEnum(KEEPA_ENUMS.saleCashType);
}

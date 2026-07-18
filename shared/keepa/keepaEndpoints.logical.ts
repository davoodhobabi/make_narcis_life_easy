import type { KeepaPanelMode } from "./keepaApi.type";
import { normalizeKeepaFileReference } from "./keepaFileDownload.logical";

export function keepaMerchantsPath(panelMode: KeepaPanelMode): string {
  return `/client-managements/${panelMode}-panel/merchants`;
}

export function keepaIbanInquiriesPath(panelMode: KeepaPanelMode): string {
  return `/client-managements/${panelMode}-panel/iban-inquiries`;
}

export function keepaTenantSettingsPath(domain: string): string {
  return `/client-managements/tenant-panel/${domain}/settings`;
}

export const KEEPA_AUTH_ENDPOINTS = {
  login: "/accounts/login",
  refreshToken: "/accounts/refresh-token",
  logout: "/profiles/logout",
} as const;

export const KEEPA_FILE_UPLOAD = "/client-managements/file-managers/upload";

export const KEEPA_FILE_DOWNLOAD_BASE = "/client-managements/file-managers/download";

function encodeFileReferencePath(fileReference: string): string {
  const reference = normalizeKeepaFileReference(fileReference);
  const segments = reference.split("/").filter(Boolean).map((segment) => encodeURIComponent(segment));
  return segments.join("/");
}

export function keepaFileDownloadPath(fileReference: string): string {
  return `${KEEPA_FILE_DOWNLOAD_BASE}/${encodeFileReferencePath(fileReference)}`;
}

export function keepaFileGetPath(fileReference: string): string {
  return `/File/Get/${encodeFileReferencePath(fileReference)}`;
}

export function keepaFilePreviewDownloadPaths(fileReference: string): string[] {
  return [keepaFileDownloadPath(fileReference), keepaFileGetPath(fileReference)];
}
export const KEEPA_GEOGRAPHIES = "/client-managements/Geographies";
export function keepaGeographyById(id: number): string {
  return `/client-managements/Geographies/${id}`;
}
export const KEEPA_CATEGORIES = "/client-managements/categories";
export const KEEPA_BANKS = "/client-managements/banks";
export function keepaLegalTypes(panelMode: KeepaPanelMode, lookupId: number): string {
  return `/client-managements/${panelMode}-panel/lookup-items/${lookupId}`;
}

export const KEEPA_ENUMS = {
  identityType: "/client-managements/enums/IdentityTypeEnum",
  legalType: "/client-managements/enums/LegalTypeEnum",
  saleDisplayType: "/client-managements/enums/SaleTypeForDisplayEnum",
  merchantSalesChannelType: "/client-managements/enums/MerchantSalesChannelTypeEnum",
  acceptorAttractionType: "/client-managements/enums/AcceptorAttractionTypeEnum",
  positionConnectorType: "/client-managements/enums/PositionConnectorEnum",
  saleInPersonType: "/client-managements/enums/SaleInPersonTypeEnum",
  saleCashType: "/client-managements/enums/SaleCashTypeEnum",
} as const;

import type { KeepaApiEnvironment } from "./keepaApiEnvironment.type";

export type KeepaPanelMode = "admin" | "tenant" | "platform";

export interface KeepaSettings {
  apiEnvironment: KeepaApiEnvironment;
  apiBaseUrl: string;
  tenantSettingsDomain: string;
  tenantPrefixCode: string;
  tenantId: string;
  panelMode: KeepaPanelMode;
}

export const DEFAULT_KEEPA_SETTINGS: KeepaSettings = {
  apiEnvironment: "production",
  apiBaseUrl: "https://p.askdns.ir/creditcore/panelbff",
  tenantSettingsDomain: "spanel.keepa.ir",
  tenantPrefixCode: "10001",
  tenantId: "2",
  panelMode: "tenant",
};

export interface KeepaAuthSession {
  isAuthenticated: boolean;
  accessToken: string;
  refreshToken: string;
  expiresIn: number | null;
  permissions: string[];
  mode: KeepaPanelMode;
  apiBaseUrl: string;
}

export const EMPTY_KEEPA_AUTH_SESSION: KeepaAuthSession = {
  isAuthenticated: false,
  accessToken: "",
  refreshToken: "",
  expiresIn: null,
  permissions: [],
  mode: "admin",
  apiBaseUrl: "",
};

export interface KeepaLoginRequest {
  userName: string;
  password: string;
  tenantPrefixCode: string;
}

export interface KeepaAuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number | null;
  permissions: string[];
}

export interface KeepaRefreshTokenRequest {
  refreshToken: string;
}

export interface KeepaIndividual {
  firstName: string;
  lastName: string;
  nationalId: string;
  birthDate: string;
  mobile: string;
}

export interface KeepaLegal {
  name: string;
  nationalId: string;
  establishmentDate: string;
  registrationNumber: string;
  legalTypeId: number;
}

export interface KeepaStoreCalendar {
  day: number;
  status: boolean;
  from: string;
  to: string;
}

export interface KeepaStoreInfo {
  saleCashTypeType?: number;
  categories: number[];
  cityId?: number;
  latitude?: number;
  longitude?: number;
  postalCode?: string;
  address?: string;
  webSiteAddress: string;
  email: string;
  phones: string[];
  mobiles: string[];
  storeCalendar?: KeepaStoreCalendar[];
  description: string;
}

export interface KeepaFinancialInfo {
  isDefault: boolean;
  firstNameAccountOwner: string;
  lastNameAccountOwner: string;
  nationalIdAccountOwner: string;
  shabaNumber: string;
  accountNumber: string;
  bankId: number;
  cardNumber: string;
  branchCode: string;
}

export interface KeepaMerchantConnector {
  positionConnectorType: number;
  legalPositionType: number;
  nationalId: string;
  isDefault: boolean;
  firstName: string;
  lastName: string;
  mobile: string;
  phone: string;
  email: string;
}

export interface KeepaMerchantsRequest {
  logoFileReference: string;
  coverFileReference: string;
  personType: number;
  individual?: KeepaIndividual;
  legal?: KeepaLegal;
  address: string;
  postalCode: string;
  brandName: string;
  cityId: number;
  phone: string;
  email: string;
  acceptorAttractionType: number;
  storeInfo: KeepaStoreInfo;
  financialInfos: KeepaFinancialInfo[];
  merchantConnectors: KeepaMerchantConnector[];
  isOnlineSale: boolean;
  isWordPressStore: boolean;
  isOPGSaleInPerson: boolean;
  isVPOSSaleInPerson: boolean;
}

export interface KeepaGeographyItem {
  id: number;
  title: string;
}

export interface KeepaSelectItem {
  key: number;
  value: string;
}

export interface KeepaCategoryNode {
  id: number;
  title: string;
  items?: KeepaCategoryNode[];
}

export class KeepaAuthRequiredError extends Error {
  constructor() {
    super("KEEPA_AUTH_REQUIRED");
    this.name = "KeepaAuthRequiredError";
  }
}

export class KeepaApiError extends Error {
  readonly status: number;
  readonly details: string;

  constructor(status: number, details: string) {
    super(details);
    this.name = "KeepaApiError";
    this.status = status;
    this.details = details;
  }
}

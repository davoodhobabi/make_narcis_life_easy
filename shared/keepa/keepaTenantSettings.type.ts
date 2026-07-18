export interface KeepaTenantConfigResponse {
  id: number;
  tenantTitle: string;
  title: string;
  description: string;
  backgroundColor: string;
  domainName: string;
  appPrefix: string;
  portalPrefix: string;
  ipgPrefix: string;
  cpgPrefix: string;
  portalApiPrefix: string;
  appApiPrefix: string;
  paymentApiPrefix: string;
  tenantPrefixCode: number;
  isAdmin: boolean;
  logo: string;
  faviconIcon: string;
  hasCoWallet: boolean;
  hasAnonymous: boolean;
}

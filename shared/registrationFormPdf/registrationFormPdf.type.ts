import type { MerchantRecord } from "../merchantRegistration.type";

export type RegistrationFormPdfInput = MerchantRecord;

export type RegistrationFormPdfAssets = {
  logoUrl: string;
  fontWoff2Url: string;
  fontWoffUrl: string;
};

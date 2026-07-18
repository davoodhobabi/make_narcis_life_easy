import type { LegalEntityType } from "../merchantRegistration.type";

export type ContractValidationTab = "basic" | "contract" | "financial" | "internal";

export type ContractFormFieldId =
  | "personOrCompanyName"
  | "storeOrBrand"
  | "nationalId"
  | "fatherName"
  | "postalCode"
  | "postalAddress"
  | "storeAddress"
  | "phonePrimary"
  | "representativePhone"
  | "storeEmail"
  | "financialContactEmail"
  | "companyRegistration"
  | "companyEconomicCode"
  | "representativeName"
  | "ceoName"
  | "gazetteNumber"
  | "contractNumber"
  | "contractDate"
  | "contractEndDate"
  | "repaymentPeriod"
  | "purchaseTimeRange"
  | "contractPercent"
  | "sheba"
  | "bankName"
  | "accountHolderName";

export interface ContractValidationIssue {
  fieldId: ContractFormFieldId;
  tab: ContractValidationTab;
  label: string;
}

export interface ContractValidationResult {
  valid: boolean;
  issues: ContractValidationIssue[];
}

export interface ContractValidationContext {
  legalEntityType: LegalEntityType;
}

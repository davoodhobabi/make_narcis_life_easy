export type KeepaValidationTab = "basic" | "contract" | "financial" | "internal";

export type KeepaFormFieldId =
  | "acceptorAttractionType"
  | "storeOrBrand"
  | "provinceId"
  | "cityId"
  | "postalCode"
  | "postalAddress"
  | "phonePrimary"
  | "storeEmail"
  | "personOrCompanyName"
  | "nationalId"
  | "companyRegistration"
  | "legalTypeId"
  | "legalEstablishmentDate"
  | "personType"
  | "saleType"
  | "saleInPersonType"
  | "saleCashTypeType"
  | "storeCalendar"
  | "individualBirthDate"
  | "categoryIds"
  | "logoFileReference"
  | "coverFileReference"
  | "storeWebsite"
  | "storeCategory"
  | "storeDescription"
  | "accountHolderName"
  | "sheba"
  | "bankId"
  | "representativeName"
  | "representativePhone"
  | "posionConnectorType";

export type KeepaValidationIssue = {
  fieldId: KeepaFormFieldId;
  tab: KeepaValidationTab;
  label: string;
  message: string;
};

export type KeepaValidationResult = {
  valid: boolean;
  issues: KeepaValidationIssue[];
};

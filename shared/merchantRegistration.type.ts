export type LegalEntityType = "natural" | "private_legal" | "state_legal";

export type SalesChannelMode = "omnichannel" | "online_only" | "offline_only";

export type RepaymentMethod = "installment" | "lump_sum" | "";

export type InterestMode = "percent" | "cash" | "";

export type RepaymentChannel = "check" | "bank_transfer" | "";

export interface MerchantStoreCalendarDay {
  day: number;
  status: boolean;
  from: string;
  to: string;
}

export interface MerchantRegistrationForm {
  legalEntityType: LegalEntityType;
  personOrCompanyName: string;
  storeOrBrand: string;
  ceoName: string;
  nationalId: string;
  fatherName: string;
  postalCode: string;
  companyRegistration: string;
  companyEconomicCode: string;
  gazetteNumber: string;
  phonePrimary: string;
  representativeName: string;
  representativePhone: string;
  postalAddress: string;
  salesChannelMode: SalesChannelMode;
  siteBuilderCooperation: boolean;
  siteBuilderName: string;
  siteBuilderNotes: string;
  posFundEnabled: boolean;
  posFundName: string;
  posFundNotes: string;
  storeAddress: string;
  storeEmail: string;
  storeWebsite: string;
  storeCategory: string;
  storeCategoryLabel: string;
  salesCategory: string;
  isChain: boolean;
  branchCount: string;
  province: string;
  city: string;
  contractNumber: string;
  contractDate: string;
  contractStartDate: string;
  contractEndDate: string;
  renewalStatus: string;
  autoRenewal: string;
  hasAppendix: boolean;
  hasGuaranteeCheck: boolean;
  guaranteeAmount: string;
  hasInsuranceDeduction: boolean;
  insuranceDeductionPercent: string;
  purchaseTimeRange: string;
  repaymentMethod: RepaymentMethod;
  repaymentPeriod: string;
  contractPercent: string;
  interestMode: InterestMode;
  interestAmount: string;
  repaymentChannel: RepaymentChannel;
  accountHolderName: string;
  bankName: string;
  sheba: string;
  shebaInquiryVerified: boolean;
  shebaInquiryKey: string;
  branchNameOrCode: string;
  accountNumber: string;
  financialContactFullName: string;
  financialContactEmail: string;
  financialContactPhone: string;
  merchantDepartment: string;
  salesExpertName: string;
  marketingScore: string;
  contractNotes: string;
  managerDepartmentSummary: string;
  personType: number;
  acceptorAttractionType: number;
  saleType: number;
  brandName: string;
  provinceId: number | null;
  cityId: number | null;
  address: string;
  phone: string;
  email: string;
  legalTypeId: number | null;
  legalName: string;
  legalNationalId: string;
  legalRegistrationNumber: string;
  legalEstablishmentDate: string;
  individualNationalId: string;
  individualBirthDate: string;
  individualFirstName: string;
  individualLastName: string;
  individualMobile: string;
  categoryIds: number[][];
  logoFileReference: string;
  coverFileReference: string;
  logoPreviewDataUrl: string;
  coverPreviewDataUrl: string;
  webSiteAddress: string;
  storeDescription: string;
  isOnlineSale: boolean;
  isWordPressStore: boolean;
  isOPGSaleInPerson: boolean;
  isVPOSSaleInPerson: boolean;
  saleInPersonType: number | null;
  saleCashTypeType: number | null;
  storeCalendar: MerchantStoreCalendarDay[];
  storeProvinceId: number | null;
  storeCityId: number | null;
  storePostalCode: string;
  firstNameAccountOwner: string;
  lastNameAccountOwner: string;
  nationalIdAccountOwner: string;
  bankId: number | null;
  cardNumber: string;
  branchCode: string;
  connectorFirstName: string;
  connectorLastName: string;
  connectorNationalId: string;
  connectorMobile: string;
  connectorPhone: string;
  connectorEmail: string;
  posionConnectorType: number | null;
  legalPositionType: number;
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
  note: string;
  doneAt: string | null;
}

export interface MerchantRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  title: string;
  keepaMerchantId: number | null;
  form: MerchantRegistrationForm;
  checklist: ChecklistItem[];
}

export interface MerchantsFilePayload {
  version: 1;
  records: MerchantRecord[];
}

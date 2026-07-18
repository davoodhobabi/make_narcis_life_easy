import { syncLegacySaleTypeFromChannels } from "@shared/keepa/keepaMerchantSalesChannel.logical";
import { createDefaultStoreCalendar, normalizeStoreCalendar } from "@shared/keepa/merchantSaleChannel.logical";
import { migrateLegacyStoreDescriptionFields } from "@shared/keepa/mapKeepaStoreInfo.logical";
import { reconcileShebaInquiryState } from "@shared/keepa/shebaInquiry.logical";
import type {
  ChecklistItem,
  MerchantRecord,
  MerchantRegistrationForm,
} from "@shared/merchantRegistration.type";

const DEFAULT_SALES_EXPERT = "نارسیس قلی پور";

export function createDefaultChecklist(): ChecklistItem[] {
  return [
    { id: "contract_done", label: "قرارداد تنظیم شد", done: false, note: "", doneAt: null },
    { id: "jira_task", label: "تسک جیرا ساخته شد", done: false, note: "", doneAt: null },
    { id: "panel_created", label: "پنل ایجاد شد", done: false, note: "", doneAt: null },
  ];
}

export function createEmptyForm(): MerchantRegistrationForm {
  return {
    legalEntityType: "natural",
    personOrCompanyName: "",
    storeOrBrand: "",
    ceoName: "",
    nationalId: "",
    fatherName: "",
    postalCode: "",
    companyRegistration: "",
    companyEconomicCode: "",
    gazetteNumber: "",
    phonePrimary: "",
    representativeName: "",
    representativePhone: "",
    postalAddress: "",
    salesChannelMode: "online_only",
    siteBuilderCooperation: false,
    siteBuilderName: "",
    siteBuilderNotes: "",
    posFundEnabled: false,
    posFundName: "",
    posFundNotes: "",
    storeAddress: "",
    storeEmail: "",
    storeWebsite: "",
    storeCategory: "",
    storeCategoryLabel: "",
    salesCategory: "",
    isChain: false,
    branchCount: "",
    province: "",
    city: "",
    contractNumber: "",
    contractDate: "",
    contractStartDate: "",
    contractEndDate: "",
    renewalStatus: "",
    autoRenewal: "",
    hasAppendix: false,
    hasGuaranteeCheck: false,
    guaranteeAmount: "",
    hasInsuranceDeduction: true,
    insuranceDeductionPercent: "",
    purchaseTimeRange: "",
    repaymentMethod: "",
    repaymentPeriod: "",
    contractPercent: "",
    interestMode: "",
    interestAmount: "",
    repaymentChannel: "",
    accountHolderName: "",
    bankName: "",
    sheba: "",
    shebaInquiryVerified: false,
    shebaInquiryKey: "",
    branchNameOrCode: "",
    accountNumber: "",
    financialContactFullName: "",
    financialContactEmail: "",
    financialContactPhone: "",
    merchantDepartment: "",
    salesExpertName: DEFAULT_SALES_EXPERT,
    marketingScore: "",
    contractNotes: "",
    managerDepartmentSummary: "",
    personType: 2,
    acceptorAttractionType: 1,
    saleType: 2,
    isOnlineSale: true,
    isWordPressStore: false,
    isOPGSaleInPerson: false,
    isVPOSSaleInPerson: false,
    brandName: "",
    provinceId: null,
    cityId: null,
    address: "",
    phone: "",
    email: "",
    legalTypeId: null,
    legalName: "",
    legalNationalId: "",
    legalRegistrationNumber: "",
    legalEstablishmentDate: "",
    individualNationalId: "",
    individualBirthDate: "",
    individualFirstName: "",
    individualLastName: "",
    individualMobile: "",
    categoryIds: [],
    logoFileReference: "",
    coverFileReference: "",
    logoPreviewDataUrl: "",
    coverPreviewDataUrl: "",
    webSiteAddress: "",
    storeDescription: "",
    saleInPersonType: null,
    saleCashTypeType: null,
    storeCalendar: createDefaultStoreCalendar(),
    storeProvinceId: null,
    storeCityId: null,
    storePostalCode: "",
    firstNameAccountOwner: "",
    lastNameAccountOwner: "",
    nationalIdAccountOwner: "",
    bankId: null,
    cardNumber: "",
    branchCode: "",
    connectorFirstName: "",
    connectorLastName: "",
    connectorNationalId: "",
    connectorMobile: "",
    connectorPhone: "",
    connectorEmail: "",
    posionConnectorType: null,
    legalPositionType: 1,
  };
}

export function normalizeMerchantForm(form: MerchantRegistrationForm): MerchantRegistrationForm {
  const hasChannelFlags =
    form.isOnlineSale || form.isWordPressStore || form.isOPGSaleInPerson || form.isVPOSSaleInPerson;

  const saleType = hasChannelFlags
    ? syncLegacySaleTypeFromChannels(form)
    : form.saleType > 0
      ? form.saleType
      : form.salesChannelMode === "online_only"
        ? 2
        : form.salesChannelMode === "offline_only"
          ? 3
          : 0;

  const isOnlineSale = hasChannelFlags ? form.isOnlineSale : saleType === 1 || saleType === 2;
  const isOPGSaleInPerson = hasChannelFlags ? form.isOPGSaleInPerson : saleType === 1 || saleType === 3;
  const isWordPressStore = hasChannelFlags ? form.isWordPressStore : false;
  const isVPOSSaleInPerson = hasChannelFlags ? form.isVPOSSaleInPerson : false;

  const storeTextFields = migrateLegacyStoreDescriptionFields(form);

  return reconcileShebaInquiryState({
    ...form,
    ...storeTextFields,
    saleType,
    isOnlineSale,
    isWordPressStore,
    isOPGSaleInPerson,
    isVPOSSaleInPerson,
    salesChannelMode:
      saleType === 2 ? "online_only" : saleType === 3 ? "offline_only" : saleType === 1 ? "omnichannel" : form.salesChannelMode,
    logoPreviewDataUrl: form.logoPreviewDataUrl ?? "",
    coverPreviewDataUrl: form.coverPreviewDataUrl ?? "",
    storeCalendar: normalizeStoreCalendar(form.storeCalendar),
    shebaInquiryVerified: form.shebaInquiryVerified === true,
    shebaInquiryKey: form.shebaInquiryKey ?? "",
    storeCategoryLabel: form.storeCategoryLabel ?? "",
  });
}

export function normalizeMerchantRecord(record: MerchantRecord): MerchantRecord {
  return {
    ...record,
    keepaMerchantId: record.keepaMerchantId ?? null,
    form: normalizeMerchantForm({
      ...createEmptyForm(),
      ...record.form,
    }),
  };
}

export function createNewMerchantRecord(): MerchantRecord {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
    title: "پذیرنده جدید",
    keepaMerchantId: null,
    form: createEmptyForm(),
    checklist: createDefaultChecklist(),
  };
}

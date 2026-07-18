import { formatJalali, isoToJalali } from "../jalaaliDate/jalaaliDate.logical";
import type { MerchantRegistrationForm } from "../merchantRegistration.type";
import { parseStoreCategoriesFromApi } from "./mapKeepaStoreInfo.logical";
import { mapStoreCalendarFromApi } from "./merchantSaleChannel.logical";
import { shebaInquiryVerifiedPatch } from "./shebaInquiry.logical";
import type { KeepaMerchantDetailResponse } from "./keepaMerchantDetail.type";

const LOGO_ATTACHMENT_CATEGORY = 10;
const COVER_ATTACHMENT_CATEGORY = 11;

function findAttachmentReference(
  attachments: KeepaMerchantDetailResponse["attachments"],
  category: number,
): string {
  if (!attachments?.length) {
    return "";
  }

  const match = attachments.find((item) => item.attachmentCategory === category);
  return match?.fileReference?.trim() ?? "";
}

function gregorianIsoToJalaliInput(iso: string): string {
  const jalali = isoToJalali(iso);
  return jalali ? formatJalali(jalali) : "";
}

function mapPersonTypeToLegalEntityType(personType: number | undefined): MerchantRegistrationForm["legalEntityType"] {
  if (personType === 1) {
    return "private_legal";
  }
  return "natural";
}

export function mapKeepaMerchantDetailToFormPatch(
  detail: KeepaMerchantDetailResponse,
  current: MerchantRegistrationForm,
): Partial<MerchantRegistrationForm> {
  const store = detail.storeInfo;
  const individual = detail.individual;
  const legal = detail.legal;
  const financial = detail.financialInfos?.[0];
  const connector = detail.merchantConnectors?.[0];
  const personType = detail.personType ?? current.personType;
  const isLegal = personType === 1;

  const parsedCategories = parseStoreCategoriesFromApi(
    store?.categories,
    current.categoryIds,
    current.storeCategoryLabel,
  );
  const storeCalendarFromApi = mapStoreCalendarFromApi(store?.storeCalendar);
  const accountHolderName = financial
    ? `${financial.firstName ?? ""} ${financial.lastName ?? ""}`.trim() || current.accountHolderName
    : current.accountHolderName;

  return {
    personType,
    legalEntityType: mapPersonTypeToLegalEntityType(personType),
    acceptorAttractionType: detail.acceptorAttractionType ?? current.acceptorAttractionType,
    saleType: detail.saleType ?? current.saleType,
    isOnlineSale: detail.isOnlineSale ?? current.isOnlineSale,
    isWordPressStore: detail.isWordPressStore ?? current.isWordPressStore,
    isOPGSaleInPerson: detail.isOPGSaleInPerson ?? current.isOPGSaleInPerson,
    isVPOSSaleInPerson: detail.isVPOSSaleInPerson ?? current.isVPOSSaleInPerson,
    brandName: detail.brandName?.trim() ?? current.brandName,
    storeOrBrand: detail.brandName?.trim() ?? current.storeOrBrand,
    address: detail.address?.trim() ?? current.address,
    postalCode: detail.postalCode?.trim() ?? current.postalCode,
    postalAddress: detail.address?.trim() ?? current.postalAddress,
    provinceId: detail.provinceId ?? current.provinceId,
    cityId: detail.cityId ?? current.cityId,
    province: detail.provinceTitle?.trim() || current.province,
    city: detail.cityTitle?.trim() || current.city,
    phone: detail.phone?.trim() ?? current.phone,
    phonePrimary: detail.phone?.trim() ?? current.phonePrimary,
    email: detail.email?.trim() ?? current.email,
    storeEmail: store?.email?.trim() ?? current.storeEmail,
    webSiteAddress: store?.webSiteAddress?.trim() ?? current.webSiteAddress,
    storeWebsite: store?.webSiteAddress?.trim() ?? current.storeWebsite,
    storeDescription: store?.description?.trim() ?? current.storeDescription,
    storeCategory: "",
    storeCategoryLabel: parsedCategories.categoryLabel,
    storeAddress: store?.address?.trim() ?? current.storeAddress,
    storeProvinceId: store?.provinceId ?? current.storeProvinceId,
    storeCityId: store?.cityId ?? current.storeCityId,
    storePostalCode: store?.postalCode?.trim() ?? current.storePostalCode,
    saleInPersonType: store?.saleInPersonType ?? current.saleInPersonType,
    saleCashTypeType: store?.saleCashTypeType ?? current.saleCashTypeType,
    categoryIds: parsedCategories.categoryIds,
    ...(storeCalendarFromApi ? { storeCalendar: storeCalendarFromApi } : {}),
    accountHolderName,
    logoFileReference: findAttachmentReference(detail.attachments, LOGO_ATTACHMENT_CATEGORY) || current.logoFileReference,
    coverFileReference:
      findAttachmentReference(detail.attachments, COVER_ATTACHMENT_CATEGORY) || current.coverFileReference,
    individualNationalId: individual?.nationalId?.trim() ?? current.individualNationalId,
    individualBirthDate: individual?.birthDate
      ? gregorianIsoToJalaliInput(individual.birthDate) || current.individualBirthDate
      : current.individualBirthDate,
    individualFirstName: individual?.firstName?.trim() ?? current.individualFirstName,
    individualLastName: individual?.lastName?.trim() ?? current.individualLastName,
    individualMobile: individual?.mobile?.trim() ?? current.individualMobile,
    personOrCompanyName:
      isLegal
        ? legal?.name?.trim() ?? current.personOrCompanyName
        : `${individual?.firstName ?? ""} ${individual?.lastName ?? ""}`.trim() || current.personOrCompanyName,
    nationalId: isLegal
      ? legal?.nationalId?.trim() ?? current.nationalId
      : individual?.nationalId?.trim() ?? current.nationalId,
    legalName: legal?.name?.trim() ?? current.legalName,
    legalNationalId: legal?.nationalId?.trim() ?? current.legalNationalId,
    legalRegistrationNumber: legal?.registrationNumber?.trim() ?? current.legalRegistrationNumber,
    companyRegistration: legal?.registrationNumber?.trim() ?? current.companyRegistration,
    legalEstablishmentDate: legal?.establishmentDate
      ? gregorianIsoToJalaliInput(legal.establishmentDate) || current.legalEstablishmentDate
      : current.legalEstablishmentDate,
    firstNameAccountOwner: financial?.firstName?.trim() ?? current.firstNameAccountOwner,
    lastNameAccountOwner: financial?.lastName?.trim() ?? current.lastNameAccountOwner,
    nationalIdAccountOwner: financial?.nationalId?.trim() ?? current.nationalIdAccountOwner,
    bankId: financial?.bankId ?? current.bankId,
    cardNumber: financial?.cardNumber?.trim() ?? current.cardNumber,
    branchCode: financial?.branchCode?.trim() ?? current.branchCode,
    sheba: financial?.sheba?.trim() ?? current.sheba,
    ...(financial?.sheba?.trim() && !isLegal
      ? shebaInquiryVerifiedPatch({
          ...current,
          personType,
          legalEntityType: mapPersonTypeToLegalEntityType(personType),
          sheba: financial.sheba.trim(),
          nationalIdAccountOwner: financial?.nationalId?.trim() ?? current.nationalIdAccountOwner,
          nationalId: individual?.nationalId?.trim() ?? current.nationalId,
        })
      : financial?.sheba?.trim() && isLegal
        ? { shebaInquiryVerified: false, shebaInquiryKey: "" }
        : {}),
    connectorFirstName: connector?.firstName?.trim() ?? current.connectorFirstName,
    connectorLastName: connector?.lastName?.trim() ?? current.connectorLastName,
    connectorNationalId: connector?.nationalId?.trim() ?? current.connectorNationalId,
    connectorMobile: connector?.mobile?.trim() ?? current.connectorMobile,
    connectorPhone: connector?.phone?.trim() ?? current.connectorPhone,
    connectorEmail: connector?.email?.trim() ?? current.connectorEmail,
    representativeName:
      `${connector?.firstName ?? ""} ${connector?.lastName ?? ""}`.trim() || current.representativeName,
    representativePhone: connector?.mobile?.trim() ?? current.representativePhone,
    posionConnectorType: connector?.positionConnectorType ?? current.posionConnectorType,
  };
}

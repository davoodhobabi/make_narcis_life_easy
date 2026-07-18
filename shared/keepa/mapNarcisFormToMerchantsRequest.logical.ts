import { jalaliInputToGregorianIso } from "../jalaaliDate/jalaaliDate.logical";
import type { MerchantRegistrationForm } from "../merchantRegistration.type";
import type { KeepaMerchantsRequest } from "./keepaApi.type";
import {
  hasActiveMerchantSalesChannel,
  isInPersonMerchantSale,
  resolveMerchantSalesChannelsFromForm,
} from "./keepaMerchantSalesChannel.logical";
import { resolveStoreDescriptionFromForm } from "./mapKeepaStoreInfo.logical";
import { mapStoreCalendarToApi } from "./merchantSaleChannel.logical";
import { formatShebaForDisplay } from "./shebaInquiry.logical";

function trim(v: string): string {
  return v.trim();
}

function splitPersonName(full: string): { first: string; last: string } {
  const parts = trim(full).split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { first: "", last: "" };
  if (parts.length === 1) return { first: parts[0], last: "" };
  return { first: parts[0], last: parts.slice(1).join(" ") };
}

function normalizeSheba(raw: string): string {
  const v = trim(raw);
  if (!v) return "";
  return formatShebaForDisplay(v, "");
}

function resolvePersonType(form: MerchantRegistrationForm): number {
  if (form.personType === 1 || form.personType === 2) return form.personType;
  return form.legalEntityType === "natural" ? 2 : 1;
}

function resolveLegalTypeId(form: MerchantRegistrationForm): number {
  if (form.legalTypeId) return form.legalTypeId;
  if (form.legalEntityType === "state_legal") return 2;
  if (form.legalEntityType === "private_legal") return 1;
  return 1;
}

function simplifyCategories(categoryIds: number[][]): number[] {
  return categoryIds
    .map((arr) => (arr.length === 1 ? arr[0] : arr[1]))
    .map((id) => Number(id))
    .filter((id) => Number.isInteger(id) && id > 0);
}

export function mapNarcisFormToMerchantsRequest(form: MerchantRegistrationForm): KeepaMerchantsRequest {
  const personType = resolvePersonType(form);
  const legal = personType === 1;
  const salesChannels = resolveMerchantSalesChannelsFromForm(form);

  if (!hasActiveMerchantSalesChannel(form)) {
    throw new Error("حداقل یکی از کانال‌های فروش باید فعال باشد.");
  }

  const brandName = trim(form.brandName || form.storeOrBrand);
  const address = trim(form.address || form.postalAddress || form.storeAddress);
  const phone = trim(form.phone || form.phonePrimary || form.representativePhone);
  const email = trim(form.email || form.storeEmail || form.financialContactEmail);

  const ownerParts = splitPersonName(form.accountHolderName);
  const connectorParts = splitPersonName(form.representativeName || form.financialContactFullName);

  const firstNameOwner = trim(form.firstNameAccountOwner || ownerParts.first);
  const lastNameOwner = trim(form.lastNameAccountOwner || ownerParts.last);

  const connectorFirst = trim(form.connectorFirstName || connectorParts.first);
  const connectorLast = trim(form.connectorLastName || connectorParts.last);

  const individualFirst = trim(form.individualFirstName || splitPersonName(form.personOrCompanyName).first);
  const individualLast = trim(form.individualLastName || splitPersonName(form.personOrCompanyName).last);

  const storeCategories = simplifyCategories(form.categoryIds ?? []);
  const storePhones = [phone, trim(form.connectorPhone), trim(form.phonePrimary)].filter(Boolean);
  const storeMobiles = [
    trim(form.individualMobile),
    trim(form.connectorMobile || form.representativePhone),
    trim(form.phonePrimary),
  ].filter(Boolean);

  const inPerson = isInPersonMerchantSale(form);
  const storeInfo: KeepaMerchantsRequest["storeInfo"] = {
    categories: storeCategories,
    webSiteAddress: trim(form.webSiteAddress || form.storeWebsite),
    email: trim(form.storeEmail || email),
    phones: storePhones.length ? storePhones : [phone].filter(Boolean),
    mobiles: storeMobiles.length ? storeMobiles : [connectorMobileFrom(form)].filter(Boolean),
    description: trim(resolveStoreDescriptionFromForm(form)),
    storeCalendar: mapStoreCalendarToApi(form.storeCalendar, inPerson),
    cityId: form.cityId ?? undefined,
  };

  if (inPerson) {
    storeInfo.cityId = form.storeCityId ?? form.cityId ?? undefined;
    storeInfo.postalCode = trim(form.storePostalCode || form.postalCode);
    storeInfo.address = trim(form.storeAddress || address);
    if (form.saleCashTypeType != null) {
      storeInfo.saleCashTypeType = form.saleCashTypeType;
    }
  }

  const request: KeepaMerchantsRequest = {
    personType,
    logoFileReference: trim(form.logoFileReference),
    coverFileReference: trim(form.coverFileReference),
    address,
    postalCode: trim(form.postalCode),
    brandName,
    cityId: form.cityId ?? 0,
    phone,
    email,
    acceptorAttractionType: form.acceptorAttractionType || 1,
    storeInfo,
    financialInfos: [
      {
        isDefault: true,
        firstNameAccountOwner: firstNameOwner,
        lastNameAccountOwner: legal ? "" : lastNameOwner,
        nationalIdAccountOwner: trim(form.nationalIdAccountOwner || form.nationalId),
        shabaNumber: normalizeSheba(form.sheba),
        accountNumber: trim(form.accountNumber),
        bankId: form.bankId ?? 0,
        cardNumber: trim(form.cardNumber),
        branchCode: trim(form.branchCode || form.branchNameOrCode),
      },
    ],
    merchantConnectors: [
      {
        positionConnectorType: form.posionConnectorType ?? 10,
        legalPositionType: form.legalPositionType ?? 1,
        nationalId: trim(form.connectorNationalId || form.nationalId),
        isDefault: true,
        firstName: connectorFirst,
        lastName: connectorLast,
        mobile: trim(form.connectorMobile || form.representativePhone || form.financialContactPhone),
        phone: trim(form.connectorPhone || form.phonePrimary),
        email: trim(form.connectorEmail || form.financialContactEmail || form.storeEmail),
      },
    ],
    isOnlineSale: salesChannels.isOnlineSale,
    isWordPressStore: salesChannels.isWordPressStore,
    isOPGSaleInPerson: salesChannels.isOPGSaleInPerson,
    isVPOSSaleInPerson: salesChannels.isVPOSSaleInPerson,
  };

  if (legal) {
    request.legal = {
      name: trim(form.legalName || form.personOrCompanyName),
      nationalId: trim(form.legalNationalId || form.nationalId),
      establishmentDate: jalaliInputToGregorianIso(form.legalEstablishmentDate),
      registrationNumber: trim(form.legalRegistrationNumber || form.companyRegistration),
      legalTypeId: resolveLegalTypeId(form),
    };
  } else {
    request.individual = {
      firstName: individualFirst,
      lastName: individualLast,
      nationalId: trim(form.individualNationalId || form.nationalId),
      birthDate: jalaliInputToGregorianIso(form.individualBirthDate),
      mobile: trim(form.individualMobile || form.phonePrimary),
    };
  }

  return request;
}

function connectorMobileFrom(form: MerchantRegistrationForm): string {
  return trim(form.connectorMobile || form.representativePhone || form.financialContactPhone);
}

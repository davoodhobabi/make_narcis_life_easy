export type KeepaMerchantAttachment = {
  fileReference?: string;
  attachmentCategory?: number;
};

export type KeepaMerchantStoreCalendarItem = {
  day?: number;
  status?: boolean;
  from?: string;
  to?: string;
};

export type KeepaMerchantDetailResponse = {
  id?: number;
  personType?: number;
  address?: string;
  postalCode?: string;
  brandName?: string;
  provinceId?: number;
  cityId?: number;
  phone?: string;
  email?: string;
  acceptorAttractionType?: number;
  saleType?: number;
  provinceTitle?: string;
  cityTitle?: string;
  isOnlineSale?: boolean;
  isWordPressStore?: boolean;
  isOPGSaleInPerson?: boolean;
  isVPOSSaleInPerson?: boolean;
  individual?: {
    nationalId?: string;
    birthDate?: string;
    firstName?: string;
    lastName?: string;
    mobile?: string;
  };
  legal?: {
    name?: string;
    nationalId?: string;
    registrationNumber?: string;
    establishmentDate?: string;
  };
  storeInfo?: {
    categories?: Array<number | { id?: number; title?: string }>;
    webSiteAddress?: string;
    email?: string;
    phones?: string[];
    mobiles?: string[];
    description?: string;
    saleInPersonType?: number;
    saleCashTypeType?: number;
    storeCalendar?: KeepaMerchantStoreCalendarItem[];
    provinceId?: number;
    cityId?: number;
    postalCode?: string;
    address?: string;
  };
  financialInfos?: Array<{
    firstName?: string;
    lastName?: string;
    nationalId?: string;
    bankId?: number;
    cardNumber?: string;
    branchCode?: string;
    sheba?: string;
  }>;
  merchantConnectors?: Array<{
    firstName?: string;
    lastName?: string;
    nationalId?: string;
    mobile?: string;
    phone?: string;
    email?: string;
    positionConnectorType?: number;
  }>;
  attachments?: KeepaMerchantAttachment[];
};

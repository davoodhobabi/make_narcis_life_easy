import type { MerchantRegistrationForm } from "../merchantRegistration.type";

export const KEEPA_MERCHANT_SALES_CHANNEL_KEY = {
  onlineCpg: 1,
  wordPress: 2,
  opgInPerson: 3,
  vposInPerson: 4,
} as const;

export type MerchantSalesChannelFlags = {
  isOnlineSale: boolean;
  isWordPressStore: boolean;
  isOPGSaleInPerson: boolean;
  isVPOSSaleInPerson: boolean;
};

export function resolveMerchantSalesChannelsFromForm(form: MerchantRegistrationForm): MerchantSalesChannelFlags {
  if (
    form.isOnlineSale ||
    form.isWordPressStore ||
    form.isOPGSaleInPerson ||
    form.isVPOSSaleInPerson
  ) {
    return {
      isOnlineSale: form.isOnlineSale,
      isWordPressStore: form.isWordPressStore,
      isOPGSaleInPerson: form.isOPGSaleInPerson,
      isVPOSSaleInPerson: form.isVPOSSaleInPerson,
    };
  }

  const saleType = form.saleType;
  if (saleType === 1) {
    return {
      isOnlineSale: true,
      isWordPressStore: false,
      isOPGSaleInPerson: true,
      isVPOSSaleInPerson: false,
    };
  }
  if (saleType === 2) {
    return {
      isOnlineSale: true,
      isWordPressStore: false,
      isOPGSaleInPerson: false,
      isVPOSSaleInPerson: false,
    };
  }
  if (saleType === 3) {
    return {
      isOnlineSale: false,
      isWordPressStore: false,
      isOPGSaleInPerson: true,
      isVPOSSaleInPerson: false,
    };
  }

  return {
    isOnlineSale: false,
    isWordPressStore: false,
    isOPGSaleInPerson: false,
    isVPOSSaleInPerson: false,
  };
}

export function hasActiveMerchantSalesChannel(form: MerchantRegistrationForm): boolean {
  const channels = resolveMerchantSalesChannelsFromForm(form);
  return (
    channels.isOnlineSale ||
    channels.isWordPressStore ||
    channels.isOPGSaleInPerson ||
    channels.isVPOSSaleInPerson
  );
}

export function isOnlineMerchantSale(form: MerchantRegistrationForm): boolean {
  const channels = resolveMerchantSalesChannelsFromForm(form);
  return channels.isOnlineSale || channels.isWordPressStore;
}

export function isInPersonMerchantSale(form: MerchantRegistrationForm): boolean {
  const channels = resolveMerchantSalesChannelsFromForm(form);
  return channels.isOPGSaleInPerson || channels.isVPOSSaleInPerson;
}

export function merchantSalesChannelKeyToField(
  channelKey: number,
): keyof MerchantSalesChannelFlags | null {
  switch (channelKey) {
    case KEEPA_MERCHANT_SALES_CHANNEL_KEY.onlineCpg:
      return "isOnlineSale";
    case KEEPA_MERCHANT_SALES_CHANNEL_KEY.wordPress:
      return "isWordPressStore";
    case KEEPA_MERCHANT_SALES_CHANNEL_KEY.opgInPerson:
      return "isOPGSaleInPerson";
    case KEEPA_MERCHANT_SALES_CHANNEL_KEY.vposInPerson:
      return "isVPOSSaleInPerson";
    default:
      return null;
  }
}

export function selectedMerchantSalesChannelKeys(form: MerchantRegistrationForm): number[] {
  const channels = resolveMerchantSalesChannelsFromForm(form);
  const keys: number[] = [];
  if (channels.isOnlineSale) keys.push(KEEPA_MERCHANT_SALES_CHANNEL_KEY.onlineCpg);
  if (channels.isWordPressStore) keys.push(KEEPA_MERCHANT_SALES_CHANNEL_KEY.wordPress);
  if (channels.isOPGSaleInPerson) keys.push(KEEPA_MERCHANT_SALES_CHANNEL_KEY.opgInPerson);
  if (channels.isVPOSSaleInPerson) keys.push(KEEPA_MERCHANT_SALES_CHANNEL_KEY.vposInPerson);
  return keys;
}

export function syncLegacySaleTypeFromChannels(form: MerchantRegistrationForm): number {
  const channels = resolveMerchantSalesChannelsFromForm(form);
  const online = channels.isOnlineSale || channels.isWordPressStore;
  const inPerson = channels.isOPGSaleInPerson || channels.isVPOSSaleInPerson;
  if (online && inPerson) return 1;
  if (inPerson) return 3;
  if (online) return 2;
  return 0;
}

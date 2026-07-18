import type { MerchantRegistrationForm, MerchantStoreCalendarDay } from "../merchantRegistration.type";
import type { KeepaSelectItem } from "./keepaApi.type";
import type { KeepaStoreCalendar } from "./keepaApi.type";
import type { KeepaMerchantStoreCalendarItem } from "./keepaMerchantDetail.type";

export type SaleChannelDisplayKeys = {
  onlineKey: number;
  inPersonKey: number;
};

const DEFAULT_SALE_CHANNEL_DISPLAY_KEYS: SaleChannelDisplayKeys = {
  onlineKey: 2,
  inPersonKey: 3,
};

function normalizeSaleChannelLabel(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function resolveSaleChannelDisplayKeys(
  items: KeepaSelectItem[],
): SaleChannelDisplayKeys {
  if (!items.length) {
    return DEFAULT_SALE_CHANNEL_DISPLAY_KEYS;
  }

  let onlineKey: number | null = null;
  let inPersonKey: number | null = null;

  for (const item of items) {
    const label = normalizeSaleChannelLabel(item.value);
    if (!label) continue;
    if (/آنلاین|اینترنت|online|web/.test(label)) {
      onlineKey = item.key;
    }
    if (/حضوری|حضور|in[- ]?person|offline|فیزیک/.test(label)) {
      inPersonKey = item.key;
    }
  }

  const hasLegacyKeys = items.some((item) => item.key === 2) && items.some((item) => item.key === 3);

  return {
    onlineKey: onlineKey ?? (hasLegacyKeys ? 2 : items[0]?.key ?? DEFAULT_SALE_CHANNEL_DISPLAY_KEYS.onlineKey),
    inPersonKey:
      inPersonKey ??
      (hasLegacyKeys ? 3 : items[1]?.key ?? items[0]?.key ?? DEFAULT_SALE_CHANNEL_DISPLAY_KEYS.inPersonKey),
  };
}

export function pickSaleChannelDisplayOptions(items: KeepaSelectItem[]): KeepaSelectItem[] {
  if (items.length <= 3) {
    return items;
  }

  const { onlineKey, inPersonKey } = resolveSaleChannelDisplayKeys(items);
  const picked = items.filter((item) => item.key === onlineKey || item.key === inPersonKey);
  return picked.length >= 2 ? picked : items;
}

export const MERCHANT_WEEK_DAYS = [
  { day: 0, label: "شنبه" },
  { day: 1, label: "یکشنبه" },
  { day: 2, label: "دوشنبه" },
  { day: 3, label: "سه‌شنبه" },
  { day: 4, label: "چهارشنبه" },
  { day: 5, label: "پنجشنبه" },
  { day: 6, label: "جمعه" },
] as const;

export function resolveApiSaleType(
  channelKeys: number[],
  displayKeys: SaleChannelDisplayKeys = DEFAULT_SALE_CHANNEL_DISPLAY_KEYS,
): number {
  if (!channelKeys.length) {
    return 0;
  }

  const hasOnline = channelKeys.includes(displayKeys.onlineKey);
  const hasInPerson = channelKeys.includes(displayKeys.inPersonKey);

  if (hasOnline && hasInPerson) {
    return 1;
  }
  if (hasInPerson) {
    return 3;
  }
  if (hasOnline) {
    return 2;
  }

  if (channelKeys.length === 1) {
    const only = channelKeys[0];
    if (only === 1 || only === 2 || only === 3) {
      return only;
    }
  }

  return 0;
}

export function saleTypeToChannelKeys(
  saleType: number,
  displayKeys: SaleChannelDisplayKeys = DEFAULT_SALE_CHANNEL_DISPLAY_KEYS,
): number[] {
  if (saleType === 1) {
    return [displayKeys.onlineKey, displayKeys.inPersonKey];
  }
  if (saleType === 2) {
    return [displayKeys.onlineKey];
  }
  if (saleType === 3) {
    return [displayKeys.inPersonKey];
  }
  return [];
}

export function resolveSaleType(form: MerchantRegistrationForm): number {
  if (form.saleType > 0) return form.saleType;
  if (form.salesChannelMode === "online_only") return 2;
  if (form.salesChannelMode === "offline_only") return 3;
  return 0;
}

export function isOnlineSale(saleType: number): boolean {
  return saleType === 2 || saleType === 1;
}

export function isInPersonSale(saleType: number): boolean {
  return saleType === 3 || saleType === 1;
}

export function createDefaultStoreCalendar(): MerchantStoreCalendarDay[] {
  return MERCHANT_WEEK_DAYS.map(({ day }) => ({
    day,
    status: day === 0,
    from: day === 0 ? "09:00" : "00:00",
    to: day === 0 ? "21:00" : "00:00",
  }));
}

export function normalizeStoreCalendar(calendar: MerchantStoreCalendarDay[] | undefined): MerchantStoreCalendarDay[] {
  const defaults = createDefaultStoreCalendar();
  if (!calendar?.length) return defaults;
  return defaults.map((entry) => calendar.find((item) => item.day === entry.day) ?? entry);
}

export function mapStoreCalendarFromApi(
  items: KeepaMerchantStoreCalendarItem[] | undefined,
): MerchantStoreCalendarDay[] | undefined {
  if (!items?.length) {
    return undefined;
  }

  const defaults = createDefaultStoreCalendar();
  return defaults.map((entry) => {
    const match = items.find((item) => item.day === entry.day);
    if (!match) {
      return entry;
    }
    return {
      day: entry.day,
      status: Boolean(match.status),
      from: match.from?.trim() || entry.from,
      to: match.to?.trim() || entry.to,
    };
  });
}

export function mapStoreCalendarToApi(
  calendar: MerchantStoreCalendarDay[] | undefined,
  inPerson: boolean,
): KeepaStoreCalendar[] {
  const normalized = normalizeStoreCalendar(calendar);
  return normalized.map((entry) => ({
    day: entry.day,
    status: inPerson ? entry.status : false,
    from: inPerson && entry.status ? entry.from : "00:00",
    to: inPerson && entry.status ? entry.to : "00:00",
  }));
}

export function hasActiveStoreCalendarDay(calendar: MerchantStoreCalendarDay[] | undefined): boolean {
  return normalizeStoreCalendar(calendar).some(
    (entry) => entry.status && isValidWorkingHours(entry.from, entry.to),
  );
}

export function isValidWorkingHours(from: string, to: string): boolean {
  if (!/^\d{2}:\d{2}$/.test(from) || !/^\d{2}:\d{2}$/.test(to)) return false;
  return !(from === "00:00" && to === "00:00");
}

export function filterSaleChannelDisplayOptions<T extends KeepaSelectItem>(items: T[]): T[] {
  return pickSaleChannelDisplayOptions(items) as T[];
}

export function copySaturdayHoursToAllDays(calendar: MerchantStoreCalendarDay[]): MerchantStoreCalendarDay[] {
  const normalized = normalizeStoreCalendar(calendar);
  const saturday = normalized.find((entry) => entry.day === 0);
  if (!saturday?.status || !isValidWorkingHours(saturday.from, saturday.to)) {
    return normalized;
  }
  return normalized.map((entry) =>
    entry.day === 0
      ? entry
      : {
          ...entry,
          status: true,
          from: saturday.from,
          to: saturday.to,
        },
  );
}

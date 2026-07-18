import { useCallback, useEffect, useMemo, useState } from "react";
import type { KeepaSelectItem } from "@shared/keepa/keepaApi.type";
import {
  isInPersonMerchantSale,
  isOnlineMerchantSale,
  merchantSalesChannelKeyToField,
  resolveMerchantSalesChannelsFromForm,
  selectedMerchantSalesChannelKeys,
  syncLegacySaleTypeFromChannels,
} from "@shared/keepa/keepaMerchantSalesChannel.logical";
import type { MerchantRegistrationForm, MerchantStoreCalendarDay } from "@shared/merchantRegistration.type";
import {
  copySaturdayHoursToAllDays,
  MERCHANT_WEEK_DAYS,
  normalizeStoreCalendar,
} from "@shared/keepa/merchantSaleChannel.logical";
import { syncSalesChannelFromSaleType } from "../merchantKeepaFormSync.logical";

export function useMerchantSaleChannelsSection(
  form: MerchantRegistrationForm,
  onChange: (patch: Partial<MerchantRegistrationForm>) => void,
  merchantSalesChannelTypes: KeepaSelectItem[],
) {
  const showInPersonFields = isInPersonMerchantSale(form);
  const showWebsiteHint = isOnlineMerchantSale(form);
  const calendar = useMemo(() => normalizeStoreCalendar(form.storeCalendar), [form.storeCalendar]);
  const selectedChannelKeys = useMemo(() => selectedMerchantSalesChannelKeys(form), [form]);
  const [copyWeekdaysFromSaturday, setCopyWeekdaysFromSaturday] = useState(false);

  useEffect(() => {
    if (selectedChannelKeys.length > 0 || merchantSalesChannelTypes.length === 0) {
      return;
    }
    onChange({
      isOnlineSale: true,
      isWordPressStore: false,
      isOPGSaleInPerson: false,
      isVPOSSaleInPerson: false,
      saleType: 2,
      salesChannelMode: "online_only",
    });
  }, [merchantSalesChannelTypes.length, onChange, selectedChannelKeys.length]);

  const toggleChannel = useCallback(
    (channelKey: number, checked: boolean) => {
      const field = merchantSalesChannelKeyToField(channelKey);
      if (!field) {
        return;
      }

      const channels = resolveMerchantSalesChannelsFromForm(form);
      const nextChannels = {
        ...channels,
        [field]: checked,
      };

      const nextSaleType = syncLegacySaleTypeFromChannels({
        ...form,
        ...nextChannels,
      });

      const patch: Partial<MerchantRegistrationForm> = {
        ...nextChannels,
        saleType: nextSaleType,
        salesChannelMode: syncSalesChannelFromSaleType(nextSaleType),
      };

      if (!nextChannels.isOPGSaleInPerson && !nextChannels.isVPOSSaleInPerson) {
        patch.saleCashTypeType = null;
      }

      onChange(patch);
    },
    [form, onChange],
  );

  const updateCalendarDay = useCallback(
    (day: number, patch: Partial<MerchantStoreCalendarDay>) => {
      const next = calendar.map((entry) => (entry.day === day ? { ...entry, ...patch } : entry));
      onChange({ storeCalendar: next });
    },
    [calendar, onChange],
  );

  const onCopyWeekdaysChange = useCallback(
    (checked: boolean) => {
      setCopyWeekdaysFromSaturday(checked);
      if (checked) {
        onChange({ storeCalendar: copySaturdayHoursToAllDays(calendar) });
      }
    },
    [calendar, onChange],
  );

  return {
    showInPersonFields,
    showWebsiteHint,
    calendar,
    selectedChannelKeys,
    copyWeekdaysFromSaturday,
    toggleChannel,
    updateCalendarDay,
    onCopyWeekdaysChange,
  };
}

export { MERCHANT_WEEK_DAYS };

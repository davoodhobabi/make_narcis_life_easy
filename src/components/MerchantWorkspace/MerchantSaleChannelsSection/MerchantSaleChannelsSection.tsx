import type { MerchantSaleChannelsSectionProps } from "./MerchantSaleChannelsSection.type";
import { MERCHANT_WEEK_DAYS, useMerchantSaleChannelsSection } from "./MerchantSaleChannelsSection.logical";
import { fieldClass, inputLtrClass, isFieldInvalid, labelClass } from "../merchantFormField.class";
import { MerchantEnumSelect } from "../MerchantEnumSelect";

export function MerchantSaleChannelsSection({
  form,
  invalidFieldIds,
  merchantSalesChannelTypes,
  saleCashTypes,
  enumEmptyHint,
  onChange,
}: MerchantSaleChannelsSectionProps) {
  const inv = (id: string) => isFieldInvalid(invalidFieldIds, id);
  const channelOptions = merchantSalesChannelTypes;
  const {
    showInPersonFields,
    showWebsiteHint,
    calendar,
    selectedChannelKeys,
    copyWeekdaysFromSaturday,
    toggleChannel,
    updateCalendarDay,
    onCopyWeekdaysChange,
  } = useMerchantSaleChannelsSection(form, onChange, merchantSalesChannelTypes);

  return (
    <div className="mw-formSectionBody">
      <div className={fieldClass(inv("saleType"))}>
        <div className={labelClass(inv("saleType"))}>کانال‌های فروش</div>
        {channelOptions.length === 0 ? (
          <p className="mw-hint">{enumEmptyHint}</p>
        ) : (
          <div className="mw-choiceCards">
            {channelOptions.map((item) => {
              const active = selectedChannelKeys.includes(item.key);
              return (
                <label
                  key={item.key}
                  className={active ? "mw-choiceCard mw-choiceCardActive" : "mw-choiceCard"}
                >
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => toggleChannel(item.key, e.target.checked)}
                  />
                  <span>{item.value}</span>
                </label>
              );
            })}
          </div>
        )}
        {showWebsiteHint ? (
          <p className="mw-hint" style={{ marginTop: 8 }}>
            برای فروش آنلاین، فیلد «آدرس سایت» را در بخش فروشگاه پر کنید.
          </p>
        ) : null}
      </div>

      {showInPersonFields ? (
        <div className="mw-subPanel">
          <p className="mw-subPanelTitle">تنظیمات فروش حضوری</p>

          <div className={fieldClass(inv("saleCashTypeType"))}>
            <label className={labelClass(inv("saleCashTypeType"))} htmlFor="saleCashTypeType">
              نوع صندوق فروش
            </label>
            <MerchantEnumSelect
              id="saleCashTypeType"
              invalid={inv("saleCashTypeType")}
              value={form.saleCashTypeType ?? ""}
              options={saleCashTypes.map((item) => ({ value: item.key, label: item.value }))}
              onChange={(raw) => {
                const key = Number(raw);
                if (!key) return;
                onChange({ saleCashTypeType: key });
              }}
            />
          </div>

          <div className={fieldClass(inv("storeCalendar"))}>
            <div className={labelClass(inv("storeCalendar"))}>ساعات کاری هفتگی</div>
            <div className="mw-calendar">
              <div className="mw-calendarRow mw-calendarHead">
                <span>روز</span>
                <span>از</span>
                <span />
                <span>تا</span>
              </div>
              {MERCHANT_WEEK_DAYS.map(({ day, label }) => {
                const entry = calendar.find((item) => item.day === day);
                if (!entry) return null;
                const disabled = !entry.status;
                return (
                  <div key={day} className="mw-calendarRow">
                    <label className="mw-calendarDay">
                      <input
                        type="checkbox"
                        checked={entry.status}
                        onChange={(e) =>
                          updateCalendarDay(day, {
                            status: e.target.checked,
                            ...(e.target.checked ? {} : { from: "00:00", to: "00:00" }),
                          })
                        }
                      />
                      <span>{label}</span>
                    </label>
                    <input
                      type="time"
                      className={inputLtrClass(inv("storeCalendar"))}
                      value={entry.from}
                      disabled={disabled}
                      onChange={(e) => updateCalendarDay(day, { from: e.target.value })}
                      aria-label={`${label} از`}
                    />
                    <span className="mw-calendarSep">تا</span>
                    <input
                      type="time"
                      className={inputLtrClass(inv("storeCalendar"))}
                      value={entry.to}
                      disabled={disabled}
                      onChange={(e) => updateCalendarDay(day, { to: e.target.value })}
                      aria-label={`${label} تا`}
                    />
                  </div>
                );
              })}
            </div>
            <label className="mw-choiceCard" style={{ marginTop: 10, width: "fit-content", maxWidth: "100%" }}>
              <input
                type="checkbox"
                checked={copyWeekdaysFromSaturday}
                onChange={(e) => onCopyWeekdaysChange(e.target.checked)}
              />
              <span>ساعات سایر روزهای فعال مثل شنبه</span>
            </label>
          </div>
        </div>
      ) : null}
    </div>
  );
}

import { JalaliDatePicker } from "../JalaliDatePicker/JalaliDatePicker";
import { merchantFilterModalCss } from "./MerchantFilterModal.style";
import type { MerchantFilterModalProps } from "./MerchantFilterModal.type";

export function MerchantFilterModal({
  open,
  onClose,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  onClear,
  activeFilterCount,
}: MerchantFilterModalProps) {
  if (!open) return null;

  return (
    <div className="mfm-overlay" role="presentation" onClick={onClose}>
      <style>{merchantFilterModalCss}</style>
      <div
        className="mfm-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="merchantFilterTitle"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mfm-header">
          <h2 id="merchantFilterTitle" className="mfm-title">
            فیلتر پرونده‌ها
          </h2>
          <button type="button" className="mfm-close" onClick={onClose} aria-label="بستن">
            ×
          </button>
        </div>

        <div className="mfm-body">
          <div className="mfm-field">
            <label className="mfm-label" htmlFor="merchantFilterDateFrom">
              از تاریخ ثبت (شمسی)
            </label>
            <JalaliDatePicker
              id="merchantFilterDateFrom"
              variant="sidebar"
              value={dateFrom}
              onChange={onDateFromChange}
              placeholder="۱۴۰۴/۰۱/۰۱"
            />
          </div>
          <div className="mfm-field">
            <label className="mfm-label" htmlFor="merchantFilterDateTo">
              تا تاریخ ثبت (شمسی)
            </label>
            <JalaliDatePicker
              id="merchantFilterDateTo"
              variant="sidebar"
              value={dateTo}
              onChange={onDateToChange}
              placeholder="۱۴۰۴/۱۲/۲۹"
            />
          </div>
        </div>

        <div className="mfm-footer">
          <button type="button" className="mfm-btn" onClick={onClear} disabled={activeFilterCount === 0}>
            پاک کردن فیلترها
          </button>
          <button type="button" className="mfm-btn mfm-btnPrimary" onClick={onClose}>
            اعمال
          </button>
        </div>
      </div>
    </div>
  );
}

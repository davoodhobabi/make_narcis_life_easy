import { createPortal } from "react-dom";
import { PERSIAN_WEEKDAY_NAMES } from "@shared/jalaaliDate/jalaaliDate.logical";
import { useJalaliDatePicker } from "./JalaliDatePicker.logical";
import { jalaliDatePickerCss } from "./JalaliDatePicker.style";
import type { JalaliDatePickerProps } from "./JalaliDatePicker.type";

export function JalaliDatePicker({
  id,
  value,
  onChange,
  placeholder = "انتخاب تاریخ",
  disabled = false,
  variant = "default",
  invalid = false,
}: JalaliDatePickerProps) {
  const {
    anchorRef,
    panelRef,
    panelStyle,
    open,
    setOpen,
    cells,
    displayValue,
    displayFallback,
    monthLabel,
    viewYear,
    selectDay,
    clearValue,
    selectToday,
    goPrevMonth,
    goNextMonth,
    goPrevYear,
    goNextYear,
    isSelectedDay,
    isToday,
  } = useJalaliDatePicker({ value, onChange });

  const rootClass = variant === "sidebar" ? "jdp-root jdp-root--sidebar" : "jdp-root";
  const shown = displayValue || displayFallback;

  return (
    <div ref={anchorRef} className={rootClass}>
      <style>{jalaliDatePickerCss}</style>
      <button
        id={id}
        type="button"
        className={invalid ? "jdp-trigger jdp-triggerInvalid" : "jdp-trigger"}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className={shown ? "jdp-value" : "jdp-placeholder"}>{shown || placeholder}</span>
        <span className="jdp-icon" aria-hidden>
          ▼
        </span>
      </button>

      {open
        ? createPortal(
            <div
              ref={panelRef}
              className={`jdp-panel${variant === "sidebar" ? " jdp-panel--sidebar" : ""}`}
              style={panelStyle}
              role="dialog"
              aria-label="تقویم شمسی"
            >
          <div className="jdp-header jdp-headerYear">
            <button type="button" className="jdp-nav" onClick={goNextYear} aria-label="سال بعد">
              ‹
            </button>
            <div className="jdp-yearLabel">{viewYear}</div>
            <button type="button" className="jdp-nav" onClick={goPrevYear} aria-label="سال قبل">
              ›
            </button>
          </div>

          <div className="jdp-header">
            <button type="button" className="jdp-nav" onClick={goNextMonth} aria-label="ماه بعد">
              ‹
            </button>
            <div className="jdp-monthLabel">{monthLabel}</div>
            <button type="button" className="jdp-nav" onClick={goPrevMonth} aria-label="ماه قبل">
              ›
            </button>
          </div>

          <div className="jdp-weekdays">
            {PERSIAN_WEEKDAY_NAMES.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>

          <div className="jdp-grid">
            {cells.map((cell, index) =>
              cell.day === null ? (
                <span key={`empty-${index}`} className="jdp-dayEmpty" />
              ) : (
                <button
                  key={`${cell.day}-${index}`}
                  type="button"
                  className={[
                    "jdp-day",
                    isToday(cell.day) ? "jdp-dayToday" : "",
                    isSelectedDay(cell.day) ? "jdp-daySelected" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => selectDay(cell.day!)}
                >
                  {cell.day}
                </button>
              ),
            )}
          </div>

          <div className="jdp-footer">
            <button type="button" className="jdp-footerBtn" onClick={selectToday}>
              امروز
            </button>
            <button type="button" className="jdp-footerBtn" onClick={clearValue}>
              پاک کردن
            </button>
          </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

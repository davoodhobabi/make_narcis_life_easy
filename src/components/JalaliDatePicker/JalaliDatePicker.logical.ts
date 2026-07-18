import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import {
  buildJalaliMonthGrid,
  formatJalali,
  formatStoredDate,
  isSameJalaliDate,
  parseStoredDate,
  PERSIAN_MONTH_NAMES,
  shiftJalaliMonth,
  shiftJalaliYear,
  todayJalali,
} from "@shared/jalaaliDate/jalaaliDate.logical";
import type { JalaliDatePickerProps } from "./JalaliDatePicker.type";

const PANEL_WIDTH = 272;
const PANEL_HEIGHT = 372;
const VIEWPORT_PADDING = 8;

export function useJalaliDatePicker({ value, onChange }: Pick<JalaliDatePickerProps, "value" | "onChange">) {
  const parsed = useMemo(() => parseStoredDate(value), [value]);
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({ visibility: "hidden" });
  const today = useMemo(() => todayJalali(), []);

  const [viewYear, setViewYear] = useState(() => parsed?.year ?? today.year);
  const [viewMonth, setViewMonth] = useState(() => parsed?.month ?? today.month);

  useEffect(() => {
    if (!open) return;
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
      return;
    }
    setViewYear(today.year);
    setViewMonth(today.month);
  }, [open, parsed, today.month, today.year]);

  const cells = useMemo(() => buildJalaliMonthGrid(viewYear, viewMonth), [viewMonth, viewYear]);

  const displayValue = parsed ? formatJalali(parsed) : "";

  const selectDay = useCallback(
    (day: number) => {
      onChange(formatJalali({ year: viewYear, month: viewMonth, day }));
      setOpen(false);
    },
    [onChange, viewMonth, viewYear],
  );

  const clearValue = useCallback(() => {
    onChange("");
    setOpen(false);
  }, [onChange]);

  const selectToday = useCallback(() => {
    onChange(formatJalali(today));
    setViewYear(today.year);
    setViewMonth(today.month);
    setOpen(false);
  }, [onChange, today]);

  const goPrevMonth = useCallback(() => {
    const next = shiftJalaliMonth(viewYear, viewMonth, -1);
    setViewYear(next.year);
    setViewMonth(next.month);
  }, [viewMonth, viewYear]);

  const goNextMonth = useCallback(() => {
    const next = shiftJalaliMonth(viewYear, viewMonth, 1);
    setViewYear(next.year);
    setViewMonth(next.month);
  }, [viewMonth, viewYear]);

  const goPrevYear = useCallback(() => {
    setViewYear((year) => shiftJalaliYear(year, -1));
  }, []);

  const goNextYear = useCallback(() => {
    setViewYear((year) => shiftJalaliYear(year, 1));
  }, []);

  const isSelectedDay = useCallback(
    (day: number) => {
      if (!parsed) return false;
      return parsed.year === viewYear && parsed.month === viewMonth && parsed.day === day;
    },
    [parsed, viewMonth, viewYear],
  );

  const isToday = useCallback(
    (day: number) => isSameJalaliDate(today, { year: viewYear, month: viewMonth, day }),
    [today, viewMonth, viewYear],
  );

  const updatePanelPosition = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;

    const rect = anchor.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_PADDING;
    const spaceAbove = rect.top - VIEWPORT_PADDING;
    const openAbove = spaceBelow < PANEL_HEIGHT && spaceAbove > spaceBelow;

    let top = openAbove ? rect.top - PANEL_HEIGHT - 4 : rect.bottom + 4;
    top = Math.max(VIEWPORT_PADDING, Math.min(top, window.innerHeight - PANEL_HEIGHT - VIEWPORT_PADDING));

    let left = rect.right - PANEL_WIDTH;
    left = Math.max(VIEWPORT_PADDING, Math.min(left, window.innerWidth - PANEL_WIDTH - VIEWPORT_PADDING));

    setPanelStyle({ top, left, width: PANEL_WIDTH, visibility: "visible" });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    updatePanelPosition();
    window.addEventListener("resize", updatePanelPosition);
    window.addEventListener("scroll", updatePanelPosition, true);
    return () => {
      window.removeEventListener("resize", updatePanelPosition);
      window.removeEventListener("scroll", updatePanelPosition, true);
    };
  }, [open, updatePanelPosition, viewMonth, viewYear]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (anchorRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  return {
    anchorRef,
    panelRef,
    panelStyle,
    open,
    setOpen,
    viewYear,
    viewMonth,
    cells,
    displayValue,
    displayFallback: formatStoredDate(value),
    monthLabel: PERSIAN_MONTH_NAMES[viewMonth - 1],
    selectDay,
    clearValue,
    selectToday,
    goPrevMonth,
    goNextMonth,
    goPrevYear,
    goNextYear,
    isSelectedDay,
    isToday,
  };
}

export function normalizeDateFieldValue(value: string): string {
  return formatStoredDate(value);
}

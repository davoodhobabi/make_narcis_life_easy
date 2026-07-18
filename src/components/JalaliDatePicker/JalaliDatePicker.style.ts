export const jalaliDatePickerCss = `
.jdp-root { position: relative; width: 100%; }
.jdp-trigger {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid #d1d5db;
  background: #fff;
  color: #111827;
  font: inherit;
  cursor: pointer;
  text-align: right;
}
.jdp-root--sidebar .jdp-trigger {
  border-color: #374151;
  background: #0b1220;
  color: #e5e7eb;
}
.jdp-trigger:disabled { opacity: 0.6; cursor: not-allowed; }
.jdp-triggerInvalid { border-color: #dc2626; background: #fef2f2; }
.jdp-value { flex: 1; direction: ltr; text-align: left; }
.jdp-placeholder { color: #9ca3af; direction: rtl; text-align: right; }
.jdp-icon { font-size: 11px; color: #6b7280; }
.jdp-panel {
  position: fixed;
  z-index: 200;
  width: 272px;
  padding: 10px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  background: #fff;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);
}
.jdp-panel--sidebar {
  border-color: #374151;
  background: #111827;
  color: #f9fafb;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
}
.jdp-panel--sidebar .jdp-nav {
  border-color: #4b5563;
  background: #1f2937;
}
.jdp-panel--sidebar .jdp-weekdays { color: #9ca3af; }
.jdp-panel--sidebar .jdp-day:hover { background: #1f2937; }
.jdp-panel--sidebar .jdp-footerBtn {
  border-color: #4b5563;
  background: #1f2937;
}
.jdp-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}
.jdp-headerYear { margin-bottom: 4px; }
.jdp-yearLabel {
  font-weight: 700;
  font-size: 14px;
  direction: ltr;
  text-align: center;
  min-width: 4ch;
}
.jdp-nav {
  border: 1px solid #d1d5db;
  background: #f9fafb;
  color: inherit;
  border-radius: 6px;
  width: 28px;
  height: 28px;
  cursor: pointer;
  font: inherit;
}
.jdp-root--sidebar .jdp-nav {
  border-color: #4b5563;
  background: #1f2937;
}
.jdp-monthLabel { font-weight: 600; font-size: 13px; text-align: center; flex: 1; }
.jdp-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
  margin-bottom: 4px;
  font-size: 11px;
  color: #6b7280;
  text-align: center;
}
.jdp-root--sidebar .jdp-weekdays { color: #9ca3af; }
.jdp-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
}
.jdp-day,
.jdp-dayEmpty {
  height: 30px;
  border: none;
  border-radius: 6px;
  font: inherit;
  font-size: 12px;
}
.jdp-dayEmpty { background: transparent; }
.jdp-day {
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.jdp-day:hover { background: #eff6ff; }
.jdp-root--sidebar .jdp-day:hover { background: #1f2937; }
.jdp-dayToday { outline: 1px solid #93c5fd; }
.jdp-daySelected { background: #2563eb; color: #fff; }
.jdp-daySelected:hover { background: #1d4ed8; }
.jdp-footer {
  display: flex;
  gap: 6px;
  margin-top: 8px;
}
.jdp-footerBtn {
  flex: 1;
  border: 1px solid #d1d5db;
  background: #f9fafb;
  color: inherit;
  border-radius: 6px;
  padding: 6px 8px;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.jdp-root--sidebar .jdp-footerBtn {
  border-color: #4b5563;
  background: #1f2937;
}
`;

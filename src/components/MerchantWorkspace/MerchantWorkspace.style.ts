export const merchantWorkspaceCss = `
.mw-root { display: flex; height: 100vh; background: #f0f2f5; color: #111827; }
.mw-sidebar { width: 280px; background: #111827; color: #f9fafb; display: flex; flex-direction: column; border-inline-end: 1px solid #1f2937; min-height: 0; }
.mw-sidebarHead { padding: 16px; font-weight: 700; font-size: 15px; border-bottom: 1px solid #1f2937; }
.mw-sidebarActions {
  display: flex;
  align-items: stretch;
  gap: 8px;
  margin: 12px 12px 0;
}
.mw-sidebarActionBtn {
  flex: 1;
  min-width: 0;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 8px;
  border-radius: 8px;
  border: 1px solid #374151;
  background: #1f2937;
  color: #e5e7eb;
  font: inherit;
  font-size: 12px;
  line-height: 1.25;
  cursor: pointer;
  box-sizing: border-box;
}
.mw-sidebarActionBtn:hover:not(:disabled) { background: #374151; }
.mw-sidebarActionBtnActive { border-color: #2563eb; color: #93c5fd; }
.mw-sidebarActionBtn:disabled { opacity: 0.5; cursor: not-allowed; }
.mw-searchRow { display: flex; align-items: center; gap: 8px; margin: 8px 12px 0; }
.mw-search { flex: 1; min-width: 0; margin: 0; padding: 8px 10px; border-radius: 8px; border: 1px solid #374151; background: #0b1220; color: #e5e7eb; font: inherit; }
.mw-filterBtn {
  position: relative;
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  border: 1px solid #374151;
  background: #1f2937;
  color: #e5e7eb;
  cursor: pointer;
}
.mw-filterBtn:hover { background: #374151; }
.mw-filterBtnActive { border-color: #2563eb; color: #93c5fd; }
.mw-filterBadge {
  position: absolute;
  top: -6px;
  inset-inline-end: -6px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: #ef4444;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  line-height: 18px;
  text-align: center;
  box-sizing: border-box;
  pointer-events: none;
}
.mw-listWrap { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; }
.mw-list { flex: 1; overflow: auto; padding: 8px 8px 72px; }
.mw-fab {
  position: absolute;
  right: 16px;
  bottom: 16px;
  z-index: 2;
  width: 52px;
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: #2563eb;
  color: #fff;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
}
.mw-fab:hover { background: #1d4ed8; }
.mw-fab:active { transform: scale(0.96); }
.mw-itemTitle { font-weight: 600; }
.mw-itemSub { font-size: 12px; opacity: 0.85; margin-top: 2px; }
.mw-itemDate { font-size: 11px; opacity: 0.7; margin-top: 4px; direction: ltr; text-align: right; }
.mw-item {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  border-radius: 8px;
  border: 1px solid transparent;
  background: transparent;
  color: inherit;
  margin-bottom: 6px;
  padding-inline-end: 6px;
}
.mw-item:hover { background: #1f2937; }
.mw-itemActive { background: #2563eb; border-color: #1d4ed8; }
.mw-itemMain {
  flex: 1;
  min-width: 0;
  text-align: right;
  padding: 10px 12px;
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font: inherit;
}
.mw-itemDelete {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #9ca3af;
  cursor: pointer;
}
.mw-itemDelete:hover { color: #fecaca; background: rgba(239, 68, 68, 0.2); }
.mw-itemActive .mw-itemDelete { color: rgba(255, 255, 255, 0.85); }
.mw-itemActive .mw-itemDelete:hover { color: #fff; background: rgba(127, 29, 29, 0.45); }
.mw-main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.mw-toolbar { display: flex; flex-wrap: wrap; gap: 8px; padding: 12px 16px; background: #ffffff; border-bottom: 1px solid #e5e7eb; align-items: center; }
.mw-titleInput { flex: 1; min-width: 200px; padding: 8px 10px; border-radius: 8px; border: 1px solid #d1d5db; }
.mw-btn { padding: 8px 12px; border-radius: 8px; border: 1px solid #d1d5db; background: #fff; cursor: pointer; font-size: 13px; }
.mw-btnPrimary { background: #2563eb; color: #fff; border-color: #1d4ed8; }
.mw-btnAccent { background: #059669; color: #fff; border-color: #047857; }
.mw-btnAccent:hover { background: #047857; }
.mw-btnDanger { background: #fee2e2; border-color: #fecaca; color: #991b1b; }
.mw-tabs { display: flex; gap: 6px; padding: 10px 16px 0; background: #ffffff; border-bottom: 1px solid #e5e7eb; }
.mw-tab { padding: 8px 12px; border-radius: 8px 8px 0 0; border: 1px solid transparent; border-bottom: none; background: #f3f4f6; cursor: pointer; font-size: 13px; }
.mw-tabActive { background: #ffffff; border-color: #e5e7eb; font-weight: 600; }
.mw-body { flex: 1; overflow: auto; padding: 20px 24px; background: #f3f4f6; }
.mw-form { max-width: 1080px; }
.mw-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 20px;
  align-items: start;
}
.mw-gridDense { gap: 12px 16px; }
@media (max-width: 900px) { .mw-grid, .mw-gridDense { grid-template-columns: 1fr; } }
.mw-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.mw-fieldFull { grid-column: 1 / -1; }
.mw-label { font-size: 12px; font-weight: 600; color: #374151; line-height: 1.4; }
.mw-labelInvalid { color: #dc2626; }
.mw-hint { font-size: 11px; color: #6b7280; line-height: 1.5; margin: 0; }
.mw-input, .mw-textarea, .mw-select {
  padding: 9px 11px;
  border-radius: 8px;
  border: 1px solid #d1d5db;
  background: #fff;
  font: inherit;
  font-size: 13px;
  width: 100%;
  box-sizing: border-box;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.mw-input:focus, .mw-textarea:focus, .mw-select:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}
.mw-inputLtr { direction: ltr; text-align: left; }
.mw-inputLtr::placeholder { text-align: left; }
.mw-inputInvalid, .mw-textareaInvalid, .mw-selectInvalid {
  border-color: #dc2626;
  background: #fef2f2;
  box-shadow: 0 0 0 1px rgba(220, 38, 38, 0.12);
}
.mw-fieldInvalid .jdp-trigger {
  border-color: #dc2626;
  background: #fef2f2;
  box-shadow: 0 0 0 1px rgba(220, 38, 38, 0.12);
}
.mw-textarea { min-height: 80px; resize: vertical; line-height: 1.5; }
.mw-inline { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
.mw-sectionTitle {
  grid-column: 1 / -1;
  margin: 0 0 4px;
  padding-bottom: 10px;
  border-bottom: 2px solid #e5e7eb;
  font-weight: 700;
  font-size: 15px;
  color: #111827;
}
.mw-formSection {
  grid-column: 1 / -1;
  padding: 16px 18px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}
.mw-formSectionHead {
  margin: 0 0 14px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f3f4f6;
  font-size: 13px;
  font-weight: 700;
  color: #1f2937;
}
.mw-formSectionBody { display: flex; flex-direction: column; gap: 14px; }
.mw-formSectionGrid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 16px;
  align-items: start;
}
@media (max-width: 900px) { .mw-formSectionGrid { grid-template-columns: 1fr; } }
.mw-formSectionGridSpaced { margin-top: 14px; }
.mw-formSection .mw-mediaGrid { margin-top: 16px; }
.mw-formSection .mw-formSectionGrid + .mw-formSectionGrid { margin-top: 16px; }
.mw-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 12px;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid #fecaca;
  background: #fef2f2;
  color: #991b1b;
  font-size: 12px;
}
.mw-bannerInfo {
  border-color: #bfdbfe;
  background: #eff6ff;
  color: #1e40af;
}
.mw-bannerWarn {
  border-color: #fcd34d;
  background: #fffbeb;
  color: #92400e;
}
.mw-formFieldset {
  border: 0;
  margin: 0;
  padding: 0;
  min-width: 0;
}
.mw-formFieldset:disabled {
  opacity: 0.92;
}
.mw-choiceCards { display: flex; flex-wrap: wrap; gap: 10px; }
.mw-choiceCard {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 42px;
  padding: 8px 14px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  background: #f9fafb;
  font-size: 13px;
  color: #111827;
  cursor: pointer;
  user-select: none;
  transition: border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
}
.mw-choiceCard:hover { border-color: #93c5fd; background: #f8fafc; }
.mw-choiceCard input { width: 16px; height: 16px; margin: 0; flex-shrink: 0; accent-color: #2563eb; cursor: pointer; }
.mw-choiceCardActive {
  border-color: #2563eb;
  background: #eff6ff;
  box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.2);
}
.mw-subPanel {
  padding: 14px 16px;
  border-radius: 10px;
  border: 1px dashed #d1d5db;
  background: #f9fafb;
}
.mw-subPanelTitle {
  margin: 0 0 12px;
  font-size: 12px;
  font-weight: 700;
  color: #4b5563;
}
.mw-calendar {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  background: #fff;
}
.mw-calendarRow {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr) 24px minmax(0, 1fr);
  gap: 8px 10px;
  align-items: center;
}
.mw-calendarHead {
  padding-bottom: 4px;
  border-bottom: 1px solid #f3f4f6;
  font-size: 11px;
  font-weight: 600;
  color: #6b7280;
}
.mw-calendarHead span:nth-child(3) { visibility: hidden; }
.mw-calendarDay {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;
  color: #111827;
}
.mw-calendarDay input { width: 16px; height: 16px; margin: 0; accent-color: #2563eb; }
.mw-calendarSep { text-align: center; font-size: 12px; color: #9ca3af; }
.mw-calendar input[type="time"] {
  min-width: 0;
  padding: 7px 8px;
  font-size: 13px;
}
.mw-calendar input[type="time"]:disabled { opacity: 0.45; background: #f3f4f6; }
.mw-mediaGrid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  align-items: start;
}
@media (max-width: 700px) { .mw-mediaGrid { grid-template-columns: 1fr; } }
.mw-checklist { margin-top: 16px; padding: 16px; border: 1px solid #e5e7eb; border-radius: 12px; background: #fafafa; }
.mw-checkRow { display: grid; grid-template-columns: 28px 1fr minmax(0, 1fr); gap: 10px; align-items: start; margin-bottom: 10px; }
.mw-status { padding: 8px 16px; font-size: 12px; color: #4b5563; border-top: 1px solid #e5e7eb; background: #fff; }
`;

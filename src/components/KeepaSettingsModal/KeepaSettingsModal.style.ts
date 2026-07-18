export const keepaSettingsModalCss = `
.ksm-overlay {
  position: fixed;
  inset: 0;
  z-index: 105;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.ksm-panel {
  width: min(100%, 440px);
  background: #111827;
  color: #f9fafb;
  border-radius: 12px;
  border: 1px solid #374151;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
}
.ksm-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid #1f2937;
}
.ksm-title { font-weight: 700; font-size: 15px; }
.ksm-close {
  border: none;
  background: transparent;
  color: #9ca3af;
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
  padding: 0 4px;
}
.ksm-close:hover { color: #f9fafb; }
.ksm-body {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.ksm-field { display: flex; flex-direction: column; gap: 6px; }
.ksm-error { margin: 0; font-size: 12px; color: #f87171; }
.ksm-status { margin: 0; font-size: 14px; font-weight: 600; }
.ksm-statusOk { color: #34d399; }
.ksm-statusOff { color: #f87171; }
.ksm-label { font-size: 12px; color: #9ca3af; }
.ksm-input.mw-inputLtr, .ksm-select.mw-inputLtr, .ksm-apiUrlHint.mw-inputLtr {
  direction: ltr;
  text-align: left;
}
.ksm-input.mw-inputLtr::placeholder { text-align: left; }
.ksm-apiUrlHint {
  margin: 0;
  font-size: 11px;
  color: #6b7280;
  word-break: break-all;
}
.ksm-input, .ksm-select {
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid #4b5563;
  background: #0f172a;
  color: #f9fafb;
  font: inherit;
  font-size: 14px;
  width: 100%;
  box-sizing: border-box;
}
.ksm-footer {
  display: flex;
  gap: 8px;
  padding: 12px 16px 16px;
  border-top: 1px solid #1f2937;
}
.ksm-btn {
  flex: 1;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid #4b5563;
  background: #1f2937;
  color: #e5e7eb;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
.ksm-btnPrimary {
  background: #2563eb;
  border-color: #1d4ed8;
  color: #fff;
}
`;

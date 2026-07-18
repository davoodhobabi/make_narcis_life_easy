export const adminLoginModalCss = `
.alm-overlay {
  position: fixed;
  inset: 0;
  z-index: 110;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.alm-panel {
  width: min(100%, 400px);
  background: #111827;
  color: #f9fafb;
  border-radius: 12px;
  border: 1px solid #374151;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
}
.alm-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid #1f2937;
}
.alm-title { font-weight: 700; font-size: 15px; }
.alm-close {
  border: none;
  background: transparent;
  color: #9ca3af;
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
  padding: 0 4px;
}
.alm-close:hover { color: #f9fafb; }
.alm-body {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.alm-field { display: flex; flex-direction: column; gap: 6px; }
.alm-label { font-size: 12px; color: #9ca3af; }
.alm-input.mw-inputLtr { direction: ltr; text-align: left; }
.alm-input.mw-inputLtr::placeholder { text-align: left; }
.alm-input {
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
.alm-passwordWrap { position: relative; width: 100%; }
.alm-inputWithToggle { padding-right: 40px; }
.alm-passwordToggle {
  position: absolute;
  right: 6px;
  left: auto;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #9ca3af;
  cursor: pointer;
}
.alm-passwordToggle:hover { color: #f9fafb; background: #1f2937; }
.alm-inputInvalid { border-color: #ef4444; }
.alm-error { color: #fca5a5; font-size: 12px; }
.alm-footer {
  display: flex;
  gap: 8px;
  padding: 12px 16px 16px;
  border-top: 1px solid #1f2937;
}
.alm-btn {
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
.alm-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.alm-btnPrimary {
  background: #2563eb;
  border-color: #1d4ed8;
  color: #fff;
}
.alm-btnPrimary:hover:not(:disabled) { background: #1d4ed8; }
`;

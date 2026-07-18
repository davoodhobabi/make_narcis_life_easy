export const merchantShebaInquiryFieldCss = `
.msi-row { display: flex; gap: 8px; align-items: stretch; direction: ltr; }
.msi-input {
  flex: 1;
  min-width: 0;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid #d1d5db;
  font: inherit;
  font-size: 14px;
  text-align: left;
  direction: ltr;
  box-sizing: border-box;
}
.msi-inputInvalid { border-color: #dc2626; }
.msi-input:disabled { opacity: 0.6; cursor: not-allowed; }
.msi-prefix {
  display: flex;
  align-items: center;
  padding: 0 10px;
  border-radius: 8px 0 0 8px;
  border: 1px solid #d1d5db;
  border-right: none;
  background: #f3f4f6;
  color: #374151;
  font-size: 13px;
  font-weight: 600;
}
.msi-inputWithPrefix {
  border-radius: 0;
  border-left: none;
}
.msi-inputWithPrefix.msi-inputWithSuffix { border-radius: 0; }
.msi-btn {
  flex-shrink: 0;
  padding: 8px 14px;
  border-radius: 0 8px 8px 0;
  border: 1px solid #2563eb;
  background: #2563eb;
  color: #fff;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
  white-space: nowrap;
}
.msi-btn:hover:not(:disabled) { background: #1d4ed8; border-color: #1d4ed8; }
.msi-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.msi-btnSuccess {
  border-color: #16a34a;
  background: #16a34a;
}
.msi-hint { margin: 6px 0 0; font-size: 12px; color: #6b7280; }
.msi-hintSuccess { color: #15803d; }
.msi-hintError { color: #dc2626; }
`;

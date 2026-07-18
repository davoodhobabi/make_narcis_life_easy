export const merchantFilterModalCss = `
.mfm-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.mfm-panel {
  width: min(100%, 360px);
  background: #111827;
  color: #f9fafb;
  border-radius: 12px;
  border: 1px solid #374151;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
  overflow: visible;
}
.mfm-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid #1f2937;
}
.mfm-title { font-weight: 700; font-size: 15px; }
.mfm-close {
  border: none;
  background: transparent;
  color: #9ca3af;
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
  padding: 0 4px;
}
.mfm-close:hover { color: #f9fafb; }
.mfm-body {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: visible;
}
.mfm-field { display: flex; flex-direction: column; gap: 6px; }
.mfm-label { font-size: 12px; color: #9ca3af; }
.mfm-footer {
  display: flex;
  gap: 8px;
  padding: 12px 16px 16px;
  border-top: 1px solid #1f2937;
}
.mfm-btn {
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
.mfm-btn:hover { background: #374151; }
.mfm-btnPrimary {
  background: #2563eb;
  border-color: #1d4ed8;
  color: #fff;
}
.mfm-btnPrimary:hover { background: #1d4ed8; }
`;

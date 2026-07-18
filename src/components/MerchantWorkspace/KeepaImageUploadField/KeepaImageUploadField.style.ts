export const keepaImageUploadFieldCss = `
.kiu-root { display: flex; flex-direction: column; gap: 8px; }
.kiu-dropzone {
  width: 100%;
  min-height: 88px;
  padding: 12px;
  border-radius: 8px;
  border: 1px dashed #9ca3af;
  background: #f9fafb;
  color: #374151;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
  box-sizing: border-box;
}
.kiu-dropzone:hover:not(:disabled) { border-color: #2563eb; background: #eff6ff; }
.kiu-dropzone:disabled { opacity: 0.55; cursor: not-allowed; }
.kiu-previewWrap {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: #f9fafb;
}
.kiu-hintOverlay {
  margin: 0;
  font-size: 11px;
  color: #6b7280;
}
.kiu-preview {
  display: block;
  max-width: 100%;
  max-height: 120px;
  object-fit: contain;
  border-radius: 6px;
  background: #fff;
}
.kiu-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.kiu-btn {
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid #d1d5db;
  background: #fff;
  color: #111827;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.kiu-btn:hover:not(:disabled) { background: #f3f4f6; }
.kiu-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.kiu-btnDanger { border-color: #fecaca; color: #b91c1c; }
.kiu-error { margin: 0; font-size: 12px; color: #dc2626; }
.kiu-hint { margin: 0; font-size: 11px; color: #6b7280; line-height: 1.45; }
.kiu-hiddenInput { display: none; }
`;

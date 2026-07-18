import { fieldClass, labelClass } from "../merchantFormField.class";
import { useKeepaImageUploadField } from "./KeepaImageUploadField.logical";
import { keepaImageUploadFieldCss } from "./KeepaImageUploadField.style";
import type { KeepaImageUploadFieldProps } from "./KeepaImageUploadField.type";

export function KeepaImageUploadField({
  id,
  label,
  kind,
  fileReference,
  previewDataUrl,
  hint,
  invalid,
  readOnly,
  isLoggedIn,
  onChange,
}: KeepaImageUploadFieldProps) {
  const {
    fileInputRef,
    displayPreview,
    readingFile,
    keepaUploading,
    isBusy,
    error,
    canEdit,
    openPicker,
    handleFileChange,
    removeFile,
  } = useKeepaImageUploadField({
    fileReference,
    previewDataUrl,
    kind,
    readOnly,
    isLoggedIn,
    onChange,
  });

  const statusHint = readingFile
    ? "در حال آماده‌سازی پیش‌نمایش…"
    : keepaUploading
      ? "در حال آپلود به Keepa…"
      : null;

  return (
    <div className={fieldClass(invalid)}>
      <style>{keepaImageUploadFieldCss}</style>
      <label className={labelClass(invalid)} htmlFor={id}>
        {label}
      </label>

      <div className="kiu-root">
        {displayPreview ? (
          <div className="kiu-previewWrap">
            <img src={displayPreview} alt={label} className="kiu-preview" />
            {statusHint ? <p className="kiu-hint kiu-hintOverlay">{statusHint}</p> : null}
            {canEdit ? (
              <div className="kiu-actions">
                <button type="button" className="kiu-btn" onClick={openPicker} disabled={isBusy}>
                  تغییر تصویر
                </button>
                <button type="button" className="kiu-btn kiu-btnDanger" onClick={removeFile} disabled={isBusy}>
                  حذف
                </button>
              </div>
            ) : null}
          </div>
        ) : (
          <button type="button" className="kiu-dropzone" onClick={openPicker} disabled={isBusy || !canEdit}>
            {readingFile ? "در حال آماده‌سازی…" : canEdit ? "برای بارگذاری کلیک کنید" : "تصویری انتخاب نشده"}
          </button>
        )}

        <input
          ref={fileInputRef}
          id={id}
          className="kiu-hiddenInput"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          disabled={!canEdit || isBusy}
          onChange={(e) => void handleFileChange(e.target.files)}
        />

        {error ? <p className="kiu-error">{error}</p> : null}
        <p className="kiu-hint">{hint}</p>
        {!isLoggedIn && canEdit ? (
          <p className="kiu-hint">بدون ورود به Keepa تصویر فقط روی این دستگاه ذخیره می‌شود؛ هنگام ساخت پذیرنده آپلود می‌شود.</p>
        ) : null}
      </div>
    </div>
  );
}

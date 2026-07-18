import { INPUT_LTR_CLASS } from "../MerchantWorkspace/merchantFormField.class";
import type { AdminLoginModalProps } from "./AdminLoginModal.type";
import { adminLoginModalCss } from "./AdminLoginModal.style";
import { useAdminLoginModal } from "./AdminLoginModal.logical";

function almInputClass(invalid?: boolean): string {
  const base = invalid ? "alm-input alm-inputInvalid" : "alm-input";
  return `${base} ${INPUT_LTR_CLASS}`;
}

export function AdminLoginModal({ open, onClose, onLoggedIn }: AdminLoginModalProps) {
  const {
    form,
    patchForm,
    fieldErrors,
    submitError,
    pending,
    tenantReady,
    submit,
    cancel,
    showPassword,
    toggleShowPassword,
  } = useAdminLoginModal(
    open,
    onLoggedIn,
    onClose,
  );

  if (!open) return null;

  return (
    <div className="alm-overlay" role="presentation" onClick={cancel}>
      <style>{adminLoginModalCss}</style>
      <div
        className="alm-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adminLoginTitle"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="alm-header">
          <h2 id="adminLoginTitle" className="alm-title">
            ورود به Keepa
          </h2>
          <button type="button" className="alm-close" onClick={cancel} aria-label="بستن">
            ×
          </button>
        </div>

        <div className="alm-body">
          <div className="alm-field">
            <label className="alm-label" htmlFor="keepaUserName">
              نام کاربری
            </label>
            <input
              id="keepaUserName"
              className={almInputClass(Boolean(fieldErrors.userName))}
              value={form.userName}
              autoComplete="username"
              spellCheck={false}
              onChange={(e) => patchForm({ userName: e.target.value })}
            />
            {fieldErrors.userName ? <div className="alm-error">{fieldErrors.userName}</div> : null}
          </div>

          <div className="alm-field">
            <label className="alm-label" htmlFor="keepaPassword">
              رمز عبور
            </label>
            <div className="alm-passwordWrap">
              <input
                id="keepaPassword"
                type={showPassword ? "text" : "password"}
                className={`${almInputClass(Boolean(fieldErrors.password))} alm-inputWithToggle`}
                value={form.password}
                autoComplete="current-password"
                spellCheck={false}
                onChange={(e) => patchForm({ password: e.target.value })}
              />
              <button
                type="button"
                className="alm-passwordToggle"
                onClick={toggleShowPassword}
                aria-label={showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"}
                title={showPassword ? "مخفی کردن رمز" : "نمایش رمز"}
              >
                {showPassword ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path
                      d="M3 3l18 18M10.58 10.58a2 2 0 0 0 2.83 2.83M9.88 5.09A10.94 10.94 0 0 1 12 5c5 0 9.27 3.11 11 7.5a11.8 11.8 0 0 1-2.16 3.19M6.61 6.61A11.7 11.7 0 0 0 1 12.5C2.73 16.89 7 20 12 20a10.9 10.9 0 0 0 4.12-.8"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path
                      d="M1 12.5C2.73 7.11 7 4 12 4s9.27 3.11 11 7.5c-1.73 4.39-6 7.5-11 7.5S2.73 16.89 1 12.5Z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                    <circle cx="12" cy="12.5" r="3" stroke="currentColor" strokeWidth="1.8" />
                  </svg>
                )}
              </button>
            </div>
            {fieldErrors.password ? <div className="alm-error">{fieldErrors.password}</div> : null}
          </div>

          {!tenantReady ? (
            <div className="alm-error">اتصال tenant برقرار نیست. از تنظیمات Keepa همگام‌سازی کنید.</div>
          ) : null}

          {submitError ? <div className="alm-error">{submitError}</div> : null}
        </div>

        <div className="alm-footer">
          <button type="button" className="alm-btn" onClick={cancel} disabled={pending}>
            انصراف
          </button>
          <button
            type="button"
            className="alm-btn alm-btnPrimary"
            onClick={() => void submit()}
            disabled={pending || !tenantReady}
          >
            {pending ? "در حال ورود..." : "ورود"}
          </button>
        </div>
      </div>
    </div>
  );
}

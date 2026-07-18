import { KEEPA_API_ENVIRONMENT_OPTIONS } from "@shared/keepa/keepaApiEnvironment.logical";
import type { KeepaApiEnvironment } from "@shared/keepa/keepaApiEnvironment.type";
import { INPUT_LTR_CLASS } from "../MerchantWorkspace/merchantFormField.class";
import type { KeepaSettingsModalProps } from "./KeepaSettingsModal.type";
import { keepaSettingsModalCss } from "./KeepaSettingsModal.style";
import { useKeepaSettingsModal } from "./KeepaSettingsModal.logical";

export function KeepaSettingsModal({ open, onClose }: KeepaSettingsModalProps) {
  const {
    form,
    setApiEnvironment,
    bootstrapApiBaseUrl,
    panelApiBaseUrl,
    patchForm,
    save,
    syncFromServer,
    syncing,
    syncError,
    isConnected,
  } = useKeepaSettingsModal(open, onClose);

  if (!open) return null;

  return (
    <div className="ksm-overlay" role="presentation" onClick={onClose}>
      <style>{keepaSettingsModalCss}</style>
      <div
        className="ksm-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="keepaSettingsTitle"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ksm-header">
          <h2 id="keepaSettingsTitle" className="ksm-title">
            تنظیمات Keepa API
          </h2>
          <button type="button" className="ksm-close" onClick={onClose} aria-label="بستن">
            ×
          </button>
        </div>

        <div className="ksm-body">
          <div className="ksm-field">
            <span className="ksm-label">وضعیت اتصال tenant</span>
            <p className={isConnected ? "ksm-status ksm-statusOk" : "ksm-status ksm-statusOff"}>
              {isConnected ? "متصل است" : "متصل نیست"}
            </p>
          </div>

          <div className="ksm-field">
            <label className="ksm-label" htmlFor="keepaApiEnvironment">
              محیط API
            </label>
            <select
              id="keepaApiEnvironment"
              className={`ksm-select ${INPUT_LTR_CLASS}`}
              value={form.apiEnvironment}
              onChange={(e) => setApiEnvironment(e.target.value as KeepaApiEnvironment)}
            >
              {KEEPA_API_ENVIRONMENT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className={`ksm-apiUrlHint ${INPUT_LTR_CLASS}`}>
              Gateway: {bootstrapApiBaseUrl}
              {panelApiBaseUrl ? (
                <>
                  <br />
                  Panel BFF: {panelApiBaseUrl}
                </>
              ) : null}
            </p>
          </div>

          <div className="ksm-field">
            <label className="ksm-label" htmlFor="keepaTenantSettingsDomain">
              دامنه پنل (tenant settings)
            </label>
            <input
              id="keepaTenantSettingsDomain"
              className={`ksm-input ${INPUT_LTR_CLASS}`}
              value={form.tenantSettingsDomain}
              onChange={(e) => patchForm({ tenantSettingsDomain: e.target.value })}
              placeholder="spanel.keepa.ir"
              spellCheck={false}
              autoComplete="off"
            />
          </div>

          <div className="ksm-field">
            <button
              type="button"
              className="ksm-btn ksm-btnPrimary"
              onClick={() => void syncFromServer()}
              disabled={syncing}
            >
              {syncing ? "در حال بارگذاری…" : "همگام‌سازی از سرور"}
            </button>
            {syncError ? <p className="ksm-error">{syncError}</p> : null}
          </div>
        </div>

        <div className="ksm-footer">
          <button type="button" className="ksm-btn" onClick={onClose}>
            انصراف
          </button>
          <button type="button" className="ksm-btn ksm-btnPrimary" onClick={save}>
            ذخیره
          </button>
        </div>
      </div>
    </div>
  );
}

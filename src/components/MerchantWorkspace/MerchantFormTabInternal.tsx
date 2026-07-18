import type { MerchantFormTabInternalProps } from "./MerchantFormTabInternal.type";
import { merchantFormTabInternalStyles } from "./MerchantFormTabInternal.style";
import { MerchantEnumSelect } from "./MerchantEnumSelect";
import { fieldClass, inputLtrClass, isFieldInvalid, labelClass, plainInputLtrClass } from "./merchantFormField.class";
import { useMerchantKeepaLookups } from "./merchantKeepaLookups.logical";

export function MerchantFormTabInternal({ form, onChange, invalidFieldIds, readOnly }: MerchantFormTabInternalProps) {
  void merchantFormTabInternalStyles;
  const inv = (id: string) => isFieldInvalid(invalidFieldIds, id);
  const { positionConnectorTypes, enumsReady, loading } = useMerchantKeepaLookups(form.provinceId);
  const connectorHint =
    loading && !enumsReady ? "در حال بارگذاری..." : "بارگذاری ناموفق — دوباره تلاش کنید";

  return (
    <fieldset className="mw-form mw-formFieldset" disabled={readOnly}>
      <div className="mw-grid">
        <div className="mw-sectionTitle">کانتکت پوینت مالی و داخلی</div>
        <div className="mw-formSection">
          <div className="mw-formSectionHead">نماینده و پیگیری داخلی</div>
          <div className="mw-formSectionGrid">

      <div className={fieldClass(inv("posionConnectorType"))}>
        <label className={labelClass(inv("posionConnectorType"))} htmlFor="posionConnectorType">
          سمت نماینده پذیرنده
        </label>
        {positionConnectorTypes.length === 0 ? (
          <div className="mw-label">{connectorHint}</div>
        ) : (
          <MerchantEnumSelect
            id="posionConnectorType"
            invalid={inv("posionConnectorType")}
            value={form.posionConnectorType ?? ""}
            options={positionConnectorTypes.map((item) => ({ value: item.key, label: item.value }))}
            onChange={(raw) => {
              const key = Number(raw) || null;
              if (!key) return;
              onChange({ posionConnectorType: key });
            }}
          />
        )}
      </div>

      <div className="mw-field">
        <label className="mw-label" htmlFor="financialContactFullName">
          نام و نام خانوادگی
        </label>
        <input
          id="financialContactFullName"
          className="mw-input"
          value={form.financialContactFullName}
          onChange={(e) => onChange({ financialContactFullName: e.target.value })}
        />
      </div>

      <div className={fieldClass(inv("financialContactEmail"))}>
        <label className={labelClass(inv("financialContactEmail"))} htmlFor="financialContactEmail">
          ایمیل
        </label>
        <input
          id="financialContactEmail"
          className={inputLtrClass(inv("financialContactEmail"))}
          type="email"
          autoComplete="email"
          value={form.financialContactEmail}
          onChange={(e) => onChange({ financialContactEmail: e.target.value })}
        />
      </div>

      <div className="mw-field">
        <label className="mw-label" htmlFor="financialContactPhone">
          شماره تماس
        </label>
        <input
          id="financialContactPhone"
          className={plainInputLtrClass()}
          inputMode="tel"
          value={form.financialContactPhone}
          onChange={(e) => onChange({ financialContactPhone: e.target.value })}
        />
      </div>

      <div className="mw-field">
        <label className="mw-label" htmlFor="merchantDepartment">
          دپارتمان مرچنت
        </label>
        <input
          id="merchantDepartment"
          className="mw-input"
          value={form.merchantDepartment}
          onChange={(e) => onChange({ merchantDepartment: e.target.value })}
        />
      </div>

      <div className="mw-field">
        <label className="mw-label" htmlFor="salesExpertName">
          نام کارشناس فروش
        </label>
        <input
          id="salesExpertName"
          className="mw-input"
          value={form.salesExpertName}
          onChange={(e) => onChange({ salesExpertName: e.target.value })}
        />
      </div>

      <div className="mw-field">
        <label className="mw-label" htmlFor="marketingScore">
          امتیاز مارکتینگ
        </label>
        <input
          id="marketingScore"
          className={plainInputLtrClass()}
          inputMode="numeric"
          value={form.marketingScore}
          onChange={(e) => onChange({ marketingScore: e.target.value })}
        />
      </div>

      <div className="mw-field" style={{ gridColumn: "1 / -1" }}>
        <label className="mw-label" htmlFor="contractNotes">
          توضیحات قرارداد
        </label>
        <textarea
          id="contractNotes"
          className="mw-textarea"
          value={form.contractNotes}
          onChange={(e) => onChange({ contractNotes: e.target.value })}
        />
      </div>

      <div className="mw-field mw-fieldFull">
        <label className="mw-label" htmlFor="managerDepartmentSummary">
          جمع‌بندی و پیشنهاد مدیر دپارتمان
        </label>
        <textarea
          id="managerDepartmentSummary"
          className="mw-textarea"
          value={form.managerDepartmentSummary}
          onChange={(e) => onChange({ managerDepartmentSummary: e.target.value })}
        />
      </div>
          </div>
        </div>
      </div>
    </fieldset>
  );
}

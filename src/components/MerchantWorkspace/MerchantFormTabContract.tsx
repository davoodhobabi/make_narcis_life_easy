import { JalaliDatePicker } from "../JalaliDatePicker/JalaliDatePicker";
import type { MerchantFormTabContractProps } from "./MerchantFormTabContract.type";
import { merchantFormTabContractStyles } from "./MerchantFormTabContract.style";
import { MerchantEnumSelect } from "./MerchantEnumSelect";
import { fieldClass, inputLtrClass, isFieldInvalid, labelClass, plainInputLtrClass } from "./merchantFormField.class";

export function MerchantFormTabContract({ form, onChange, invalidFieldIds, readOnly }: MerchantFormTabContractProps) {
  void merchantFormTabContractStyles;
  const isLegal = form.legalEntityType === "private_legal" || form.legalEntityType === "state_legal";
  const inv = (id: string) => isFieldInvalid(invalidFieldIds, id);

  return (
    <fieldset className="mw-form mw-formFieldset" disabled={readOnly}>
      <div className="mw-grid">
        <div className="mw-sectionTitle">اطلاعات قرارداد</div>
        <div className="mw-formSection">
          <div className="mw-formSectionHead">قرارداد</div>
          <div className="mw-formSectionGrid">

      <div className={fieldClass(inv("contractNumber"))}>
        <label className={labelClass(inv("contractNumber"))} htmlFor="contractNumber">
          شماره قرارداد
        </label>
        <input
          id="contractNumber"
          className={inputLtrClass(inv("contractNumber"))}
          value={form.contractNumber}
          onChange={(e) => onChange({ contractNumber: e.target.value })}
        />
      </div>

      <div className={fieldClass(inv("contractDate"))}>
        <label className={labelClass(inv("contractDate"))} htmlFor="contractDate">
          تاریخ قرارداد
        </label>
        <JalaliDatePicker
          id="contractDate"
          value={form.contractDate}
          invalid={inv("contractDate")}
          onChange={(contractDate) => onChange({ contractDate })}
        />
      </div>

      <div className={fieldClass(inv("contractEndDate"))}>
        <label className={labelClass(inv("contractEndDate"))} htmlFor="contractEndDate">
          تاریخ پایان قرارداد
        </label>
        <JalaliDatePicker
          id="contractEndDate"
          value={form.contractEndDate}
          invalid={inv("contractEndDate")}
          onChange={(contractEndDate) => onChange({ contractEndDate })}
        />
      </div>

      {isLegal ? (
        <div className={fieldClass(inv("gazetteNumber"))}>
          <label className={labelClass(inv("gazetteNumber"))} htmlFor="gazetteNumber">
            شماره روزنامه رسمی
          </label>
          <input
            id="gazetteNumber"
            className={inputLtrClass(inv("gazetteNumber"))}
            inputMode="numeric"
            value={form.gazetteNumber}
            onChange={(e) => onChange({ gazetteNumber: e.target.value })}
          />
        </div>
      ) : null}

      <div className="mw-field">
        <label className="mw-label" htmlFor="contractStartDate">
          تاریخ شروع قرارداد
        </label>
        <JalaliDatePicker
          id="contractStartDate"
          value={form.contractStartDate}
          onChange={(contractStartDate) => onChange({ contractStartDate })}
        />
      </div>

      <div className="mw-field">
        <label className="mw-label" htmlFor="renewalStatus">
          وضعیت تمدید
        </label>
        <input
          id="renewalStatus"
          className="mw-input"
          value={form.renewalStatus}
          onChange={(e) => onChange({ renewalStatus: e.target.value })}
        />
      </div>

      <div className="mw-field">
        <label className="mw-label" htmlFor="autoRenewal">
          تمدید خودکار
        </label>
        <input
          id="autoRenewal"
          className="mw-input"
          value={form.autoRenewal}
          onChange={(e) => onChange({ autoRenewal: e.target.value })}
        />
      </div>

      <div className="mw-field">
        <label className="mw-label" htmlFor="hasAppendix">
          الحاقیه
        </label>
        <MerchantEnumSelect
          id="hasAppendix"
          value={form.hasAppendix ? "yes" : "no"}
          options={[
            { value: "yes", label: "دارد" },
            { value: "no", label: "ندارد" },
          ]}
          onChange={(value) => onChange({ hasAppendix: value === "yes" })}
        />
      </div>

      <div className="mw-field">
        <div className="mw-label">چک ضمانت</div>
        <label className="mw-inline">
          <input
            type="checkbox"
            checked={form.hasGuaranteeCheck}
            onChange={(e) => onChange({ hasGuaranteeCheck: e.target.checked })}
          />
          بله
        </label>
      </div>

      <div className="mw-field">
        <label className="mw-label" htmlFor="guaranteeAmount">
          مبلغ چک ضمانت
        </label>
        <input
          id="guaranteeAmount"
          className={plainInputLtrClass()}
          inputMode="decimal"
          value={form.guaranteeAmount}
          onChange={(e) => onChange({ guaranteeAmount: e.target.value })}
        />
      </div>

      <div className="mw-field">
        <div className="mw-label">کسورات بیمه</div>
        <label className="mw-inline">
          <input
            type="checkbox"
            checked={form.hasInsuranceDeduction}
            onChange={(e) => onChange({ hasInsuranceDeduction: e.target.checked })}
          />
          بله
        </label>
      </div>

      <div className="mw-field">
        <label className="mw-label" htmlFor="insuranceDeductionPercent">
          درصد کسورات بیمه
        </label>
        <input
          id="insuranceDeductionPercent"
          className={plainInputLtrClass()}
          inputMode="decimal"
          value={form.insuranceDeductionPercent}
          onChange={(e) => onChange({ insuranceDeductionPercent: e.target.value })}
        />
      </div>
          </div>
        </div>
      </div>
    </fieldset>
  );
}

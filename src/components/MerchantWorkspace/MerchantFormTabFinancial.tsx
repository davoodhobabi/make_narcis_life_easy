import type { MerchantFormTabFinancialProps } from "./MerchantFormTabFinancial.type";
import { merchantFormTabFinancialStyles } from "./MerchantFormTabFinancial.style";
import { MerchantEnumSelect } from "./MerchantEnumSelect";
import { fieldClass, inputClass, inputLtrClass, isFieldInvalid, labelClass, plainInputLtrClass } from "./merchantFormField.class";
import { KeepaLoginPrompt } from "../KeepaLoginPrompt/KeepaLoginPrompt";
import { MerchantShebaInquiryField } from "./MerchantShebaInquiryField/MerchantShebaInquiryField";
import { useMerchantKeepaLookups } from "./merchantKeepaLookups.logical";

export function MerchantFormTabFinancial({ form, onChange, invalidFieldIds, readOnly }: MerchantFormTabFinancialProps) {
  void merchantFormTabFinancialStyles;
  const inv = (id: string) => isFieldInvalid(invalidFieldIds, id);
  const { banks, authLookupsReady } = useMerchantKeepaLookups(form.provinceId);

  return (
    <fieldset className="mw-form mw-formFieldset" disabled={readOnly}>
      <div className="mw-grid">
        <div className="mw-sectionTitle">اطلاعات مالی</div>
        <div className="mw-formSection">
          <div className="mw-formSectionHead">حساب و بازپرداخت</div>
          <div className="mw-formSectionGrid">

      <div className={fieldClass(inv("purchaseTimeRange"))}>
        <label className={labelClass(inv("purchaseTimeRange"))} htmlFor="purchaseTimeRange">
          بازه زمانی خرید
        </label>
        <input
          id="purchaseTimeRange"
          className={inputClass(inv("purchaseTimeRange"))}
          value={form.purchaseTimeRange}
          onChange={(e) => onChange({ purchaseTimeRange: e.target.value })}
        />
      </div>

      <div className="mw-field">
        <label className="mw-label" htmlFor="repaymentMethod">
          نحوه بازپرداخت
        </label>
        <MerchantEnumSelect
          id="repaymentMethod"
          value={form.repaymentMethod || "__none__"}
          options={[
            { value: "installment", label: "قسطی" },
            { value: "lump_sum", label: "رأس" },
            { value: "__none__", label: "نامشخص" },
          ]}
          onChange={(value) =>
            onChange({
              repaymentMethod: value === "__none__" ? "" : (value as typeof form.repaymentMethod),
            })
          }
        />
      </div>

      <div className={fieldClass(inv("repaymentPeriod"))}>
        <label className={labelClass(inv("repaymentPeriod"))} htmlFor="repaymentPeriod">
          دوره بازپرداخت / سررسید تسویه
        </label>
        <input
          id="repaymentPeriod"
          className={inputClass(inv("repaymentPeriod"))}
          value={form.repaymentPeriod}
          onChange={(e) => onChange({ repaymentPeriod: e.target.value })}
        />
      </div>

      <div className={fieldClass(inv("contractPercent"))}>
        <label className={labelClass(inv("contractPercent"))} htmlFor="contractPercent">
          درصد قرارداد (کمیسیون)
        </label>
        <input
          id="contractPercent"
          className={inputLtrClass(inv("contractPercent"))}
          inputMode="decimal"
          value={form.contractPercent}
          onChange={(e) => onChange({ contractPercent: e.target.value })}
        />
      </div>

      <div className="mw-field">
        <label className="mw-label" htmlFor="interestMode">
          بهره
        </label>
        <MerchantEnumSelect
          id="interestMode"
          value={form.interestMode || "__none__"}
          options={[
            { value: "percent", label: "درصدی" },
            { value: "cash", label: "نقدی" },
            { value: "__none__", label: "نامشخص" },
          ]}
          onChange={(value) =>
            onChange({
              interestMode: value === "__none__" ? "" : (value as typeof form.interestMode),
            })
          }
        />
      </div>

      <div className="mw-field">
        <label className="mw-label" htmlFor="interestAmount">
          میزان بهره
        </label>
        <input
          id="interestAmount"
          className={plainInputLtrClass()}
          inputMode="decimal"
          value={form.interestAmount}
          onChange={(e) => onChange({ interestAmount: e.target.value })}
        />
      </div>

      <div className="mw-field">
        <label className="mw-label" htmlFor="repaymentChannel">
          نوع بازپرداخت
        </label>
        <MerchantEnumSelect
          id="repaymentChannel"
          value={form.repaymentChannel || "__none__"}
          options={[
            { value: "check", label: "چک" },
            { value: "bank_transfer", label: "واریز به حساب" },
            { value: "__none__", label: "نامشخص" },
          ]}
          onChange={(value) =>
            onChange({
              repaymentChannel: value === "__none__" ? "" : (value as typeof form.repaymentChannel),
            })
          }
        />
      </div>

      <div className={fieldClass(inv("accountHolderName"))}>
        <label className={labelClass(inv("accountHolderName"))} htmlFor="accountHolderName">
          نام صاحب حساب
        </label>
        <input
          id="accountHolderName"
          className={inputClass(inv("accountHolderName"))}
          value={form.accountHolderName}
          onChange={(e) => onChange({ accountHolderName: e.target.value })}
        />
      </div>

      <div className={fieldClass(inv("bankId"))}>
        <label className={labelClass(inv("bankId"))} htmlFor="bankId">
          نام بانک
        </label>
        {!authLookupsReady && banks.length === 0 ? (
          <KeepaLoginPrompt message="برای انتخاب بانک، وارد Keepa شوید" />
        ) : (
          <select
            id="bankId"
            className="mw-select"
            value={form.bankId ?? ""}
            onChange={(e) => {
              const id = Number(e.target.value) || null;
              const bank = banks.find((b) => b.key === id);
              onChange({ bankId: id, bankName: bank?.value ?? "" });
            }}
          >
            <option value="">انتخاب بانک</option>
            {banks.map((b) => (
              <option key={b.key} value={b.key}>
                {b.value}
              </option>
            ))}
          </select>
        )}
      </div>

      <MerchantShebaInquiryField
        form={form}
        onChange={onChange}
        invalid={inv("sheba")}
        readOnly={readOnly}
      />

      <div className="mw-field">
        <label className="mw-label" htmlFor="branchNameOrCode">
          نام شعبه / کد شعبه
        </label>
        <input
          id="branchNameOrCode"
          className={plainInputLtrClass()}
          value={form.branchNameOrCode}
          onChange={(e) => onChange({ branchNameOrCode: e.target.value })}
        />
      </div>

      <div className="mw-field">
        <label className="mw-label" htmlFor="accountNumber">
          شماره حساب
        </label>
        <input
          id="accountNumber"
          className={plainInputLtrClass()}
          inputMode="numeric"
          value={form.accountNumber}
          onChange={(e) => onChange({ accountNumber: e.target.value })}
        />
      </div>
          </div>
        </div>
      </div>
    </fieldset>
  );
}

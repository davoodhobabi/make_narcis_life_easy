import { fieldClass, inputLtrClass, labelClass } from "../merchantFormField.class";
import { merchantShebaInquiryFieldCss } from "./MerchantShebaInquiryField.style";
import type { MerchantShebaInquiryFieldProps } from "./MerchantShebaInquiryField.type";
import { useMerchantShebaInquiryField } from "./MerchantShebaInquiryField.logical";

export function MerchantShebaInquiryField({
  form,
  onChange,
  invalid,
  readOnly,
}: MerchantShebaInquiryFieldProps) {
  const {
    requiresInquiry,
    isVerified,
    isPending,
    errorMessage,
    runInquiry,
    onShebaChange,
    isInquiryDisabled,
  } = useMerchantShebaInquiryField(form, onChange, readOnly);

  const shebaInvalid = Boolean(invalid);

  if (!requiresInquiry) {
    return (
      <div className={fieldClass(shebaInvalid)}>
        <label className={labelClass(shebaInvalid)} htmlFor="sheba">
          شماره شبا
        </label>
        <input
          id="sheba"
          className={inputLtrClass(shebaInvalid)}
          autoComplete="off"
          spellCheck={false}
          disabled={readOnly}
          value={form.sheba}
          onChange={(e) => onChange({ sheba: e.target.value })}
        />
      </div>
    );
  }

  return (
    <div className={fieldClass(shebaInvalid)}>
      <style>{merchantShebaInquiryFieldCss}</style>
      <label className={labelClass(shebaInvalid)} htmlFor="sheba">
        شماره شبا
      </label>
      <div className="msi-row">
        <span className="msi-prefix" aria-hidden>
          IR
        </span>
        <input
          id="sheba"
          className={`msi-input msi-inputWithPrefix msi-inputWithSuffix${shebaInvalid ? " msi-inputInvalid" : ""}`}
          autoComplete="off"
          spellCheck={false}
          disabled={readOnly}
          value={form.sheba}
          onChange={(e) => onShebaChange(e.target.value)}
        />
        {!readOnly ? (
          <button
            type="button"
            className={`msi-btn${isVerified ? " msi-btnSuccess" : ""}`}
            disabled={isInquiryDisabled}
            onClick={() => void runInquiry()}
          >
            {isPending ? "در حال استعلام..." : isVerified ? "تأیید شد" : "استعلام"}
          </button>
        ) : null}
      </div>
      {!readOnly ? (
        <p className={`msi-hint${isVerified ? " msi-hintSuccess" : errorMessage ? " msi-hintError" : ""}`}>
          {isVerified
            ? "استعلام شبا با موفقیت انجام شد."
            : errorMessage ?? "قبل از ثبت در Keepa، استعلام شبا با کد ملی صاحب حساب الزامی است."}
        </p>
      ) : null}
    </div>
  );
}

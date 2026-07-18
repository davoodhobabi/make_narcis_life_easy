import { useCallback, useState } from "react";
import { isShebaValid } from "@persian-tools/persian-tools";
import { keepaCreateIbanInquiry } from "@shared/keepa/keepaIbanInquiryApi.logical";
import {
  getShebaInquiryMismatchMessage,
  isLegalPersonForShebaInquiry,
  isShebaInquiryCurrent,
  KEEPA_IBAN_INQUIRY_SUCCESS,
  resolveAccountOwnerNationalCode,
  shebaDigitsForInquiry,
  shebaInquiryVerifiedPatch,
} from "@shared/keepa/shebaInquiry.logical";
import type { MerchantRegistrationForm } from "@shared/merchantRegistration.type";

export function useMerchantShebaInquiryField(
  form: MerchantRegistrationForm,
  onChange: (patch: Partial<MerchantRegistrationForm>) => void,
  readOnly?: boolean,
) {
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const requiresInquiry = !isLegalPersonForShebaInquiry(form);
  const isVerified = isShebaInquiryCurrent(form);

  const runInquiry = useCallback(async () => {
    if (readOnly || !requiresInquiry) return;

    const iban = shebaDigitsForInquiry(form.sheba);
    const nationalCode = resolveAccountOwnerNationalCode(form);

    if (!iban) {
      setErrorMessage("شماره شبا را وارد کنید");
      return;
    }
    if (!isShebaValid(iban)) {
      setErrorMessage("شماره شبا صحیح را وارد کنید");
      return;
    }
    if (!nationalCode) {
      setErrorMessage("کد ملی صاحب حساب را در بخش مشخصات وارد کنید");
      return;
    }

    setIsPending(true);
    setErrorMessage(null);
    try {
      const response = await keepaCreateIbanInquiry({ iban, nationalCode });
      if (response.result === KEEPA_IBAN_INQUIRY_SUCCESS) {
        onChange(shebaInquiryVerifiedPatch(form));
        setErrorMessage(null);
      } else {
        onChange({ shebaInquiryVerified: false, shebaInquiryKey: "" });
        setErrorMessage(getShebaInquiryMismatchMessage());
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "خطا در استعلام شبا. لطفاً دوباره تلاش کنید.";
      setErrorMessage(message);
    } finally {
      setIsPending(false);
    }
  }, [form, onChange, readOnly, requiresInquiry]);

  const onShebaChange = useCallback(
    (value: string) => {
      setErrorMessage(null);
      onChange({ sheba: value });
    },
    [onChange],
  );

  const isInquiryDisabled = readOnly || isPending || isVerified;

  return {
    requiresInquiry,
    isVerified,
    isPending,
    errorMessage,
    runInquiry,
    onShebaChange,
    isInquiryDisabled,
  };
}

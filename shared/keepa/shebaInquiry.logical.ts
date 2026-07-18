import type { MerchantRegistrationForm } from "../merchantRegistration.type";
import { keepaCreateIbanInquiry } from "./keepaIbanInquiryApi.logical";

export const KEEPA_IBAN_INQUIRY_SUCCESS = 1;

const SHEBA_INQUIRY_RESET_KEYS = [
  "sheba",
  "nationalId",
  "nationalIdAccountOwner",
  "individualNationalId",
  "personType",
  "legalEntityType",
  "legalTypeId",
] as const;

function trim(v: string): string {
  return v.trim();
}

export function resolveMerchantIsLegal(form: MerchantRegistrationForm): boolean {
  if (form.personType === 1) return true;
  if (form.personType === 2) return false;
  return form.legalEntityType === "private_legal" || form.legalEntityType === "state_legal";
}

export function isLegalPersonForShebaInquiry(form: MerchantRegistrationForm): boolean {
  return resolveMerchantIsLegal(form);
}

export function resolveAccountOwnerNationalCode(form: MerchantRegistrationForm): string {
  return trim(form.nationalIdAccountOwner || form.individualNationalId || form.nationalId);
}

export function shebaDigitsForInquiry(raw: string): string {
  return trim(raw).replace(/^IR/i, "");
}

export function formatShebaForDisplay(raw: string, fallback = "—"): string {
  const digits = shebaDigitsForInquiry(raw);
  if (!digits) return fallback;
  return `IR${digits}`;
}

export function buildShebaInquiryKey(ibanDigits: string, nationalCode: string): string {
  return `${ibanDigits}|${nationalCode}`;
}

export function isShebaInquiryCurrent(form: MerchantRegistrationForm): boolean {
  if (!form.shebaInquiryVerified) return false;
  const iban = shebaDigitsForInquiry(form.sheba);
  const nationalCode = resolveAccountOwnerNationalCode(form);
  if (!iban || !nationalCode) return false;
  return form.shebaInquiryKey === buildShebaInquiryKey(iban, nationalCode);
}

export function shebaInquiryVerifiedPatch(form: MerchantRegistrationForm): Pick<
  MerchantRegistrationForm,
  "shebaInquiryVerified" | "shebaInquiryKey"
> {
  const iban = shebaDigitsForInquiry(form.sheba);
  const nationalCode = resolveAccountOwnerNationalCode(form);
  return {
    shebaInquiryVerified: true,
    shebaInquiryKey: buildShebaInquiryKey(iban, nationalCode),
  };
}

export function reconcileShebaInquiryState(form: MerchantRegistrationForm): MerchantRegistrationForm {
  const normalized: MerchantRegistrationForm = {
    ...form,
    shebaInquiryVerified: form.shebaInquiryVerified === true,
    shebaInquiryKey: form.shebaInquiryKey ?? "",
  };

  if (resolveMerchantIsLegal(normalized) || !normalized.shebaInquiryVerified) {
    return normalized;
  }

  if (!isShebaInquiryCurrent(normalized)) {
    return { ...normalized, shebaInquiryVerified: false, shebaInquiryKey: "" };
  }

  return normalized;
}

export function mergeShebaInquiryReset(
  patch: Partial<MerchantRegistrationForm>,
): Partial<MerchantRegistrationForm> {
  const shouldReset = SHEBA_INQUIRY_RESET_KEYS.some((key) => key in patch);
  if (!shouldReset) return patch;
  return { ...patch, shebaInquiryVerified: false, shebaInquiryKey: "" };
}

export function getShebaInquiryMismatchMessage(): string {
  return "کد ملی و شماره شبا با هم مطابقت ندارند. لطفاً دوباره بررسی کنید.";
}

export async function ensureShebaInquiryForCreate(
  form: MerchantRegistrationForm,
): Promise<MerchantRegistrationForm> {
  const normalized = reconcileShebaInquiryState(form);
  if (resolveMerchantIsLegal(normalized)) {
    return normalized;
  }
  if (isShebaInquiryCurrent(normalized)) {
    return normalized;
  }

  const iban = shebaDigitsForInquiry(normalized.sheba);
  const nationalCode = resolveAccountOwnerNationalCode(normalized);
  const response = await keepaCreateIbanInquiry({ iban, nationalCode });

  if (response.result !== KEEPA_IBAN_INQUIRY_SUCCESS) {
    throw new Error(getShebaInquiryMismatchMessage());
  }

  return reconcileShebaInquiryState({ ...normalized, ...shebaInquiryVerifiedPatch(normalized) });
}

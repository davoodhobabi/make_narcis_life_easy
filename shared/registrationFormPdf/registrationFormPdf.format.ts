import type { MerchantRegistrationForm } from "../merchantRegistration.type";

export function formatLegalEntityType(value: MerchantRegistrationForm["legalEntityType"]): string {
  if (value === "natural") return "حقیقی";
  if (value === "private_legal") return "حقوقی/خصوصی";
  return "حقوقی/دولتی";
}

export function formatSalesChannelMode(value: MerchantRegistrationForm["salesChannelMode"]): string {
  if (value === "omnichannel") return "آنلاین/آفلاین";
  if (value === "online_only") return "آنلاین";
  return "آفلاین";
}

export function formatRepaymentMethod(value: MerchantRegistrationForm["repaymentMethod"]): string {
  if (value === "installment") return "قسطی";
  if (value === "lump_sum") return "رأس";
  return "";
}

export function formatInterestMode(value: MerchantRegistrationForm["interestMode"]): string {
  if (value === "percent") return "درصدی";
  if (value === "cash") return "نقدی";
  return "";
}

export function formatRepaymentChannel(value: MerchantRegistrationForm["repaymentChannel"]): string {
  if (value === "check") return "چک";
  if (value === "bank_transfer") return "واریز به حساب";
  return "";
}

export function formatYesNo(value: boolean): string {
  return value ? "بله" : "خیر";
}

export function formatAppendix(value: boolean): string {
  return value ? "دارد" : "ندارد";
}

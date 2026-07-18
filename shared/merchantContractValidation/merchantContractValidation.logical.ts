import type { MerchantRegistrationForm } from "../merchantRegistration.type";
import type {
  ContractFormFieldId,
  ContractValidationIssue,
  ContractValidationResult,
} from "./merchantContractValidation.type";

function isFilled(value: string): boolean {
  return value.trim().length > 0;
}

function isNatural(form: MerchantRegistrationForm): boolean {
  return form.legalEntityType === "natural";
}

function isLegal(form: MerchantRegistrationForm): boolean {
  return form.legalEntityType === "private_legal" || form.legalEntityType === "state_legal";
}

type Rule = {
  fieldId: ContractFormFieldId;
  tab: ContractValidationIssue["tab"];
  label: string;
  applies: (form: MerchantRegistrationForm) => boolean;
  filled: (form: MerchantRegistrationForm) => boolean;
};

const RULES: Rule[] = [
  {
    fieldId: "personOrCompanyName",
    tab: "basic",
    label: "نام شخص (حقیقی/حقوقی)",
    applies: () => true,
    filled: (f) => isFilled(f.personOrCompanyName),
  },
  {
    fieldId: "storeOrBrand",
    tab: "basic",
    label: "فروشگاه یا برند",
    applies: () => true,
    filled: (f) => isFilled(f.storeOrBrand),
  },
  {
    fieldId: "nationalId",
    tab: "basic",
    label: "شناسه/کد ملی",
    applies: () => true,
    filled: (f) => isFilled(f.nationalId),
  },
  {
    fieldId: "fatherName",
    tab: "basic",
    label: "نام پدر",
    applies: isNatural,
    filled: (f) => isFilled(f.fatherName),
  },
  {
    fieldId: "postalCode",
    tab: "basic",
    label: "کدپستی",
    applies: () => true,
    filled: (f) => isFilled(f.postalCode),
  },
  {
    fieldId: "postalAddress",
    tab: "basic",
    label: "آدرس پستی",
    applies: () => true,
    filled: (f) => isFilled(f.postalAddress) || isFilled(f.storeAddress),
  },
  {
    fieldId: "storeAddress",
    tab: "basic",
    label: "آدرس فروشگاه",
    applies: () => true,
    filled: (f) => isFilled(f.postalAddress) || isFilled(f.storeAddress),
  },
  {
    fieldId: "phonePrimary",
    tab: "basic",
    label: "شماره تماس",
    applies: isNatural,
    filled: (f) => isFilled(f.phonePrimary),
  },
  {
    fieldId: "representativePhone",
    tab: "basic",
    label: "شماره تماس نماینده",
    applies: isLegal,
    filled: (f) => isFilled(f.phonePrimary) || isFilled(f.representativePhone),
  },
  {
    fieldId: "storeEmail",
    tab: "basic",
    label: "ایمیل فروشگاه",
    applies: isNatural,
    filled: (f) => isFilled(f.storeEmail),
  },
  {
    fieldId: "storeEmail",
    tab: "basic",
    label: "ایمیل",
    applies: isLegal,
    filled: (f) => isFilled(f.storeEmail) || isFilled(f.financialContactEmail),
  },
  {
    fieldId: "financialContactEmail",
    tab: "internal",
    label: "ایمیل",
    applies: isLegal,
    filled: (f) => isFilled(f.storeEmail) || isFilled(f.financialContactEmail),
  },
  {
    fieldId: "phonePrimary",
    tab: "basic",
    label: "شماره تماس",
    applies: isLegal,
    filled: (f) => isFilled(f.phonePrimary) || isFilled(f.representativePhone),
  },
  {
    fieldId: "companyRegistration",
    tab: "basic",
    label: "شماره ثبت شرکت",
    applies: isLegal,
    filled: (f) => isFilled(f.companyRegistration),
  },
  {
    fieldId: "companyEconomicCode",
    tab: "basic",
    label: "کد اقتصادی",
    applies: isLegal,
    filled: (f) => isFilled(f.companyEconomicCode),
  },
  {
    fieldId: "representativeName",
    tab: "basic",
    label: "نام نماینده",
    applies: isLegal,
    filled: (f) => isFilled(f.representativeName),
  },
  {
    fieldId: "ceoName",
    tab: "basic",
    label: "نام مدیرعامل",
    applies: isLegal,
    filled: (f) => isFilled(f.ceoName),
  },
  {
    fieldId: "gazetteNumber",
    tab: "contract",
    label: "شماره روزنامه رسمی",
    applies: isLegal,
    filled: (f) => isFilled(f.gazetteNumber),
  },
  {
    fieldId: "contractDate",
    tab: "contract",
    label: "تاریخ قرارداد",
    applies: () => true,
    filled: (f) => isFilled(f.contractDate),
  },
  {
    fieldId: "contractEndDate",
    tab: "contract",
    label: "تاریخ پایان قرارداد",
    applies: () => true,
    filled: (f) => isFilled(f.contractEndDate),
  },
  {
    fieldId: "repaymentPeriod",
    tab: "financial",
    label: "دوره بازپرداخت / سررسید تسویه",
    applies: () => true,
    filled: (f) => isFilled(f.repaymentPeriod),
  },
  {
    fieldId: "purchaseTimeRange",
    tab: "financial",
    label: "بازه زمانی خرید",
    applies: () => true,
    filled: (f) => isFilled(f.purchaseTimeRange),
  },
  {
    fieldId: "contractPercent",
    tab: "financial",
    label: "درصد قرارداد (کمیسیون)",
    applies: () => true,
    filled: (f) => isFilled(f.contractPercent),
  },
  {
    fieldId: "sheba",
    tab: "financial",
    label: "شماره شبا",
    applies: () => true,
    filled: (f) => isFilled(f.sheba),
  },
  {
    fieldId: "bankName",
    tab: "financial",
    label: "نام بانک",
    applies: () => true,
    filled: (f) => isFilled(f.bankName),
  },
  {
    fieldId: "accountHolderName",
    tab: "financial",
    label: "نام صاحب حساب",
    applies: () => true,
    filled: (f) => isFilled(f.accountHolderName),
  },
];

function dedupeIssues(issues: ContractValidationIssue[]): ContractValidationIssue[] {
  const seen = new Set<string>();
  const out: ContractValidationIssue[] = [];
  for (const issue of issues) {
    const key = `${issue.fieldId}:${issue.tab}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(issue);
  }
  return out;
}

export function validateMerchantContractForm(form: MerchantRegistrationForm): ContractValidationResult {
  const issues: ContractValidationIssue[] = [];

  for (const rule of RULES) {
    if (!rule.applies(form)) continue;
    if (!rule.filled(form)) {
      issues.push({ fieldId: rule.fieldId, tab: rule.tab, label: rule.label });
    }
  }

  const unique = dedupeIssues(issues);
  return { valid: unique.length === 0, issues: unique };
}

export function contractValidationFieldIds(issues: ContractValidationIssue[]): Set<ContractFormFieldId> {
  return new Set(issues.map((i) => i.fieldId));
}

export function firstContractValidationTab(issues: ContractValidationIssue[]): ContractValidationIssue["tab"] | null {
  const order: ContractValidationIssue["tab"][] = ["basic", "contract", "financial", "internal"];
  for (const tab of order) {
    if (issues.some((i) => i.tab === tab)) return tab;
  }
  return issues[0]?.tab ?? null;
}

export function formatContractValidationMessage(issues: ContractValidationIssue[]): string {
  if (!issues.length) return "";
  const preview = issues
    .slice(0, 4)
    .map((i) => i.label)
    .join("، ");
  const more = issues.length > 4 ? ` و ${issues.length - 4} مورد دیگر` : "";
  return `برای ساخت قرارداد، ${issues.length} فیلد را تکمیل کنید: ${preview}${more}`;
}

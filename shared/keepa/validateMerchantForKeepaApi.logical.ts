import { isShebaValid, verifyIranianLegalId, verifyIranianNationalId } from "@persian-tools/persian-tools";
import { jalaliInputToGregorianIso } from "../jalaaliDate/jalaaliDate.logical";
import type { MerchantRegistrationForm } from "../merchantRegistration.type";
import {
  hasActiveMerchantSalesChannel,
  isInPersonMerchantSale,
  isOnlineMerchantSale,
} from "./keepaMerchantSalesChannel.logical";
import { isShebaInquiryCurrent, resolveMerchantIsLegal } from "./shebaInquiry.logical";
import {
  hasActiveStoreCalendarDay,
  isValidWorkingHours,
  normalizeStoreCalendar,
} from "./merchantSaleChannel.logical";
import {
  KEEPA_EMAIL_ASCII_PATTERN,
  KEEPA_LANDLINE_PATTERN,
  KEEPA_MOBILE_PATTERN,
  KEEPA_NO_DIGITS_PATTERN,
  KEEPA_POSTAL_CODE_PATTERN,
} from "./keepaValidationConstants.logical";
import type {
  KeepaFormFieldId,
  KeepaValidationIssue,
  KeepaValidationResult,
  KeepaValidationTab,
} from "./validateMerchantForKeepaApi.type";

function trim(v: string): string {
  return v.trim();
}

function isEmpty(v: string): boolean {
  return trim(v).length === 0;
}

function issue(
  fieldId: KeepaFormFieldId,
  tab: KeepaValidationTab,
  label: string,
  message: string,
): KeepaValidationIssue {
  return { fieldId, tab, label, message };
}

function splitNameParts(full: string): string[] {
  return trim(full).split(/\s+/).filter(Boolean);
}

export function validateMerchantForKeepaApi(form: MerchantRegistrationForm): KeepaValidationResult {
  const issues: KeepaValidationIssue[] = [];
  const legal = resolveMerchantIsLegal(form);

  if (!form.personType) {
    issues.push(issue("personType", "basic", "نوع شخص", "نوع شخص را مشخص کنید"));
  }

  if (!form.acceptorAttractionType) {
    issues.push(issue("acceptorAttractionType", "basic", "نحوه جذب", "نحوه جذب پذیرنده را مشخص کنید"));
  }

  if (!hasActiveMerchantSalesChannel(form)) {
    issues.push(
      issue("saleType", "basic", "کانال فروش", "حداقل یکی از کانال‌های فروش باید فعال باشد."),
    );
  }

  const website = trim(form.webSiteAddress || form.storeWebsite);
  if (isOnlineMerchantSale(form) && isEmpty(website)) {
    issues.push(issue("storeWebsite", "basic", "وب‌سایت", "برای فروش آنلاین، آدرس وب‌سایت فروشگاه را وارد کنید"));
  }

  if (isInPersonMerchantSale(form)) {
    if (!form.saleCashTypeType) {
      issues.push(issue("saleCashTypeType", "basic", "نوع صندوق فروش", "نوع صندوق فروش را مشخص کنید"));
    }

    const calendar = normalizeStoreCalendar(form.storeCalendar);
    if (!hasActiveStoreCalendarDay(calendar)) {
      issues.push(
        issue(
          "storeCalendar",
          "basic",
          "ساعات کاری",
          "حداقل یک روز هفته را برای فروش حضوری فعال کنید و ساعت کاری معتبر وارد کنید",
        ),
      );
    } else {
      for (const entry of calendar) {
        if (entry.status && !isValidWorkingHours(entry.from, entry.to)) {
          issues.push(
            issue(
              "storeCalendar",
              "basic",
              "ساعات کاری",
              "برای روزهای فعال، ساعت شروع و پایان کاری را وارد کنید",
            ),
          );
          break;
        }
      }
    }
  }

  if (isEmpty(trim(form.storeOrBrand))) {
    issues.push(issue("storeOrBrand", "basic", "فروشگاه یا برند", "نام برند را وارد کنید"));
  }

  if (!form.provinceId) {
    issues.push(issue("provinceId", "basic", "استان", "استان را انتخاب کنید"));
  }

  if (!form.cityId) {
    issues.push(issue("cityId", "basic", "شهر", "شهر را انتخاب کنید"));
  }

  const postalCode = trim(form.postalCode);
  if (isEmpty(postalCode)) {
    issues.push(issue("postalCode", "basic", "کد پستی", "کد پستی را وارد کنید"));
  } else if (!KEEPA_POSTAL_CODE_PATTERN.test(postalCode)) {
    issues.push(issue("postalCode", "basic", "کد پستی", "کد پستی نامعتبر است"));
  }

  const address = trim(form.postalAddress || form.storeAddress);
  if (isEmpty(address)) {
    issues.push(issue("postalAddress", "basic", "آدرس", "آدرس را وارد کنید"));
  }

  const phone = trim(form.phonePrimary || form.representativePhone);
  if (isEmpty(phone)) {
    issues.push(issue("phonePrimary", "basic", "تلفن", "تلفن ثابت را وارد کنید"));
  } else if (!KEEPA_LANDLINE_PATTERN.test(phone)) {
    issues.push(issue("phonePrimary", "basic", "تلفن", "لطفا شماره تلفن را صحیح وارد کنید"));
  }

  const email = trim(form.storeEmail || form.financialContactEmail);
  if (!isEmpty(email) && !KEEPA_EMAIL_ASCII_PATTERN.test(email)) {
    issues.push(issue("storeEmail", "basic", "ایمیل", "لطفا فقط حروف انگلیسی را وارد کنید"));
  }

  if (legal) {
    if (!form.legalTypeId) {
      issues.push(issue("legalTypeId", "basic", "نوع شخصیت حقوقی", "نوع شخصیت حقوقی را مشخص کنید"));
    }
    const legalName = trim(form.personOrCompanyName);
    if (isEmpty(legalName)) {
      issues.push(issue("personOrCompanyName", "basic", "نام حقوقی", "نام حقوقی را وارد کنید"));
    } else if (!KEEPA_NO_DIGITS_PATTERN.test(legalName)) {
      issues.push(issue("personOrCompanyName", "basic", "نام حقوقی", "نام حقوقی نباید شامل اعداد باشد"));
    }
    const legalNationalId = trim(form.nationalId);
    if (isEmpty(legalNationalId)) {
      issues.push(issue("nationalId", "basic", "شناسه ملی", "شناسه ملی را وارد کنید"));
    } else if (!verifyIranianLegalId(legalNationalId)) {
      issues.push(issue("nationalId", "basic", "شناسه ملی", "شناسه ملی وارد شده اشتباه است"));
    }
    if (isEmpty(trim(form.companyRegistration))) {
      issues.push(issue("companyRegistration", "basic", "شماره ثبت", "شماره ثبت را وارد کنید"));
    }
    if (isEmpty(trim(form.legalEstablishmentDate))) {
      issues.push(issue("legalEstablishmentDate", "basic", "تاریخ ثبت", "تاریخ ثبت را مشخص کنید"));
    } else if (!jalaliInputToGregorianIso(form.legalEstablishmentDate)) {
      issues.push(issue("legalEstablishmentDate", "basic", "تاریخ ثبت", "تاریخ ثبت معتبر نیست"));
    }
  } else {
    const nationalId = trim(form.nationalId);
    if (isEmpty(nationalId)) {
      issues.push(issue("nationalId", "basic", "کد ملی", "کد ملی شخص حقیقی را وارد کنید"));
    } else if (!verifyIranianNationalId(nationalId)) {
      issues.push(issue("nationalId", "basic", "کد ملی", "لطفا کد ملی را صحیح وارد کنید"));
    }
    if (isEmpty(trim(form.individualBirthDate))) {
      issues.push(issue("individualBirthDate", "basic", "تاریخ تولد", "تاریخ تولد را مشخص کنید"));
    } else if (!jalaliInputToGregorianIso(form.individualBirthDate)) {
      issues.push(issue("individualBirthDate", "basic", "تاریخ تولد", "تاریخ تولد معتبر نیست"));
    }
    const nameParts = splitNameParts(form.personOrCompanyName);
    if (nameParts.length < 2) {
      issues.push(issue("personOrCompanyName", "basic", "نام و نام خانوادگی", "نام و نام خانوادگی را وارد کنید"));
    } else {
      if (!KEEPA_NO_DIGITS_PATTERN.test(nameParts[0])) {
        issues.push(issue("personOrCompanyName", "basic", "نام", "نام نباید شامل اعداد باشد"));
      }
      if (!KEEPA_NO_DIGITS_PATTERN.test(nameParts.slice(1).join(" "))) {
        issues.push(issue("personOrCompanyName", "basic", "نام خانوادگی", "نام خانوادگی نباید شامل اعداد باشد"));
      }
    }
    const mobile = trim(form.phonePrimary || form.representativePhone);
    if (isEmpty(mobile)) {
      issues.push(issue("phonePrimary", "basic", "موبایل", "شماره موبایل شخص حقیقی را وارد کنید"));
    } else if (!KEEPA_MOBILE_PATTERN.test(mobile)) {
      issues.push(issue("phonePrimary", "basic", "موبایل", "شماره موبایل باید 11 رقم باشد و با 09 شروع شود"));
    }
  }

  if (!form.categoryIds || form.categoryIds.length === 0) {
    issues.push(issue("categoryIds", "basic", "دسته‌بندی", "دسته بندی فروشگاه را مشخص کنید"));
  }

  if (isEmpty(trim(form.storeDescription))) {
    issues.push(issue("storeDescription", "basic", "توضیحات فروشگاه", "متن درباره فروشگاه را وارد کنید"));
  }

  if (isEmpty(trim(form.logoFileReference)) && isEmpty(trim(form.logoPreviewDataUrl))) {
    issues.push(issue("logoFileReference", "basic", "لوگو", "لوگو فروشگاه را انتخاب کنید"));
  }

  if (isEmpty(trim(form.coverFileReference)) && isEmpty(trim(form.coverPreviewDataUrl))) {
    issues.push(issue("coverFileReference", "basic", "کاور", "کاور فروشگاه را انتخاب کنید"));
  }

  const ownerParts = splitNameParts(form.accountHolderName);
  if (ownerParts.length === 0) {
    issues.push(issue("accountHolderName", "financial", "نام مالک حساب", "نام مالک حساب را وارد کنید"));
  } else if (!legal && ownerParts.length < 2) {
    issues.push(issue("accountHolderName", "financial", "نام مالک حساب", "نام و نام خانوادگی مالک حساب را وارد کنید"));
  }

  const ownerNationalId = trim(form.nationalIdAccountOwner || form.nationalId);
  if (isEmpty(ownerNationalId)) {
    issues.push(
      issue(
        "nationalId",
        "financial",
        legal ? "شناسه ملی صاحب حساب" : "کد ملی صاحب حساب",
        legal ? "شناسه ملی صاحب حساب را وارد کنید" : "کد ملی صاحب حساب را وارد کنید",
      ),
    );
  } else if (legal && !verifyIranianLegalId(ownerNationalId)) {
    issues.push(issue("nationalId", "financial", "شناسه ملی صاحب حساب", "شناسه ملی وارد شده اشتباه است"));
  } else if (!legal && !verifyIranianNationalId(ownerNationalId)) {
    issues.push(issue("nationalId", "financial", "کد ملی صاحب حساب", "لطفا کد ملی را صحیح وارد کنید"));
  }

  const sheba = trim(form.sheba);
  if (isEmpty(sheba)) {
    issues.push(issue("sheba", "financial", "شبا", "شماره شبا را وارد کنید"));
  } else if (!isShebaValid(sheba.replace(/^IR/i, ""))) {
    issues.push(issue("sheba", "financial", "شبا", "شماره شبا صحیح را وارد کنید"));
  } else if (!legal && !isShebaInquiryCurrent(form)) {
    issues.push(issue("sheba", "financial", "شبا", "لطفا استعلام شبا را انجام دهید"));
  }

  if (!form.bankId) {
    issues.push(issue("bankId", "financial", "بانک", "نام بانک را انتخاب کنید"));
  }

  if (!form.posionConnectorType) {
    issues.push(issue("posionConnectorType", "internal", "سمت نماینده", "سمت نماینده پذیرنده را مشخص کنید"));
  }

  const repParts = splitNameParts(form.representativeName);
  if (isEmpty(trim(form.representativeName))) {
    issues.push(issue("representativeName", "basic", "نام نماینده", "نام نماینده را وارد کنید"));
  } else if (repParts.length < 2) {
    issues.push(issue("representativeName", "basic", "نام نماینده", "نام و نام خانوادگی نماینده را وارد کنید"));
  }

  const connectorMobile = trim(form.representativePhone || form.financialContactPhone);
  if (isEmpty(connectorMobile)) {
    issues.push(issue("representativePhone", "basic", "موبایل نماینده", "شماره موبایل نماینده را وارد کنید"));
  } else if (!KEEPA_MOBILE_PATTERN.test(connectorMobile)) {
    issues.push(issue("representativePhone", "basic", "موبایل نماینده", "لطفا شماره موبایل را صحیح وارد کنید"));
  }

  const connectorPhone = trim(form.phonePrimary);
  if (!isEmpty(connectorPhone) && !KEEPA_LANDLINE_PATTERN.test(connectorPhone)) {
    issues.push(issue("phonePrimary", "basic", "تلفن نماینده", "لطفا شماره تلفن را صحیح وارد کنید"));
  }

  const connectorEmail = trim(form.financialContactEmail || form.storeEmail);
  if (!isEmpty(connectorEmail) && !KEEPA_EMAIL_ASCII_PATTERN.test(connectorEmail)) {
    issues.push(issue("storeEmail", "basic", "ایمیل نماینده", "فرمت ایمیل صحیح نیست"));
  }

  return { valid: issues.length === 0, issues };
}

export function keepaValidationFieldIds(issues: KeepaValidationIssue[]): Set<KeepaFormFieldId> {
  return new Set(issues.map((i) => i.fieldId));
}

export function firstKeepaValidationTab(issues: KeepaValidationIssue[]): KeepaValidationTab | null {
  return issues[0]?.tab ?? null;
}

export function formatKeepaValidationMessage(issues: KeepaValidationIssue[]): string {
  if (issues.length === 0) return "";
  const head = issues.slice(0, 4).map((i) => `${i.label}: ${i.message}`);
  const tail = issues.length > 4 ? ` و ${issues.length - 4} مورد دیگر` : "";
  return `برای ثبت در سیستم، فیلدهای زیر را تکمیل کنید: ${head.join("؛ ")}${tail}`;
}

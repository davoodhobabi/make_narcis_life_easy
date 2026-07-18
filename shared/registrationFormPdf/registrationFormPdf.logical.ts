import { formatStoredDate } from "@shared/jalaaliDate/jalaaliDate.logical";
import {
  resolveStoreCategoryDisplay,
  resolveStoreDescriptionDisplay,
} from "@shared/keepa/mapKeepaStoreInfo.logical";
import { formatShebaForDisplay } from "@shared/keepa/shebaInquiry.logical";
import {
  formatAppendix,
  formatInterestMode,
  formatLegalEntityType,
  formatRepaymentChannel,
  formatRepaymentMethod,
  formatSalesChannelMode,
  formatYesNo,
} from "./registrationFormPdf.format";
import type { RegistrationFormPdfAssets, RegistrationFormPdfInput } from "./registrationFormPdf.type";
import { registrationFormPdfCss } from "./registrationFormPdf.style";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function displayValue(value: string): string {
  const trimmed = value.trim();
  return escapeHtml(trimmed || "\u00a0");
}

function selectedOnly(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "\u00a0";
  return `<span class="selected"><span class="box">☒</span> ${escapeHtml(trimmed)}</span>`;
}

function buildFontFace(assets: RegistrationFormPdfAssets): string {
  return `
@font-face {
  font-family: "YekanBakh";
  font-style: normal;
  src: url("${assets.fontWoff2Url}") format("woff2"), url("${assets.fontWoffUrl}") format("woff");
  font-display: swap;
}`;
}

type LabelCell = { label: string };
type ValueCell = { html: string; span?: number; short?: boolean; wrap?: boolean };
type RowCell = LabelCell | ValueCell;

function isValueCell(cell: RowCell): cell is ValueCell {
  return "html" in cell;
}

function valueClass(cell: ValueCell): string {
  const parts = ["value"];
  if (cell.short) parts.push("value--short");
  if (cell.wrap) parts.push("value--wrap");
  return parts.join(" ");
}

function row(cells: RowCell[]): string {
  const parts = cells.map((cell) => {
    if (isValueCell(cell)) {
      const span = cell.span ? ` colspan="${cell.span}"` : "";
      return `<td class="${valueClass(cell)}"${span}>${cell.html}</td>`;
    }
    return `<td class="label">${escapeHtml(cell.label)}</td>`;
  });
  return `<tr>${parts.join("")}</tr>`;
}

function sectionTitle(title: string): string {
  return `<tr class="section-heading"><td colspan="8" class="section-title">${escapeHtml(title)}</td></tr>`;
}

export function buildRegistrationFormPdfHtml(
  record: RegistrationFormPdfInput,
  assets: RegistrationFormPdfAssets,
): string {
  const f = record.form;

  const tableBody = `
  <tr>
    <td colspan="8" class="title-main">فرم اطلاعات قرارداد پذیرنده</td>
  </tr>
  ${sectionTitle("مشخصات پذیرنده")}
  ${row([
    { label: "نوع شخصیت" },
    { html: selectedOnly(formatLegalEntityType(f.legalEntityType)), span: 3 },
    { label: "نوع فروش مجموعه" },
    { html: selectedOnly(formatSalesChannelMode(f.salesChannelMode)), span: 3 },
  ])}
  ${row([
    { label: "نام شخص (حقیقی/حقوقی)" },
    { html: displayValue(f.personOrCompanyName), span: 3 },
    { label: "فروشگاه یا برند" },
    { html: displayValue(f.storeOrBrand), span: 3 },
  ])}
  ${row([
    { label: "نام مدیرعامل" },
    { html: displayValue(f.ceoName), span: 2 },
    { label: "شناسه/کد ملی" },
    { html: displayValue(f.nationalId), short: true },
    { label: "شماره تماس" },
    { html: displayValue(f.phonePrimary), short: true },
  ])}
  ${row([
    { label: "نام نماینده(مسئول پیگیری)" },
    { html: displayValue(f.representativeName), span: 3 },
    { label: "شماره تماس" },
    { html: displayValue(f.representativePhone), short: true, span: 3 },
  ])}
  ${row([
    { label: "آدرس پستی و کدپستی" },
    { html: displayValue(f.postalAddress), span: 7 },
  ])}
  ${row([
    { label: "همکاری با سایت ساز" },
    { html: selectedOnly(formatYesNo(f.siteBuilderCooperation)), short: true },
    { label: "نام سایت ساز" },
    { html: displayValue(f.siteBuilderName), span: 2 },
    { label: "توضیحات" },
    { html: displayValue(f.siteBuilderNotes || "—"), span: 2, wrap: true },
  ])}
  ${row([
    { label: "صندوق فروشگاهی" },
    { html: selectedOnly(formatYesNo(f.posFundEnabled)), short: true },
    { label: "نام صندوق" },
    { html: displayValue(f.posFundName), span: 2 },
    { label: "توضیحات" },
    { html: displayValue(f.posFundNotes || "—"), span: 2, wrap: true },
  ])}
  ${row([
    { label: "آدرس فروشگاه" },
    { html: displayValue(f.storeAddress), span: 7 },
  ])}
  ${row([
    { label: "ایمیل فروشگاه" },
    { html: displayValue(f.storeEmail), span: 3 },
    { label: "آدرس سایت" },
    { html: displayValue(f.storeWebsite), span: 3 },
  ])}
  ${row([
    { label: "دسته‌بندی فروشگاه" },
    { html: displayValue(resolveStoreCategoryDisplay(f)), span: 3 },
    { label: "رسته فروش" },
    { html: displayValue(f.salesCategory), span: 3 },
  ])}
  ${row([
    { label: "توضیحات فروشگاه" },
    { html: displayValue(resolveStoreDescriptionDisplay(f)), span: 7, wrap: true },
  ])}
  ${row([
    { label: "مجموعه زنجیره‌ای" },
    { html: selectedOnly(formatYesNo(f.isChain)), short: true },
    { label: "تعداد شعب" },
    { html: displayValue(f.branchCount), short: true },
    { label: "استان" },
    { html: displayValue(f.province), short: true },
    { label: "شهر" },
    { html: displayValue(f.city), short: true },
  ])}
  ${sectionTitle("اطلاعات قرارداد")}
  ${row([
    { label: "شماره قرارداد" },
    { html: displayValue(f.contractNumber), short: true },
    { label: "تاریخ قرارداد" },
    { html: displayValue(formatStoredDate(f.contractDate)), short: true },
    { label: "تاریخ شروع" },
    { html: displayValue(formatStoredDate(f.contractStartDate)), short: true },
    { label: "تاریخ پایان" },
    { html: displayValue(formatStoredDate(f.contractEndDate)), short: true },
  ])}
  ${row([
    { label: "وضعیت تمدید" },
    { html: displayValue(f.renewalStatus), span: 3 },
    { label: "تمدید خودکار" },
    { html: displayValue(f.autoRenewal), span: 3 },
  ])}
  ${row([
    { label: "الحاقیه" },
    { html: selectedOnly(formatAppendix(f.hasAppendix)), short: true },
    { label: "چک ضمانت" },
    { html: selectedOnly(formatYesNo(f.hasGuaranteeCheck)), short: true },
    { label: "مبلغ چک ضمانت" },
    { html: displayValue(f.guaranteeAmount), short: true },
    { label: "کسورات بیمه" },
    { html: selectedOnly(formatYesNo(f.hasInsuranceDeduction)), short: true },
  ])}
  ${row([
    { label: "درصد کسورات بیمه" },
    { html: displayValue(f.insuranceDeductionPercent || "—"), span: 7 },
  ])}
  ${sectionTitle("اطلاعات مالی")}
  ${row([
    { label: "بازه زمانی خرید" },
    { html: displayValue(f.purchaseTimeRange), short: true },
    { label: "نحوه بازپرداخت" },
    { html: selectedOnly(formatRepaymentMethod(f.repaymentMethod)), short: true },
    { label: "دوره بازپرداخت" },
    { html: displayValue(f.repaymentPeriod), short: true },
    { label: "درصد قرارداد" },
    { html: displayValue(f.contractPercent), short: true },
  ])}
  ${row([
    { label: "بهره" },
    { html: selectedOnly(formatInterestMode(f.interestMode)), short: true },
    { label: "میزان بهره" },
    { html: displayValue(f.interestAmount), short: true },
    { label: "نوع بازپرداخت" },
    { html: selectedOnly(formatRepaymentChannel(f.repaymentChannel)), span: 3 },
  ])}
  ${row([
    { label: "نام صاحب حساب" },
    { html: displayValue(f.accountHolderName), span: 3 },
    { label: "نام بانک" },
    { html: displayValue(f.bankName), span: 3 },
  ])}
  ${row([
    { label: "شماره شبا" },
    { html: displayValue(formatShebaForDisplay(f.sheba, "")), span: 3 },
    { label: "نام شعبه / کد شعبه" },
    { html: displayValue(f.branchNameOrCode), span: 3 },
  ])}
  ${row([
    { label: "شماره حساب" },
    { html: displayValue(f.accountNumber), span: 7 },
  ])}
  ${sectionTitle("تماس و داخلی")}
  ${row([
    { label: "نام و نام خانوادگی" },
    { html: displayValue(f.financialContactFullName), span: 3 },
    { label: "ایمیل" },
    { html: displayValue(f.financialContactEmail), span: 3 },
  ])}
  ${row([
    { label: "شماره تماس" },
    { html: displayValue(f.financialContactPhone), short: true },
    { label: "دپارتمان مرچنت" },
    { html: displayValue(f.merchantDepartment), span: 5 },
  ])}
  ${row([
    { label: "نام کارشناس فروش" },
    { html: displayValue(f.salesExpertName), span: 3, wrap: true },
    { label: "امتیاز مارکتینگ" },
    { html: displayValue(f.marketingScore), short: true, span: 3 },
  ])}
  ${row([
    { label: "توضیحات قرارداد" },
    { html: displayValue(f.contractNotes || "—"), span: 7, wrap: true },
  ])}
  ${row([
    { label: "جمع‌بندی و پیشنهاد مدیر دپارتمان" },
    { html: displayValue(f.managerDepartmentSummary), span: 7, wrap: true },
  ])}`;

  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(record.title)} — MD-FR-02</title>
<style>
${buildFontFace(assets)}
html, body { font-family: "YekanBakh", Tahoma, sans-serif; }
${registrationFormPdfCss}
</style>
</head>
<body>
<div class="pdf-page">
  <img class="pdf-logo" src="${assets.logoUrl}" alt="" />
  <table class="form-table">${tableBody}</table>
  <div class="pdf-footer">کد مدرک: MD-FR-02-V02</div>
</div>
</body>
</html>`;
}

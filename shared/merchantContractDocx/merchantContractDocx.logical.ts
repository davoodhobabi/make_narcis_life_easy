import { formatContractPercent } from "@shared/contractPercentFormat/contractPercentFormat.logical";
import { formatStoredDate } from "@shared/jalaaliDate/jalaaliDate.logical";
import { formatShebaForDisplay } from "@shared/keepa/shebaInquiry.logical";
import type { MerchantRecord } from "../merchantRegistration.type";
import type { MerchantContractTemplateData } from "./merchantContractDocx.type";

const NATURAL_START = "___KEEPA_NATURAL_START___";
const NATURAL_END = "___KEEPA_NATURAL_END___";
const LEGAL_START = "___KEEPA_LEGAL_START___";
const LEGAL_END = "___KEEPA_LEGAL_END___";

function display(value: string, fallback = "—"): string {
  const trimmed = value.trim();
  return trimmed || fallback;
}

function formatCoverPartyName(personName: string, storeOrBrand: string): string {
  const person = personName.trim();
  const store = storeOrBrand.trim();
  if (person && store) {
    return `${person} (${store})`;
  }
  return person || store || "—";
}

const LRE = "\u202A";
const PDF = "\u202C";

function formatContractDocxDate(value: string, fallback: string): string {
  const formatted = formatStoredDate(value).trim() || display(value, fallback);
  if (!formatted || formatted.includes("...")) {
    return formatted;
  }
  return `${LRE}${formatted}${PDF}`;
}

function formatContractDocxLtr(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "—";
  return `${LRE}${trimmed}${PDF}`;
}

export function buildMerchantContractTemplateData(record: MerchantRecord): MerchantContractTemplateData {
  const f = record.form;
  const isNatural = f.legalEntityType === "natural";
  const partyName = display(f.personOrCompanyName || record.title);
  const storeName = display(f.storeOrBrand || f.personOrCompanyName || record.title);
  const address = display(f.postalAddress || f.storeAddress);
  const contractPercentRaw = display(f.contractPercent);
  const contractPercentFormatted = formatContractPercent(contractPercentRaw);

  return {
    coverPartyName: formatCoverPartyName(f.personOrCompanyName || record.title, f.storeOrBrand),
    partyShortName: partyName,
    contractNumber: display(f.contractNumber),
    contractDate: formatContractDocxDate(f.contractDate, ".../.../...."),
    contractSignDate: formatContractDocxDate(f.contractDate, ".../.../...."),
    contractEndDate: formatContractDocxDate(f.contractEndDate, "1405/12/29"),
    personName: partyName,
    nationalId: display(f.nationalId),
    fatherName: display(f.fatherName),
    storeOrBrand: storeName,
    storeAddress: address,
    storeWebsite: formatContractDocxLtr(f.storeWebsite || f.webSiteAddress),
    postalCode: display(f.postalCode),
    phonePrimary: display(f.phonePrimary),
    storeEmail: display(f.storeEmail),
    companyName: partyName,
    companyRegistration: display(f.companyRegistration),
    companyNationalId: display(f.nationalId),
    companyEconomicCode: display(f.companyEconomicCode),
    representativeName: display(f.representativeName || f.ceoName),
    representativeRole1: "مدیرعامل",
    ceoName: display(f.ceoName),
    representativeRole2: "رئیس هیئت مدیره",
    gazetteNumber: display(f.gazetteNumber),
    gazetteDate: formatContractDocxDate(f.contractDate, ".../.../...."),
    companyAddress: address,
    companyPostalCode: display(f.postalCode),
    companyPhone: display(f.phonePrimary || f.representativePhone),
    companyEmail: display(f.storeEmail || f.financialContactEmail),
    settlementDays: display(f.repaymentPeriod),
    purchaseTimeRange: display(f.purchaseTimeRange),
    contractPercentLabel:
      contractPercentFormatted.words === "—"
        ? "—"
        : `${contractPercentFormatted.words} (${contractPercentFormatted.digits})`,
    sheba: formatContractDocxLtr(formatShebaForDisplay(f.sheba, "")),
    bankName: display(f.bankName),
    accountHolderName: display(f.accountHolderName),
    _isNatural: isNatural ? "1" : "0",
  };
}

function stripXmlSection(xml: string, startMarker: string, endMarker: string): string {
  const start = xml.indexOf(startMarker);
  const end = xml.indexOf(endMarker);
  if (start === -1 || end === -1 || end < start) {
    return xml;
  }

  return xml.slice(0, start) + xml.slice(end + endMarker.length);
}

export function applyMerchantContractTemplate(xml: string, data: MerchantContractTemplateData): string {
  let result = xml;
  const isNatural = data._isNatural === "1";

  if (isNatural) {
    result = stripXmlSection(result, LEGAL_START, LEGAL_END);
  } else {
    result = stripXmlSection(result, NATURAL_START, NATURAL_END);
  }

  for (const marker of [NATURAL_START, NATURAL_END, LEGAL_START, LEGAL_END]) {
    result = result.replaceAll(marker, "");
  }

  const keys = Object.keys(data)
    .filter((key) => !key.startsWith("_"))
    .sort((a, b) => b.length - a.length);

  for (const key of keys) {
    result = result.replaceAll(`{${key}}`, escapeXmlText(data[key] ?? ""));
  }

  return result;
}

function escapeXmlText(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

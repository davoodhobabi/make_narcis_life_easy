#!/usr/bin/env python3
import json
import re
import sys
import zipfile
from pathlib import Path

def resolve_template() -> Path:
    script_dir = Path(__file__).resolve().parent
    candidates = [
        script_dir.parent / "assets" / "merchant-contract" / "template.docx",
        script_dir.parent.parent / "assets" / "merchant-contract" / "template.docx",
        Path.cwd() / "assets" / "merchant-contract" / "template.docx",
        Path.cwd() / "dist-electron" / "assets" / "merchant-contract" / "template.docx",
    ]
    for candidate in candidates:
        if candidate.is_file():
            return candidate
    raise FileNotFoundError(
        "template.docx not found. Run: python3 scripts/prepare-merchant-contract-template.py"
    )

NATURAL_START = "___KEEPA_NATURAL_START___"
NATURAL_END = "___KEEPA_NATURAL_END___"
LEGAL_START = "___KEEPA_LEGAL_START___"
LEGAL_END = "___KEEPA_LEGAL_END___"

XML_PARTS = [
    "word/document.xml",
    "word/header1.xml",
    "word/header2.xml",
    "word/header3.xml",
    "word/header4.xml",
    "word/footer1.xml",
    "word/footer2.xml",
    "word/footer3.xml",
    "word/footer4.xml",
]


def display(value: str, fallback: str = "—") -> str:
    trimmed = (value or "").strip()
    return trimmed if trimmed else fallback


def format_cover_party_name(person_name: str, store_or_brand: str) -> str:
    person = (person_name or "").strip()
    store = (store_or_brand or "").strip()
    if person and store:
        return f"{person} ({store})"
    return person or store or "—"


LRE = "\u202A"
PDF = "\u202C"


def format_stored_date(value: str) -> str:
    trimmed = display(value, "")
    if not trimmed:
        return ""
    normalized = (
        trimmed.replace("۰", "0")
        .replace("۱", "1")
        .replace("۲", "2")
        .replace("۳", "3")
        .replace("۴", "4")
        .replace("۵", "5")
        .replace("۶", "6")
        .replace("۷", "7")
        .replace("۸", "8")
        .replace("۹", "9")
        .replace("-", "/")
    )
    if re.fullmatch(r"\d{4}/\d{1,2}/\d{1,2}", normalized):
        parts = normalized.split("/")
        return f"{parts[0]}/{parts[1].zfill(2)}/{parts[2].zfill(2)}"
    match = re.fullmatch(r"(\d{4})-(\d{2})-(\d{2})", normalized)
    if match:
        return f"{match.group(1)}/{match.group(2)}/{match.group(3)}"
    # Accept DD/MM/YYYY and normalize to YYYY/MM/DD
    reversed_match = re.fullmatch(r"(\d{1,2})/(\d{1,2})/(\d{4})", normalized)
    if reversed_match:
        day, month, year = reversed_match.groups()
        return f"{year}/{month.zfill(2)}/{day.zfill(2)}"
    return trimmed


def format_contract_docx_date(value: str, fallback: str) -> str:
    formatted = format_stored_date(value) or display(value, fallback)
    if not formatted or "..." in formatted:
        return formatted
    return f"{LRE}{formatted}{PDF}"


def format_sheba_for_display(value: str, fallback: str = "—") -> str:
    trimmed = (value or "").strip()
    if not trimmed:
        return fallback
    if trimmed.upper().startswith("IR"):
        return "IR" + trimmed[2:]
    return "IR" + trimmed


def format_contract_docx_ltr(value: str) -> str:
    trimmed = (value or "").strip()
    if not trimmed:
        return "—"
    return f"{LRE}{trimmed}{PDF}"


def digits_fa_to_en(value: str) -> str:
    return value.translate(str.maketrans("۰۱۲۳۴۵۶۷۸۹", "0123456789"))


def digits_en_to_fa(value: str) -> str:
    return value.translate(str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹"))


def number_to_words_persian(n: int) -> str:
    if n == 0:
        return "صفر"
    if n < 0:
        return number_to_words_persian(-n)

    ones = ["", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه"]
    teens = ["ده", "یازده", "دوازده", "سیزده", "چهارده", "پانزده", "شانزده", "هفده", "هجده", "نوزده"]
    tens = ["", "", "بیست", "سی", "چهل", "پنجاه", "شصت", "هفتاد", "هشتاد", "نود"]
    hundreds = ["", "یکصد", "دویست", "سیصد", "چهارصد", "پانصد", "ششصد", "هفتصد", "هشتصد", "نهصد"]

    if n < 10:
        return ones[n]
    if n < 20:
        return teens[n - 10]
    if n < 100:
        ten, one = divmod(n, 10)
        return tens[ten] + (" و " + ones[one] if one else "")
    if n < 1000:
        hundred, rest = divmod(n, 100)
        part = hundreds[hundred]
        if rest:
            part += " و " + number_to_words_persian(rest)
        return part

    thousand, rest = divmod(n, 1000)
    part = number_to_words_persian(thousand) + " هزار"
    if rest:
        part += " و " + number_to_words_persian(rest)
    return part


FRACTION_UNITS = ("", "دهم", "صدم", "هزارم")


def decimal_fraction_to_words(normalized: str) -> str | None:
    if "." not in normalized:
        return None

    whole_part, fraction_part = normalized.split(".", 1)
    if not whole_part.isdigit() or not fraction_part.isdigit():
        return None

    significant_fraction = fraction_part.rstrip("0")
    if not significant_fraction:
        return number_to_words_persian(int(whole_part))

    denominator_index = len(significant_fraction)
    if denominator_index >= len(FRACTION_UNITS):
        return None

    fraction_unit = FRACTION_UNITS[denominator_index]
    numerator = int(significant_fraction)
    fraction_words = f"{number_to_words_persian(numerator)} {fraction_unit}"

    whole = int(whole_part)
    if whole == 0:
        return fraction_words

    return f"{number_to_words_persian(whole)} و {fraction_words}"


def format_contract_percent(raw: str) -> tuple[str, str]:
    trimmed = (raw or "").strip()
    if not trimmed or trimmed == "—":
        return "—", "—"

    normalized = digits_fa_to_en(trimmed).replace(",", ".")
    digits = digits_en_to_fa(normalized)

    if not re.fullmatch(r"\d+(\.\d+)?", normalized):
        return trimmed, digits

    if "." not in normalized:
        return number_to_words_persian(int(normalized)), digits

    words = decimal_fraction_to_words(normalized)
    if words:
        return words, digits

    return digits, digits


def build_template_data(record: dict) -> dict[str, str]:
    form = record.get("form", {})
    is_natural = form.get("legalEntityType") == "natural"
    party_name = display(form.get("personOrCompanyName") or record.get("title", ""))
    store_name = display(form.get("storeOrBrand") or form.get("personOrCompanyName") or record.get("title", ""))
    address = display(form.get("postalAddress") or form.get("storeAddress", ""))
    website = form.get("storeWebsite") or form.get("webSiteAddress", "")
    contract_percent_raw = display(form.get("contractPercent", ""))
    contract_percent_words, contract_percent_digits = format_contract_percent(contract_percent_raw)

    return {
        "coverPartyName": format_cover_party_name(
            form.get("personOrCompanyName") or record.get("title", ""),
            form.get("storeOrBrand", ""),
        ),
        "partyShortName": party_name,
        "contractNumber": display(form.get("contractNumber", "")),
        "contractDate": format_contract_docx_date(form.get("contractDate", ""), ".../.../...."),
        "contractSignDate": format_contract_docx_date(form.get("contractDate", ""), ".../.../...."),
        "contractEndDate": format_contract_docx_date(form.get("contractEndDate", ""), "1405/12/29"),
        "personName": party_name,
        "nationalId": display(form.get("nationalId", "")),
        "fatherName": display(form.get("fatherName", "")),
        "storeOrBrand": store_name,
        "storeAddress": address,
        "storeWebsite": format_contract_docx_ltr(website),
        "postalCode": display(form.get("postalCode", "")),
        "phonePrimary": display(form.get("phonePrimary", "")),
        "storeEmail": display(form.get("storeEmail", "")),
        "companyName": party_name,
        "companyRegistration": display(form.get("companyRegistration", "")),
        "companyNationalId": display(form.get("nationalId", "")),
        "companyEconomicCode": display(form.get("companyEconomicCode", "")),
        "representativeName": display(form.get("representativeName") or form.get("ceoName", "")),
        "representativeRole1": "مدیرعامل",
        "ceoName": display(form.get("ceoName", "")),
        "representativeRole2": "رئیس هیئت مدیره",
        "gazetteNumber": display(form.get("gazetteNumber", "")),
        "gazetteDate": format_contract_docx_date(form.get("contractDate", ""), ".../.../...."),
        "companyAddress": address,
        "companyPostalCode": display(form.get("postalCode", "")),
        "companyPhone": display(form.get("phonePrimary") or form.get("representativePhone", "")),
        "companyEmail": display(form.get("storeEmail") or form.get("financialContactEmail", "")),
        "settlementDays": display(form.get("repaymentPeriod", "")),
        "purchaseTimeRange": display(form.get("purchaseTimeRange", "")),
        "contractPercentLabel": (
            "—"
            if contract_percent_words == "—"
            else f"{contract_percent_words} ({contract_percent_digits})"
        ),
        "sheba": format_contract_docx_ltr(format_sheba_for_display(form.get("sheba", ""), "")),
        "bankName": display(form.get("bankName", "")),
        "accountHolderName": display(form.get("accountHolderName", "")),
        "_isNatural": "1" if is_natural else "0",
    }


def escape_xml(value: str) -> str:
    return (
        value.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
        .replace("'", "&apos;")
    )


def strip_section(xml: str, start_marker: str, end_marker: str) -> str:
    start = xml.find(start_marker)
    end = xml.find(end_marker)
    if start == -1 or end == -1 or end < start:
        return xml

    return xml[:start] + xml[end + len(end_marker) :]


def apply_template(xml: str, data: dict[str, str]) -> str:
    result = xml
    is_natural = data.get("_isNatural") == "1"

    if is_natural:
        result = strip_section(result, LEGAL_START, LEGAL_END)
    else:
        result = strip_section(result, NATURAL_START, NATURAL_END)

    for marker in (NATURAL_START, NATURAL_END, LEGAL_START, LEGAL_END):
        result = result.replace(marker, "")

    keys = sorted(
        (key for key in data if not key.startswith("_")),
        key=len,
        reverse=True,
    )
    for key in keys:
        result = result.replace(f"{{{key}}}", escape_xml(data[key]))

    return result


def generate_docx(record: dict) -> bytes:
    import io

    template = resolve_template()
    data = build_template_data(record)
    buffer = io.BytesIO()

    with zipfile.ZipFile(template, "r") as zin:
        with zipfile.ZipFile(buffer, "w") as zout:
            for item in zin.infolist():
                content = zin.read(item.filename)
                if item.filename == "word/document.xml":
                    xml = content.decode("utf-8")
                    content = apply_template(xml, data).encode("utf-8")
                out_info = zipfile.ZipInfo(
                    filename=item.filename,
                    date_time=item.date_time,
                )
                out_info.compress_type = item.compress_type
                out_info.external_attr = item.external_attr
                out_info.internal_attr = item.internal_attr
                out_info.create_system = item.create_system
                out_info.create_version = item.create_version
                out_info.extract_version = item.extract_version
                out_info.flag_bits = item.flag_bits
                zout.writestr(out_info, content, compress_type=item.compress_type)

    return buffer.getvalue()


def main() -> None:
    record = json.loads(sys.stdin.read())
    sys.stdout.buffer.write(generate_docx(record))


if __name__ == "__main__":
    main()

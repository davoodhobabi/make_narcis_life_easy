#!/usr/bin/env python3
import re
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "14041111-MC- فرمت قرارداد پذیرنده - Copy.docx"
OUT_DIR = ROOT / "assets" / "merchant-contract"
TEMPLATE = OUT_DIR / "template.docx"

NATURAL_START = "___KEEPA_NATURAL_START___"
NATURAL_END = "___KEEPA_NATURAL_END___"
LEGAL_START = "___KEEPA_LEGAL_START___"
LEGAL_END = "___KEEPA_LEGAL_END___"

TEXT_REPLACEMENTS = [
    (
        "...............................................................",
        "{coverPartyName}",
    ),
    (
        " آقا/خانم/.......................، ",
        " آقا/خانم/{personName}، ",
    ),
    (
        "با کد ملی ...................................... فرزند ....................... موسس و مالک فروشگاه ......................... به نشانی: .....................................................................، کدپستی: ...................................... تلفن: ...................................... و آدرس ایمیل ...........................................................................",
        "با کد ملی {nationalId} فرزند {fatherName} موسس و مالک فروشگاه {storeOrBrand} به نشانی: {storeAddress}، کدپستی: {postalCode} تلفن: {phonePrimary} و آدرس ایمیل {storeEmail}",
    ),
    (
        "شانزدهم ماه شمسی قبل لغایت پانزدهم ماه جاری",
        "{purchaseTimeRange}",
    ),
]

CONTEXT_REPLACEMENTS: list[tuple[re.Pattern[str], str]] = [
    (
        re.compile(r"پایا و \.{10,} و در تاریخ \.\.\./\.\.\./\.\.\.+ \("),
        "پایا و {partyShortName} و در تاریخ {contractSignDate} (",
    ),
    (
        re.compile(r"<w:t>شرکت \.{10,}،</w:t>"),
        "<w:t>شرکت {companyName}،</w:t>",
    ),
    (
        re.compile(r"(<w:t[^>]*>) به شماره ثبت \.{10,}(</w:t>)"),
        r"\1 به شماره ثبت {companyRegistration}\2",
    ),
    (
        re.compile(r"(<w:t[^>]*>) شناسه ملی \.{10,} (</w:t>)"),
        r"\1 شناسه ملی {companyNationalId} \2",
    ),
    (
        re.compile(r"(<w:t[^>]*>)و کد اقتصادی \.{10,} (</w:t>)"),
        r"\1و کد اقتصادی {companyEconomicCode} \2",
    ),
    (
        re.compile(
            r"به نمایندگی \.{10,} به سمت \.{10,} و \.{10,} به سمت \.{10,}"
        ),
        "به نمایندگی {representativeName} به سمت {representativeRole1} و {ceoName} به سمت {representativeRole2}",
    ),
    (
        re.compile(r"روزنامه رسمی شماره \.{10,} مورخ \.\.\./\.\.\./\.\.\.+"),
        "روزنامه رسمی شماره {gazetteNumber} مورخ {gazetteDate}",
    ),
    (
        re.compile(r"به نشانی: \.{10,} کدپستی"),
        "به نشانی: {companyAddress} کدپستی",
    ),
    (
        re.compile(r"کدپستی \.{10,}، تلفن: \.{10,}"),
        "کدپستی {companyPostalCode}، تلفن: {companyPhone}",
    ),
    (
        re.compile(r"و آدرس ایمیل: \.{10,} كه"),
        "و آدرس ایمیل: {companyEmail} كه",
    ),
    (
        re.compile(r"<w:t>نشانی \.{10,}</w:t>"),
        "<w:t>نشانی {storeWebsite}</w:t>",
    ),
    (
        re.compile(r"(سر رسید تسویه/اقساط[\s\S]*?<w:t[^>]*>)\.{10,}(</w:t>)"),
        r"\g<1>{settlementDays}\2",
    ),
    (
        re.compile(
            r"(<w:t>سررسید تسویه</w:t></w:r>[\s\S]*?<w:t[^>]*>)\.{10,}(</w:t>)"
        ),
        r"\g<1>{settlementDays}\2",
    ),
    (
        re.compile(
            r"(<w:t[^>]*>[^<]*به شماره شبای </w:t></w:r>[\s\S]*?<w:t[^>]*>)\.{10,}(</w:t>)"
        ),
        r"\g<1>{sheba}\2",
    ),
    (
        re.compile(
            r"(<w:t[^>]*>نزد بانک </w:t></w:r>[\s\S]*?<w:t[^>]*>)\.{10,}(</w:t>)"
        ),
        r"\g<1>{bankName}\2",
    ),
    (
        re.compile(
            r"(<w:t[^>]*> به نام </w:t></w:r>[\s\S]*?<w:t[^>]*>)\.{10,}(</w:t>)"
        ),
        r"\g<1>{accountHolderName}\2",
    ),
    (
        re.compile(
            r"(<w:r[^>]*>"
            r"<w:rPr>[\s\S]*?<w:highlight w:val=\"yellow\"/>[\s\S]*?</w:rPr>"
            r"<w:t>)\.{10}(</w:t></w:r>)"
            r"<w:r[^>]*>[\s\S]*?<w:t[^>]*> </w:t></w:r>"
            r"<w:r[^>]*>"
            r"<w:rPr>[\s\S]*?<w:highlight w:val=\"yellow\"/>[\s\S]*?</w:rPr>"
            r"<w:t>\(\.{10,12}\)</w:t></w:r>"
        ),
        r"\1{contractPercentLabel}\2",
    ),
]

CONTRACT_NUMBER_PATTERN = re.compile(
    r"<w:t[^>]*>-MC-\s*</w:t>"
)

DATE_PATTERN = re.compile(r"<w:t>\.\.\./\.\.\./\.\.\.+</w:t>")
CONTRACT_END_DATE_PATTERN = re.compile(r"<w:t>29/12/1405</w:t>")

EXPECTED_PLACEHOLDERS = {
    "coverPartyName",
    "partyShortName",
    "contractSignDate",
    "personName",
    "nationalId",
    "fatherName",
    "storeOrBrand",
    "storeAddress",
    "storeWebsite",
    "postalCode",
    "phonePrimary",
    "storeEmail",
    "companyName",
    "companyRegistration",
    "companyNationalId",
    "companyEconomicCode",
    "representativeName",
    "representativeRole1",
    "ceoName",
    "representativeRole2",
    "gazetteNumber",
    "gazetteDate",
    "companyAddress",
    "companyPostalCode",
    "companyPhone",
    "companyEmail",
    "settlementDays",
    "sheba",
    "bankName",
    "accountHolderName",
    "purchaseTimeRange",
    "contractPercentLabel",
    "contractNumber",
    "contractDate",
    "contractEndDate",
}


def paragraph_start(xml: str, index: int) -> int:
    for needle in ("<w:p ", "<w:p>"):
        pos = xml.rfind(needle, 0, index)
        if pos != -1:
            return pos
    return index


def paragraph_end(xml: str, para_start: int) -> int:
    end = xml.find("</w:p>", para_start)
    if end == -1:
        return -1
    return end + len("</w:p>")


def replace_legal_section_number_prefix(xml: str) -> str:
    replacements = [
        ('<w:t xml:space="preserve">1.2 </w:t>', '<w:t xml:space="preserve">۱.۲ </w:t>'),
        ('<w:t>1.2 </w:t>', '<w:t>۱.۲ </w:t>'),
    ]
    for old, new in replacements:
        if old in xml:
            return xml.replace(old, new, 1)
    return xml


def find_legal_section_anchor(xml: str) -> int:
    start = 0
    while True:
        idx = xml.find("۱.۲", start)
        if idx == -1:
            return -1
        chunk = xml[idx : idx + 400]
        if "شرکت" in chunk and "آقا/خانم" not in chunk:
            return paragraph_start(xml, idx)
        start = idx + 1


def find_natural_section_anchor(xml: str) -> int:
    aqa = xml.find(" آقا/خانم/")
    if aqa == -1:
        return -1
    return paragraph_start(xml, aqa)


def prepare_xml(xml: str) -> str:
    xml = replace_legal_section_number_prefix(xml)
    natural_para = find_natural_section_anchor(xml)
    legal_para = find_legal_section_anchor(xml)

    if natural_para != -1:
        xml = xml[:natural_para] + NATURAL_START + xml[natural_para:]
        if legal_para != -1 and legal_para >= natural_para:
            legal_para += len(NATURAL_START)

    if natural_para != -1:
        natural_end = paragraph_end(xml, natural_para + len(NATURAL_START))
        if natural_end != -1:
            xml = xml[:natural_end] + NATURAL_END + xml[natural_end:]
            if legal_para != -1 and legal_para >= natural_end:
                legal_para += len(NATURAL_END)

    if legal_para != -1:
        xml = xml[:legal_para] + LEGAL_START + xml[legal_para:]

    if legal_para != -1:
        legal_end = paragraph_end(xml, legal_para + len(LEGAL_START))
        if legal_end != -1:
            xml = xml[:legal_end] + LEGAL_END + xml[legal_end:]

    for old, new in TEXT_REPLACEMENTS:
        if old in xml:
            xml = xml.replace(old, new, 1)

    for pattern, replacement in CONTEXT_REPLACEMENTS:
        xml = pattern.sub(replacement, xml, count=1)

    xml = CONTRACT_NUMBER_PATTERN.sub("<w:t>{contractNumber}</w:t>", xml, count=1)
    xml = DATE_PATTERN.sub("<w:t>{contractDate}</w:t>", xml, count=1)
    xml = CONTRACT_END_DATE_PATTERN.sub("<w:t>{contractEndDate}</w:t>", xml, count=1)

    return xml


def verify_template(xml: str) -> list[str]:
    issues: list[str] = []
    text = re.sub(r"<[^>]+>", "", xml)
    dot_matches = list(re.finditer(r"\.{4,}", text))
    if dot_matches:
        issues.append(f"{len(dot_matches)} dot placeholder sequence(s) remain")
        for match in dot_matches[:5]:
            ctx = text[max(0, match.start() - 40) : match.end() + 30]
            issues.append(f"  - {' '.join(ctx.split())}")

    date_matches = list(re.finditer(r"\.\.\./\.\.\./\.+", text))
    if date_matches:
        issues.append(f"{len(date_matches)} date placeholder sequence(s) remain")

    placeholders = set(re.findall(r"\{(\w+)\}", xml))
    missing = sorted(EXPECTED_PLACEHOLDERS - placeholders)
    if missing:
        issues.append(f"missing placeholders: {', '.join(missing)}")

    for match in re.finditer(r"</w:p>([^<\s][^<]*)", xml):
        orphan = match.group(1)
        if "KEEPA" in orphan:
            continue
        issues.append(f"raw text outside paragraph: {orphan[:40]!r}")

    open_p = len(re.findall(r"<w:p[\s>]", xml))
    close_p = xml.count("</w:p>")
    if open_p != close_p:
        issues.append(f"w:p imbalance: {open_p} open vs {close_p} close")

    return issues


def main() -> None:
    if not SOURCE.exists():
        raise SystemExit(f"Source docx not found: {SOURCE}")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    shutil.copy2(SOURCE, TEMPLATE)

    with zipfile.ZipFile(TEMPLATE, "r") as zin:
        entries = {name: zin.read(name) for name in zin.namelist()}

    prepared = prepare_xml(entries["word/document.xml"].decode("utf-8"))
    issues = verify_template(prepared)
    if issues:
        raise SystemExit("Template preparation incomplete:\n" + "\n".join(issues))

    entries["word/document.xml"] = prepared.encode("utf-8")

    tmp = TEMPLATE.with_suffix(".tmp.docx")
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
        for name, data in entries.items():
            zout.writestr(name, data)

    tmp.replace(TEMPLATE)
    print(f"Prepared template: {TEMPLATE}")


if __name__ == "__main__":
    main()

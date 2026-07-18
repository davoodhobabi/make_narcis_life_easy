import type { JalaliDate } from "./jalaaliDate.type";

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

const JALAALI_BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178,
];

export const PERSIAN_MONTH_NAMES = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
] as const;

export const PERSIAN_WEEKDAY_NAMES = ["ش", "ی", "د", "س", "چ", "پ", "ج"] as const;

export function toAsciiDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (char) => String(PERSIAN_DIGITS.indexOf(char)))
    .replace(/[٠-٩]/g, (char) => String(ARABIC_DIGITS.indexOf(char)));
}

export function toJalaali(year: number, month: number, day: number): JalaliDate {
  const gDaysInMonth = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let gy2 = year - 1600;
  const gm2 = month - 1;
  const gd2 = day - 1;
  let gDayNo =
    365 * gy2 +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400);
  gDayNo += gDaysInMonth[gm2] + gd2;
  if (gm2 > 1 && ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0)) {
    gDayNo += 1;
  }

  let jDayNo = gDayNo - 79;
  const jNp = Math.floor(jDayNo / 12053);
  jDayNo %= 12053;
  let jy = 979 + 33 * jNp + 4 * Math.floor(jDayNo / 1461);
  jDayNo %= 1461;
  if (jDayNo >= 366) {
    jy += Math.floor((jDayNo - 1) / 365);
    jDayNo = (jDayNo - 1) % 365;
  }

  let jm: number;
  let jd: number;
  if (jDayNo < 186) {
    jm = 1 + Math.floor(jDayNo / 31);
    jd = 1 + (jDayNo % 31);
  } else {
    jm = 7 + Math.floor((jDayNo - 186) / 30);
    jd = 1 + ((jDayNo - 186) % 30);
  }

  return { year: jy, month: jm, day: jd };
}

export function jalaliKey(date: JalaliDate): number {
  return date.year * 10000 + date.month * 100 + date.day;
}

export function formatJalali(date: JalaliDate): string {
  const y = String(date.year);
  const m = String(date.month).padStart(2, "0");
  const d = String(date.day).padStart(2, "0");
  return `${y}/${m}/${d}`;
}

export function parseJalaliInput(value: string): JalaliDate | null {
  const normalized = toAsciiDigits(value.trim()).replace(/-/g, "/");
  const match = /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(normalized);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1300 || year > 1600) {
    return null;
  }

  if (day > jalaliDaysInMonth(year, month)) {
    return null;
  }

  return { year, month, day };
}

export function isoToJalali(iso: string): JalaliDate | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return toJalaali(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

export function isoDateOnlyToJalali(value: string): JalaliDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(toAsciiDigits(value.trim()));
  if (!match) return null;
  return toJalaali(Number(match[1]), Number(match[2]), Number(match[3]));
}

export function merchantRecordJalaliKey(record: { createdAt: string }): number | null {
  const jalali = isoToJalali(record.createdAt);
  return jalali ? jalaliKey(jalali) : null;
}

function div(a: number, b: number): number {
  return Math.floor(a / b);
}

function mod(a: number, b: number): number {
  return a - div(a, b) * b;
}

function jalCal(
  jy: number,
  withoutLeap = false,
): { leap: number; gy: number; march: number } | { gy: number; march: number } {
  const bl = JALAALI_BREAKS.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = JALAALI_BREAKS[0] ?? 0;
  let jm = 0;
  let jump = 0;
  let leap = 0;
  let leapG = 0;
  let march = 0;
  let n = 0;

  if (jy < jp || jy >= (JALAALI_BREAKS[bl - 1] ?? 0)) {
    throw new Error(`Invalid Jalaali year ${jy}`);
  }

  for (let i = 1; i < bl; i += 1) {
    jm = JALAALI_BREAKS[i] ?? 0;
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }

  n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) {
    leapJ += 1;
  }

  leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  march = 20 + leapJ - leapG;

  if (withoutLeap) {
    return { gy, march };
  }

  if (jump - n < 6) {
    n = n - jump + div(jump + 4, 33) * 33;
  }

  leap = mod(mod(n + 1, 33) - 1, 33);
  if (leap === -1) {
    leap = 4;
  }

  return { leap, gy, march };
}

function g2d(gy: number, gm: number, gd: number): number {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function d2g(jdn: number): { gy: number; gm: number; gd: number } {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

function j2d(jy: number, jm: number, jd: number): number {
  const r = jalCal(jy, true) as { gy: number; march: number };
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

function toGregorian(jy: number, jm: number, jd: number): { year: number; month: number; day: number } {
  const g = d2g(j2d(jy, jm, jd));
  return { year: g.gy, month: g.gm, day: g.gd };
}

export function jalaliDaysInMonth(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  const r = jalCal(jy) as { leap: number; gy: number; march: number };
  return r.leap === 0 ? 30 : 29;
}

export function parseStoredDate(value: string): JalaliDate | null {
  return parseJalaliInput(value) ?? isoDateOnlyToJalali(value);
}

export function formatStoredDate(value: string): string {
  const parsed = parseStoredDate(value);
  if (parsed) return formatJalali(parsed);
  return value.trim();
}

export function jalaliInputToGregorianIso(value: string): string {
  const v = toAsciiDigits(value.trim());
  if (!v) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  const jalali = parseJalaliInput(v);
  if (!jalali) return "";
  const g = toGregorian(jalali.year, jalali.month, jalali.day);
  const m = String(g.month).padStart(2, "0");
  const d = String(g.day).padStart(2, "0");
  return `${g.year}-${m}-${d}`;
}

export function todayJalali(): JalaliDate {
  const now = new Date();
  return toJalaali(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function jalaliWeekdayColumn(jy: number, jm: number, jd: number): number {
  const g = toGregorian(jy, jm, jd);
  const date = new Date(g.year, g.month - 1, g.day);
  return (date.getDay() + 1) % 7;
}

export function isSameJalaliDate(a: JalaliDate, b: JalaliDate): boolean {
  return a.year === b.year && a.month === b.month && a.day === b.day;
}

export type JalaliCalendarCell = { day: number | null };

export function buildJalaliMonthGrid(year: number, month: number): JalaliCalendarCell[] {
  const length = jalaliDaysInMonth(year, month);
  const startCol = jalaliWeekdayColumn(year, month, 1);
  const cells: JalaliCalendarCell[] = [];
  for (let i = 0; i < startCol; i += 1) {
    cells.push({ day: null });
  }
  for (let day = 1; day <= length; day += 1) {
    cells.push({ day });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ day: null });
  }
  return cells;
}

export function shiftJalaliMonth(year: number, month: number, delta: number): JalaliDate {
  let y = year;
  let m = month + delta;
  while (m < 1) {
    m += 12;
    y -= 1;
  }
  while (m > 12) {
    m -= 12;
    y += 1;
  }
  return { year: y, month: m, day: 1 };
}

const JALALI_YEAR_MIN = 1300;
const JALALI_YEAR_MAX = 1600;

export function shiftJalaliYear(year: number, delta: number): number {
  const next = year + delta;
  if (next < JALALI_YEAR_MIN) return JALALI_YEAR_MIN;
  if (next > JALALI_YEAR_MAX) return JALALI_YEAR_MAX;
  return next;
}

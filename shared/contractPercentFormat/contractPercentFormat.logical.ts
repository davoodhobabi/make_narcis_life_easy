import { digitsEnToFa, digitsFaToEn, numberToWords } from "@persian-tools/persian-tools";
import type { ContractPercentFormatted } from "./contractPercentFormat.type";

const FRACTION_UNITS = ["", "دهم", "صدم", "هزارم"] as const;

function toWords(value: number): string {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error("unsupported number");
  }
  return numberToWords(value);
}

function normalizePercentValue(raw: string): string {
  return digitsFaToEn(raw.trim()).replace(",", ".");
}

function decimalFractionToWords(normalized: string): string | null {
  const match = /^(\d+)\.(\d+)$/.exec(normalized);
  if (!match) {
    return null;
  }

  const wholePart = Number(match[1]);
  const significantFraction = match[2].replace(/0+$/, "");
  if (!significantFraction) {
    return toWords(wholePart);
  }

  const denominatorIndex = significantFraction.length;
  const fractionUnit = FRACTION_UNITS[denominatorIndex];
  if (!fractionUnit) {
    return null;
  }

  const numerator = Number(significantFraction);
  const fractionWords = `${toWords(numerator)} ${fractionUnit}`;

  if (wholePart === 0) {
    return fractionWords;
  }

  return `${toWords(wholePart)} و ${fractionWords}`;
}

export function formatContractPercent(raw: string): ContractPercentFormatted {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "—") {
    return { words: "—", digits: "—" };
  }

  const normalized = normalizePercentValue(trimmed);
  const digits = digitsEnToFa(normalized) ?? normalized;

  if (!/^\d+(\.\d+)?$/.test(normalized)) {
    return { words: trimmed, digits };
  }

  try {
    if (!normalized.includes(".")) {
      return { words: toWords(Number(normalized)), digits };
    }

    const words = decimalFractionToWords(normalized);
    if (words) {
      return { words, digits };
    }
  } catch {
    return { words: digits, digits };
  }

  return { words: digits, digits };
}

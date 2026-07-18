export function fieldClass(invalid?: boolean): string {
  return invalid ? "mw-field mw-fieldInvalid" : "mw-field";
}

export function labelClass(invalid?: boolean): string {
  return invalid ? "mw-label mw-labelInvalid" : "mw-label";
}

export const INPUT_LTR_CLASS = "mw-inputLtr";

export function inputClass(invalid?: boolean): string {
  return invalid ? "mw-input mw-inputInvalid" : "mw-input";
}

export function inputLtrClass(invalid?: boolean): string {
  const base = invalid ? "mw-input mw-inputInvalid" : "mw-input";
  return `${base} ${INPUT_LTR_CLASS}`;
}

export function selectClass(invalid?: boolean): string {
  return invalid ? "mw-select mw-inputInvalid" : "mw-select";
}

export function selectLtrClass(invalid?: boolean): string {
  const base = invalid ? "mw-select mw-inputInvalid" : "mw-select";
  return `${base} ${INPUT_LTR_CLASS}`;
}

export function textareaClass(invalid?: boolean): string {
  return invalid ? "mw-textarea mw-textareaInvalid" : "mw-textarea";
}

export function plainInputLtrClass(): string {
  return `mw-input ${INPUT_LTR_CLASS}`;
}

export function isFieldInvalid(
  invalidFieldIds: ReadonlySet<string> | undefined,
  fieldId: string,
): boolean {
  return Boolean(invalidFieldIds?.has(fieldId));
}

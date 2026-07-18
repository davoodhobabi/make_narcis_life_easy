import type { MerchantEnumSelectProps } from "./MerchantEnumSelect.type";
import { selectClass } from "./merchantFormField.class";

export function MerchantEnumSelect({
  id,
  value,
  onChange,
  options,
  placeholder = "انتخاب کنید",
  invalid,
  disabled,
}: MerchantEnumSelectProps) {
  return (
    <select
      id={id}
      className={selectClass(invalid)}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={String(option.value)} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

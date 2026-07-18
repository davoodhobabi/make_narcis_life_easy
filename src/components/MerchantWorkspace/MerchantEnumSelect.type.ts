export type MerchantEnumSelectOption = {
  value: string | number;
  label: string;
};

export type MerchantEnumSelectProps = {
  id?: string;
  value: string | number;
  onChange: (value: string) => void;
  options: MerchantEnumSelectOption[];
  placeholder?: string;
  invalid?: boolean;
  disabled?: boolean;
};

export type JalaliDatePickerVariant = "default" | "sidebar";

export interface JalaliDatePickerProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  variant?: JalaliDatePickerVariant;
  invalid?: boolean;
}

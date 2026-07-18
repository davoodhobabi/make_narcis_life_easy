import type { MerchantRegistrationForm } from "@shared/merchantRegistration.type";

export type MerchantShebaInquiryFieldProps = {
  form: MerchantRegistrationForm;
  onChange: (patch: Partial<MerchantRegistrationForm>) => void;
  invalid?: boolean;
  readOnly?: boolean;
};

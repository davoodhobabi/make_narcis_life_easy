import type { MerchantRegistrationForm } from "@shared/merchantRegistration.type";

export type WorkspaceTab = "basic" | "contract" | "financial" | "internal";

export interface FormTabProps {
  form: MerchantRegistrationForm;
  onChange: (patch: Partial<MerchantRegistrationForm>) => void;
  invalidFieldIds?: ReadonlySet<string>;
  readOnly?: boolean;
}

import type { KeepaSelectItem } from "@shared/keepa/keepaApi.type";
import type { MerchantRegistrationForm } from "@shared/merchantRegistration.type";

export type MerchantSaleChannelsSectionProps = {
  form: MerchantRegistrationForm;
  invalidFieldIds?: ReadonlySet<string>;
  merchantSalesChannelTypes: KeepaSelectItem[];
  saleCashTypes: KeepaSelectItem[];
  enumEmptyHint: string;
  onChange: (patch: Partial<MerchantRegistrationForm>) => void;
};

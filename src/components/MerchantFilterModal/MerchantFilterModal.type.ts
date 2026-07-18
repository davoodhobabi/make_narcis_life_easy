export interface MerchantFilterModalProps {
  open: boolean;
  onClose: () => void;
  dateFrom: string;
  onDateFromChange: (value: string) => void;
  dateTo: string;
  onDateToChange: (value: string) => void;
  onClear: () => void;
  activeFilterCount: number;
}

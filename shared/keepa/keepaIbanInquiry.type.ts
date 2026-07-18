export type KeepaCreateIbanInquiryRequest = {
  iban: string;
  nationalCode: string;
  provider?: number;
  daysLeft?: number;
};

export type KeepaIbanInquiryResponse = {
  result: number;
  inquiryDateTime?: string | null;
  provider?: number;
  bankAccountId?: number | null;
};

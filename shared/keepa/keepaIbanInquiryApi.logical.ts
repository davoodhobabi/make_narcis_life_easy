import { keepaApiRequest } from "./keepaApiClient.logical";
import { keepaIbanInquiriesPath } from "./keepaEndpoints.logical";
import type { KeepaCreateIbanInquiryRequest, KeepaIbanInquiryResponse } from "./keepaIbanInquiry.type";
import { getKeepaClientManagementPanelMode } from "./keepaPanelMode.logical";

export async function keepaCreateIbanInquiry(
  body: KeepaCreateIbanInquiryRequest,
): Promise<KeepaIbanInquiryResponse> {
  const panelMode = getKeepaClientManagementPanelMode();
  return keepaApiRequest<KeepaIbanInquiryResponse>(keepaIbanInquiriesPath(panelMode), {
    method: "POST",
    body,
  });
}

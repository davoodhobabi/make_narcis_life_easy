import type { MerchantRecord } from "../merchantRegistration.type";
import { mapKeepaMerchantDetailToFormPatch } from "./mapKeepaMerchantToNarcisForm.logical";
import { keepaGetMerchantById } from "./keepaMerchantsApi.logical";
import type { KeepaMerchantDetailResponse } from "./keepaMerchantDetail.type";
import { reconcileShebaInquiryState } from "./shebaInquiry.logical";

export function mergeKeepaDetailIntoMerchantRecord(
  record: MerchantRecord,
  keepaMerchantId: number,
  detail: KeepaMerchantDetailResponse,
): MerchantRecord {
  const formPatch = mapKeepaMerchantDetailToFormPatch(detail, record.form);
  return {
    ...record,
    keepaMerchantId,
    updatedAt: new Date().toISOString(),
    form: reconcileShebaInquiryState({
      ...record.form,
      ...formPatch,
      logoPreviewDataUrl: record.form.logoPreviewDataUrl,
      coverPreviewDataUrl: record.form.coverPreviewDataUrl,
    }),
  };
}

export async function fetchAndMergeKeepaMerchantRecord(
  record: MerchantRecord,
  keepaMerchantId: number,
): Promise<MerchantRecord> {
  const detail = await keepaGetMerchantById(keepaMerchantId);
  return mergeKeepaDetailIntoMerchantRecord(record, keepaMerchantId, detail);
}

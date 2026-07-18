import type { MerchantRegistrationForm } from "../merchantRegistration.type";
import { dataUrlToImageFile } from "./merchantImageDataUrl.logical";
import { keepaUploadFile } from "./keepaMerchantsApi.logical";

function trim(value: string): string {
  return value.trim();
}

export async function ensureKeepaMerchantImageReferences(
  form: MerchantRegistrationForm,
): Promise<{ logoFileReference: string; coverFileReference: string }> {
  let logoFileReference = trim(form.logoFileReference);
  let coverFileReference = trim(form.coverFileReference);

  if (!logoFileReference && trim(form.logoPreviewDataUrl)) {
    const file = await dataUrlToImageFile(trim(form.logoPreviewDataUrl), "logo.png");
    if (file) {
      const uploaded = await keepaUploadFile(file, "logo");
      logoFileReference = uploaded.fileReference;
    }
  }

  if (!coverFileReference && trim(form.coverPreviewDataUrl)) {
    const file = await dataUrlToImageFile(trim(form.coverPreviewDataUrl), "cover.png");
    if (file) {
      const uploaded = await keepaUploadFile(file, "cover");
      coverFileReference = uploaded.fileReference;
    }
  }

  return { logoFileReference, coverFileReference };
}

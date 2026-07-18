import {
  KeepaApiError,
  KeepaAuthRequiredError,
  type KeepaCategoryNode,
  type KeepaGeographyItem,
  type KeepaMerchantsRequest,
  type KeepaSelectItem,
} from "./keepaApi.type";
import { keepaApiRequest, keepaAuthorizedFetch } from "./keepaApiClient.logical";
import {
  convertKeepaFileToDataUrl,
  isDisplayablePreviewUrl,
  isProbablyBase64ImagePayload,
  looksLikeKeepaFileReference,
  normalizeKeepaFileDownloadPayload,
  normalizeKeepaFileReference,
  tryGetPreviewFromUploadResponse,
} from "./keepaFileDownload.logical";
import {
  KEEPA_BANKS,
  KEEPA_CATEGORIES,
  KEEPA_FILE_UPLOAD,
  KEEPA_GEOGRAPHIES,
  keepaFilePreviewDownloadPaths,
  keepaGeographyById,
  keepaLegalTypes,
  keepaMerchantsPath,
} from "./keepaEndpoints.logical";
import { getKeepaClientManagementPanelMode } from "./keepaPanelMode.logical";
import { getKeepaSettings } from "./keepaSettings.logical";
import type { KeepaMerchantDetailResponse } from "./keepaMerchantDetail.type";

function parseCreateMerchantId(result: unknown): number {
  if (typeof result === "number" && Number.isFinite(result)) {
    return result;
  }

  if (typeof result === "string") {
    const trimmed = result.trim();
    if (/^\d+$/.test(trimmed)) {
      return Number(trimmed);
    }
  }

  if (result && typeof result === "object") {
    const record = result as Record<string, unknown>;
    const id = record.id ?? record.Id ?? record.merchantId ?? record.MerchantId;
    if (typeof id === "number" && Number.isFinite(id)) {
      return id;
    }
    if (typeof id === "string" && /^\d+$/.test(id.trim())) {
      return Number(id.trim());
    }
  }

  throw new Error("پاسخ ایجاد پذیرنده نامعتبر است");
}

export async function keepaCreateMerchant(body: KeepaMerchantsRequest): Promise<number> {
  const panelMode = getKeepaClientManagementPanelMode();
  const result = await keepaApiRequest<unknown>(keepaMerchantsPath(panelMode), {
    method: "POST",
    body,
  });
  return parseCreateMerchantId(result);
}

export async function keepaGetMerchantById(id: number): Promise<KeepaMerchantDetailResponse> {
  const panelMode = getKeepaClientManagementPanelMode();
  return keepaApiRequest<KeepaMerchantDetailResponse>(`${keepaMerchantsPath(panelMode)}/${id}`);
}

export type KeepaMerchantUploadKind = "logo" | "cover";

const KEEPA_MERCHANT_UPLOAD_META: Record<
  KeepaMerchantUploadKind,
  { attachmentCategory: string; folderName: string }
> = {
  logo: { attachmentCategory: "10", folderName: "7" },
  cover: { attachmentCategory: "11", folderName: "7" },
};

const FILE_PREVIEW_RETRY_DELAYS_MS = [0, 400, 1200, 2500];

function parseUploadFileReference(result: unknown): string {
  if (typeof result === "number" && Number.isFinite(result)) {
    return String(result);
  }

  if (typeof result === "string") {
    const trimmed = normalizeKeepaFileReference(result);
    if (!trimmed) {
      throw new Error("پاسخ آپلود نامعتبر است");
    }
    if (isProbablyBase64ImagePayload(trimmed)) {
      throw new Error("پاسخ آپلود نامعتبر است");
    }
    if (trimmed.startsWith("{")) {
      try {
        return parseUploadFileReference(JSON.parse(trimmed) as unknown);
      } catch {
        throw new Error("پاسخ آپلود نامعتبر است");
      }
    }
    if (looksLikeKeepaFileReference(trimmed)) {
      return trimmed;
    }
    if (trimmed.length <= 128) {
      return trimmed;
    }
  }

  if (result && typeof result === "object") {
    const record = result as Record<string, unknown>;
    const candidates = [
      record.fileReference,
      record.FileReference,
      record.value,
      record.Value,
      record.id,
      record.Id,
    ];
    for (const candidate of candidates) {
      if (typeof candidate === "string") {
        const reference = normalizeKeepaFileReference(candidate);
        if (looksLikeKeepaFileReference(reference)) {
          return reference;
        }
      }
    }

    const file = record.file ?? record.File;
    if (typeof file === "string") {
      const reference = normalizeKeepaFileReference(file);
      if (looksLikeKeepaFileReference(reference)) {
        return reference;
      }
    }
  }

  throw new Error("پاسخ آپلود نامعتبر است");
}

function previewFromDownloadPayload(response: unknown): string {
  const normalized = normalizeKeepaFileDownloadPayload(response);
  if (!normalized) {
    return "";
  }
  const dataUrl = convertKeepaFileToDataUrl(normalized);
  return isDisplayablePreviewUrl(dataUrl) ? dataUrl : "";
}

async function keepaDownloadFilePreviewBinary(fileReference: string, downloadPath: string): Promise<string> {
  const res = await keepaAuthorizedFetch(downloadPath, { method: "GET" });
  if (!res.ok) {
    const detail = await res.text().catch(() => res.statusText);
    throw new KeepaApiError(res.status, detail || res.statusText);
  }

  const contentType = res.headers.get("content-type")?.split(";")[0]?.trim() || "image/png";

  if (contentType.includes("json") || contentType.startsWith("text/")) {
    const text = await res.text();
    let parsed: unknown = text;
    try {
      parsed = JSON.parse(text) as unknown;
    } catch {
      parsed = text;
    }
    return previewFromDownloadPayload(parsed);
  }

  const buffer = await res.arrayBuffer();
  if (!buffer.byteLength) {
    return "";
  }

  const blob = new Blob([buffer], { type: contentType });
  return URL.createObjectURL(blob);
}

async function keepaDownloadFilePreviewOnce(fileReference: string): Promise<string> {
  const reference = normalizeKeepaFileReference(fileReference);
  if (!reference) {
    return "";
  }

  const downloadPaths = keepaFilePreviewDownloadPaths(reference);
  let lastError: KeepaApiError | null = null;

  for (const downloadPath of downloadPaths) {
    try {
      const response = await keepaApiRequest<unknown>(downloadPath);
      const preview = previewFromDownloadPayload(response);
      if (preview) {
        return preview;
      }
    } catch (error) {
      if (error instanceof KeepaAuthRequiredError) {
        throw error;
      }
      if (error instanceof KeepaApiError && error.status === 404) {
        lastError = error;
        continue;
      }
      throw error;
    }

    try {
      const binaryPreview = await keepaDownloadFilePreviewBinary(reference, downloadPath);
      if (isDisplayablePreviewUrl(binaryPreview)) {
        return binaryPreview;
      }
    } catch (error) {
      if (error instanceof KeepaAuthRequiredError) {
        throw error;
      }
      if (error instanceof KeepaApiError && error.status === 404) {
        lastError = error;
        continue;
      }
      throw error;
    }
  }

  throw lastError ?? new KeepaApiError(404, "فایل پیدا نشد");
}

export async function keepaGetUploadedFilePreview(fileReference: string): Promise<string> {
  const reference = normalizeKeepaFileReference(fileReference);
  if (!reference) {
    return "";
  }

  let lastError: KeepaApiError | null = null;

  for (const delayMs of FILE_PREVIEW_RETRY_DELAYS_MS) {
    if (delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }

    try {
      const preview = await keepaDownloadFilePreviewOnce(reference);
      if (isDisplayablePreviewUrl(preview)) {
        return preview;
      }
    } catch (error) {
      if (error instanceof KeepaApiError && error.status === 404) {
        lastError = error;
        continue;
      }
      throw error;
    }
  }

  throw lastError ?? new KeepaApiError(404, "فایل پیدا نشد");
}

export async function keepaDownloadFilePreview(fileReference: string): Promise<string> {
  return keepaGetUploadedFilePreview(fileReference);
}

const MAX_MERCHANT_IMAGE_MB = 1;

export function validateKeepaMerchantImageFile(file: File): string | null {
  const allowed = ["image/png", "image/jpeg", "image/webp"];
  if (!allowed.includes(file.type)) {
    return "فرمت فایل باید PNG، JPEG یا WebP باشد";
  }
  if (file.size / 1024 / 1024 >= MAX_MERCHANT_IMAGE_MB) {
    return "حداکثر حجم فایل ۱ مگابایت است";
  }
  return null;
}

export type KeepaUploadFileResult = {
  fileReference: string;
  previewUrl?: string;
};

export async function keepaUploadFile(
  file: File,
  kind: KeepaMerchantUploadKind,
): Promise<KeepaUploadFileResult> {
  const meta = KEEPA_MERCHANT_UPLOAD_META[kind];
  const formData = new FormData();
  formData.append("File", file);
  formData.append("FolderName", meta.folderName);
  formData.append("AttachmentCategory", meta.attachmentCategory);

  const result = await keepaApiRequest<unknown>(KEEPA_FILE_UPLOAD, {
    method: "POST",
    body: formData,
    isFormData: true,
  });

  return {
    fileReference: parseUploadFileReference(result),
    previewUrl: tryGetPreviewFromUploadResponse(result) ?? undefined,
  };
}

type RawGeographyItem = {
  id: number;
  name?: string;
  title?: string;
};

function normalizeGeographyItems(raw: RawGeographyItem[]): KeepaGeographyItem[] {
  return raw.map((item) => ({
    id: item.id,
    title: (item.name ?? item.title ?? "").trim(),
  }));
}

export async function keepaGetProvinces(): Promise<KeepaGeographyItem[]> {
  const raw = await keepaApiRequest<RawGeographyItem[]>(KEEPA_GEOGRAPHIES, { skipAuth: true });
  return normalizeGeographyItems(raw);
}

export async function keepaGetCities(provinceId: number): Promise<KeepaGeographyItem[]> {
  const raw = await keepaApiRequest<RawGeographyItem[]>(keepaGeographyById(provinceId), {
    skipAuth: true,
  });
  return normalizeGeographyItems(raw);
}

export async function keepaGetCategories(): Promise<KeepaCategoryNode[]> {
  return keepaApiRequest<KeepaCategoryNode[]>(KEEPA_CATEGORIES);
}

type RawBankItem = {
  id?: number;
  name?: string;
  key?: number;
  value?: string;
};

function normalizeBankItems(raw: RawBankItem[]): KeepaSelectItem[] {
  return raw.map((item) => ({
    key: item.key ?? item.id ?? 0,
    value: (item.value ?? item.name ?? "").trim(),
  }));
}

export async function keepaGetBanks(): Promise<KeepaSelectItem[]> {
  const raw = await keepaApiRequest<RawBankItem[]>(KEEPA_BANKS);
  return normalizeBankItems(raw);
}

export async function keepaGetLegalTypes(lookupId: number): Promise<KeepaSelectItem[]> {
  const panelMode = getKeepaClientManagementPanelMode();
  return keepaApiRequest<KeepaSelectItem[]>(keepaLegalTypes(panelMode, lookupId));
}

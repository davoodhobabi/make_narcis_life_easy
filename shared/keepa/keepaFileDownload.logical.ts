import type { KeepaFileDownloadResponse } from "./keepaFileDownload.type";

const KEEPA_FILE_REFERENCE_GUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function stripWrappedQuotes(value: string): string {
  const trimmed = value.trim().replace(/^\uFEFF/, "");
  if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function normalizeKeepaFileReference(fileReference: string): string {
  return stripWrappedQuotes(fileReference);
}

export function isProbablyBase64ImagePayload(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length > 180 && /^[A-Za-z0-9+/=\s]+$/.test(trimmed);
}

export function looksLikeKeepaFileReference(value: string): boolean {
  const reference = normalizeKeepaFileReference(value);
  if (!reference || reference.length > 200 || isProbablyBase64ImagePayload(reference)) {
    return false;
  }
  if (
    reference.startsWith("data:") ||
    reference.startsWith("blob:") ||
    reference.startsWith("http://") ||
    reference.startsWith("https://")
  ) {
    return false;
  }
  if (KEEPA_FILE_REFERENCE_GUID.test(reference)) {
    return true;
  }
  if (reference.includes("/") && reference.length < 120) {
    return true;
  }
  return reference.length > 0 && reference.length <= 128;
}

export function tryGetPreviewFromUploadResponse(result: unknown): string | null {
  if (typeof result === "string") {
    const trimmed = stripWrappedQuotes(result);
    if (trimmed.startsWith("{")) {
      try {
        return tryGetPreviewFromUploadResponse(JSON.parse(trimmed) as unknown);
      } catch {
        return null;
      }
    }
    return null;
  }

  if (!isRecord(result)) {
    return null;
  }

  const normalized = normalizeKeepaFileDownloadPayload(result);
  if (!normalized) {
    return null;
  }

  const dataUrl = convertKeepaFileToDataUrl(normalized);
  return isDisplayablePreviewUrl(dataUrl) ? dataUrl : null;
}

export function normalizeKeepaFileDownloadPayload(raw: unknown): KeepaFileDownloadResponse | null {
  if (raw === undefined || raw === null) {
    return null;
  }

  if (typeof raw === "string") {
    const text = raw.trim();
    if (!text) return null;
    if (text.startsWith("data:") || text.startsWith("blob:") || text.startsWith("http")) {
      return { file: text, contentType: "" };
    }
    return { file: text, contentType: "image/png" };
  }

  if (!isRecord(raw)) {
    return null;
  }

  const unwrapped =
    isRecord(raw.value) ? raw.value : isRecord(raw.data) ? raw.data : isRecord(raw.result) ? raw.result : raw;

  const file = unwrapped.file ?? unwrapped.File ?? unwrapped.bytes ?? unwrapped.data;
  const contentType = String(unwrapped.contentType ?? unwrapped.ContentType ?? "image/png").trim();

  if (typeof file === "string" || Array.isArray(file)) {
    return { file, contentType };
  }

  return null;
}

export function isDisplayablePreviewUrl(url: string): boolean {
  const value = url.trim();
  if (!value) return false;
  return (
    value.startsWith("data:image/") ||
    value.startsWith("blob:") ||
    value.startsWith("http://") ||
    value.startsWith("https://")
  );
}

export function convertKeepaFileToDataUrl(response: KeepaFileDownloadResponse): string {
  if (typeof response.file === "string") {
    const file = response.file.trim();
    if (!file) {
      return "";
    }

    const contentType = response.contentType?.trim() ?? "";
    if (file.startsWith("data:")) {
      return file;
    }
    if (contentType === "") {
      return isDisplayablePreviewUrl(file) ? file : `data:image/png;base64,${file}`;
    }

    return `data:${contentType};base64,${file}`;
  }

  return keepaFileBytesToDataUrl(response);
}

export function keepaFileResponseToDataUrl(response: KeepaFileDownloadResponse): string {
  return convertKeepaFileToDataUrl(response);
}

function keepaFileBytesToDataUrl(response: KeepaFileDownloadResponse): string {
  const rawFile = response.file;
  if (rawFile === undefined || rawFile === null) {
    return "";
  }

  if (typeof rawFile === "string") {
    const file = rawFile.trim();
    if (!file) return "";
    if (isDisplayablePreviewUrl(file)) {
      return file;
    }
    const contentType = response.contentType?.trim() || "image/png";
    return `data:${contentType};base64,${file}`;
  }

  if (Array.isArray(rawFile) && rawFile.length > 0) {
    const bytes = new Uint8Array(rawFile);
    const blob = new Blob([bytes], { type: response.contentType?.trim() || "image/png" });
    return URL.createObjectURL(blob);
  }

  return "";
}

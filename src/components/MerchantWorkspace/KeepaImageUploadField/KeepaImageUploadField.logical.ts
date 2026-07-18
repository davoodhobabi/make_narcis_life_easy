import { useCallback, useEffect, useRef, useState } from "react";
import { KeepaApiError, KeepaAuthRequiredError } from "@shared/keepa/keepaApi.type";
import { isDisplayablePreviewUrl } from "@shared/keepa/keepaFileDownload.logical";
import { keepaUploadFile, validateKeepaMerchantImageFile } from "@shared/keepa/keepaMerchantsApi.logical";
import { openKeepaLoginModal } from "../../../keepaAuthUi.logical";
import type { KeepaImageUploadFieldProps } from "./KeepaImageUploadField.type";

function readLocalFilePreview(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (isDisplayablePreviewUrl(result)) {
        resolve(result);
        return;
      }
      reject(new Error("پیش‌نمایش محلی تصویر نامعتبر است"));
    };
    reader.onerror = () => reject(reader.error ?? new Error("خواندن فایل ناموفق بود"));
    reader.readAsDataURL(file);
  });
}

function resolveDisplayPreview(previewDataUrl: string, localPreview: string | null): string | null {
  if (localPreview && isDisplayablePreviewUrl(localPreview)) {
    return localPreview;
  }
  return isDisplayablePreviewUrl(previewDataUrl) ? previewDataUrl : null;
}

export function useKeepaImageUploadField({
  fileReference,
  previewDataUrl,
  kind,
  readOnly,
  isLoggedIn,
  onChange,
}: Pick<
  KeepaImageUploadFieldProps,
  "fileReference" | "previewDataUrl" | "kind" | "readOnly" | "isLoggedIn" | "onChange"
>) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadGenerationRef = useRef(0);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [readingFile, setReadingFile] = useState(false);
  const [keepaUploading, setKeepaUploading] = useState(false);
  const [error, setError] = useState("");

  const displayPreview = resolveDisplayPreview(previewDataUrl, localPreview);
  const canEdit = !readOnly;
  const isBusy = readingFile || keepaUploading;

  useEffect(() => {
    if (!previewDataUrl.trim() || !localPreview) {
      return;
    }
    if (previewDataUrl === localPreview) {
      setLocalPreview(null);
    }
  }, [previewDataUrl, localPreview]);

  const openPicker = useCallback(() => {
    if (!canEdit || isBusy) {
      return;
    }
    fileInputRef.current?.click();
  }, [canEdit, isBusy]);

  const handleFileChange = useCallback(
    async (fileList: FileList | null) => {
      const file = fileList?.[0];
      if (!file || !canEdit) {
        return;
      }

      const validationError = validateKeepaMerchantImageFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }

      const generation = uploadGenerationRef.current + 1;
      uploadGenerationRef.current = generation;
      setReadingFile(true);
      setError("");

      let preview = "";
      try {
        preview = await readLocalFilePreview(file);
        if (generation !== uploadGenerationRef.current) {
          return;
        }

        setLocalPreview(preview);
        onChange({
          previewDataUrl: preview,
          fileReference: isLoggedIn ? fileReference.trim() : "",
        });
      } catch (err) {
        if (generation !== uploadGenerationRef.current) {
          return;
        }
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("خواندن فایل ناموفق بود");
        }
        return;
      } finally {
        if (generation === uploadGenerationRef.current) {
          setReadingFile(false);
          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }
        }
      }

      if (!isLoggedIn || generation !== uploadGenerationRef.current) {
        return;
      }

      setKeepaUploading(true);
      try {
        const uploadResult = await keepaUploadFile(file, kind);
        if (generation !== uploadGenerationRef.current) {
          return;
        }
        onChange({
          previewDataUrl: preview,
          fileReference: uploadResult.fileReference,
        });
        setError("");
      } catch (err) {
        if (generation !== uploadGenerationRef.current) {
          return;
        }
        if (err instanceof KeepaAuthRequiredError) {
          openKeepaLoginModal();
          setError("برای آپلود به Keepa وارد شوید");
        } else if (err instanceof KeepaApiError) {
          setError(err.details);
        } else if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("آپلود ناموفق بود");
        }
      } finally {
        if (generation === uploadGenerationRef.current) {
          setKeepaUploading(false);
        }
      }
    },
    [canEdit, fileReference, isLoggedIn, kind, onChange],
  );

  const removeFile = useCallback(() => {
    if (!canEdit) {
      return;
    }
    uploadGenerationRef.current += 1;
    setLocalPreview(null);
    setReadingFile(false);
    setKeepaUploading(false);
    onChange({ previewDataUrl: "", fileReference: "" });
    setError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [canEdit, onChange]);

  return {
    fileInputRef,
    displayPreview,
    readingFile,
    keepaUploading,
    isBusy,
    error,
    canEdit,
    openPicker,
    handleFileChange,
    removeFile,
    hasImage: Boolean(displayPreview || fileReference.trim()),
  };
}

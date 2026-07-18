export async function dataUrlToImageFile(dataUrl: string, fileName: string): Promise<File | null> {
  const trimmed = dataUrl.trim();
  if (!trimmed.startsWith("data:image/")) {
    return null;
  }

  const response = await fetch(trimmed);
  const blob = await response.blob();
  const type = blob.type || "image/png";
  return new File([blob], fileName, { type });
}

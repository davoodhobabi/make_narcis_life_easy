import fs from "node:fs";
import JSZip from "jszip";
import {
  applyMerchantContractTemplate,
  buildMerchantContractTemplateData,
} from "../shared/merchantContractDocx/merchantContractDocx.logical";
import type { MerchantRecord } from "../shared/merchantRegistration.type";
import { getMerchantContractTemplatePath } from "./contractTemplateAssets";

export async function generateMerchantContractDocxBuffer(record: MerchantRecord): Promise<Buffer> {
  const templatePath = getMerchantContractTemplatePath();
  const templateBuffer = fs.readFileSync(templatePath);
  const zip = await JSZip.loadAsync(templateBuffer);
  const documentFile = zip.file("word/document.xml");

  if (!documentFile) {
    throw new Error("Invalid contract template: word/document.xml is missing");
  }

  const documentXml = await documentFile.async("string");
  const data = buildMerchantContractTemplateData(record);
  const updatedXml = applyMerchantContractTemplate(documentXml, data);
  zip.file("word/document.xml", updatedXml);

  return zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
    platform: "DOS",
  });
}

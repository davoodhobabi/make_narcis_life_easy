import { resolvePackagedFile } from "./appResourcePaths";

const TEMPLATE_RELATIVE_PATHS = [
  "dist-electron/assets/merchant-contract/template.docx",
  "assets/merchant-contract/template.docx",
];

export function getMerchantContractTemplatePath(): string {
  return resolvePackagedFile(TEMPLATE_RELATIVE_PATHS);
}

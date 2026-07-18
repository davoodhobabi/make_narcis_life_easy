import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const { getBinFromUrl } = require("app-builder-lib/out/binDownload");

const mirror =
  process.env.ELECTRON_BUILDER_BINARIES_MIRROR?.trim() ||
  process.env.npm_package_config_electron_builder_binaries_mirror?.trim() ||
  "https://npmmirror.com/mirrors/electron-builder-binaries/";

process.env.ELECTRON_BUILDER_BINARIES_MIRROR = mirror;

const NSIS_ARCHIVE = "nsis-3.0.4.1.7z";
const NSIS_CHECKSUM =
  "VKMiizYdmNdJOWpRGz4trl4lD++BvYP2irAXpMilheUP0pc93iKlWAoP843Vlraj8YG19CVn0j+dCo/hURz9+Q==";
const NSIS_RESOURCES_ARCHIVE = "nsis-resources-3.4.1.7z";
const NSIS_RESOURCES_CHECKSUM =
  "Dqd6g+2buwwvoG1Vyf6BHR1b+25QMmPcwZx40atOT57gH27rkjOei1L0JTldxZu4NFoEmW4kJgZ3DlSWVON3+Q==";

async function ensureNsisBinary(name, archive, checksum) {
  const dir = await getBinFromUrl(name, archive, checksum);
  const elevatePath = path.join(dir, "elevate.exe");
  if (!fs.existsSync(elevatePath)) {
    throw new Error(`NSIS binary is incomplete: ${elevatePath} not found`);
  }
  console.log(`Ready: ${dir}`);
  return dir;
}

async function main() {
  console.log(`Using electron-builder binaries mirror: ${mirror}`);
  await ensureNsisBinary("nsis-3.0.4.1", NSIS_ARCHIVE, NSIS_CHECKSUM);
  await getBinFromUrl("nsis-resources-3.4.1", NSIS_RESOURCES_ARCHIVE, NSIS_RESOURCES_CHECKSUM);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

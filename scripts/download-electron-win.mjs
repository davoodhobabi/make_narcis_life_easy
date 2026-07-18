import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const electronVersion = require("../node_modules/electron/package.json").version;
const fileName = `electron-v${electronVersion}-win32-x64.zip`;
const cacheDir = path.join(os.homedir(), "Library", "Caches", "electron");
const targetPath = path.join(cacheDir, fileName);
const minBytes = 95 * 1024 * 1024;

const urls = [
  `https://github.com/electron/electron/releases/download/v${electronVersion}/${fileName}`,
  `https://npmmirror.com/mirrors/electron/v${electronVersion}/${fileName}`,
  `https://registry.npmmirror.com/-/binary/electron/${electronVersion}/${fileName}`,
];

function isValid(filePath) {
  try {
    const stat = fs.statSync(filePath);
    return stat.isFile() && stat.size >= minBytes;
  } catch {
    return false;
  }
}

function downloadWithCurl(url) {
  fs.mkdirSync(cacheDir, { recursive: true });
  const partial = `${targetPath}.partial`;
  if (fs.existsSync(targetPath) && !isValid(targetPath)) {
    fs.unlinkSync(targetPath);
  }
  const args = ["-fL", "-C", "-", "--retry", "5", "--retry-delay", "3", "-o", partial, url];
  console.log(`Trying: ${url}`);
  const result = spawnSync("curl", args, { stdio: "inherit" });
  if (result.status !== 0) {
    return false;
  }
  if (!isValid(partial)) {
    return false;
  }
  fs.renameSync(partial, targetPath);
  return true;
}

if (isValid(targetPath)) {
  console.log(`Electron Windows x64 already cached: ${targetPath}`);
  process.exit(0);
}

for (const url of urls) {
  if (downloadWithCurl(url) && isValid(targetPath)) {
    console.log(`Downloaded: ${targetPath}`);
    process.exit(0);
  }
}

console.error(
  [
    "Could not download Electron for Windows x64.",
    `Expected file: ${targetPath}`,
    "Try with VPN, or download manually and place the zip there:",
    urls[0],
  ].join("\n"),
);
process.exit(1);

import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
let esbuild;
try {
  const mod = await import("esbuild");
  esbuild = mod.default ?? mod;
} catch {
  try {
    esbuild = require("esbuild");
  } catch {
    throw new Error(
      "esbuild not found. Run: pnpm install\nThen: pnpm run build:electron",
    );
  }
}
import path from "node:path";
import fs from "node:fs";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = path.join(root, "dist-electron");
fs.mkdirSync(dist, { recursive: true });

for (const stale of ["main.js", "main.js.map"]) {
  const stalePath = path.join(dist, stale);
  if (fs.existsSync(stalePath)) {
    fs.unlinkSync(stalePath);
  }
}

await esbuild.build({
  entryPoints: [path.join(root, "electron/main.ts")],
  bundle: true,
  platform: "node",
  target: "node20",
  format: "cjs",
  outfile: path.join(dist, "main.cjs"),
  external: ["electron"],
  sourcemap: true,
  alias: {
    "@shared": path.join(root, "shared"),
  },
});

await esbuild.build({
  entryPoints: [path.join(root, "electron/preload.ts")],
  bundle: true,
  platform: "node",
  target: "chrome120",
  format: "cjs",
  outfile: path.join(dist, "preload.cjs"),
  external: ["electron"],
  sourcemap: true,
});

fs.copyFileSync(
  path.join(root, "electron/empty-preload.cjs"),
  path.join(dist, "empty-preload.cjs"),
);

const assetsSrc = path.join(root, "assets/registration-form");
const assetsDest = path.join(dist, "assets/registration-form");
fs.mkdirSync(path.join(assetsDest, "fonts"), { recursive: true });
fs.copyFileSync(path.join(assetsSrc, "logo.png"), path.join(assetsDest, "logo.png"));
fs.copyFileSync(
  path.join(assetsSrc, "fonts/YekanBakhFaNum-VF.woff2"),
  path.join(assetsDest, "fonts/YekanBakhFaNum-VF.woff2"),
);
fs.copyFileSync(
  path.join(assetsSrc, "fonts/YekanBakhFaNum-VF.woff"),
  path.join(assetsDest, "fonts/YekanBakhFaNum-VF.woff"),
);

const contractSrc = path.join(root, "assets/merchant-contract");
const contractDest = path.join(dist, "assets/merchant-contract");
const contractTemplate = path.join(contractSrc, "template.docx");
if (!fs.existsSync(contractTemplate)) {
  const { execSync } = await import("node:child_process");
  execSync("python3 scripts/prepare-merchant-contract-template.py", { cwd: root, stdio: "inherit" });
}
fs.mkdirSync(contractDest, { recursive: true });
fs.copyFileSync(contractTemplate, path.join(contractDest, "template.docx"));

const scriptsDest = path.join(dist, "scripts");
fs.mkdirSync(scriptsDest, { recursive: true });
fs.copyFileSync(
  path.join(root, "scripts/generate-merchant-contract-docx.py"),
  path.join(scriptsDest, "generate-merchant-contract-docx.py"),
);

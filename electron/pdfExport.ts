import { BrowserWindow, session } from "electron";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type { MerchantRecord } from "../shared/merchantRegistration.type";
import { buildRegistrationFormPdfHtml } from "../shared/registrationFormPdf/registrationFormPdf.logical";
import { getRegistrationFormAssetsRoot } from "./registrationFormAssets";

declare const __dirname: string;

async function preparePdfWorkDir(): Promise<string> {
  const assetsRoot = getRegistrationFormAssetsRoot();
  const workDir = path.join(os.tmpdir(), `merchant-pdf-${Date.now()}`);
  const fontsDir = path.join(workDir, "fonts");

  await fs.mkdir(fontsDir, { recursive: true });
  await fs.copyFile(path.join(assetsRoot, "logo.png"), path.join(workDir, "logo.png"));
  await fs.copyFile(
    path.join(assetsRoot, "fonts", "YekanBakhFaNum-VF.woff2"),
    path.join(fontsDir, "YekanBakhFaNum-VF.woff2"),
  );
  await fs.copyFile(
    path.join(assetsRoot, "fonts", "YekanBakhFaNum-VF.woff"),
    path.join(fontsDir, "YekanBakhFaNum-VF.woff"),
  );

  return workDir;
}

function waitForPageLoad(win: BrowserWindow, htmlPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("PDF render timeout")), 30000);

    const cleanup = () => {
      clearTimeout(timeout);
      win.webContents.removeListener("did-finish-load", onFinish);
      win.webContents.removeListener("did-fail-load", onFail);
    };

    const onFinish = () => {
      if (win.webContents.getURL().startsWith("file:")) {
        cleanup();
        resolve();
      }
    };

    const onFail = (_event: Electron.Event, _code: number, description: string) => {
      cleanup();
      reject(new Error(description || "Failed to load PDF HTML"));
    };

    win.webContents.on("did-finish-load", onFinish);
    win.webContents.on("did-fail-load", onFail);

    void win.loadFile(htmlPath).catch((error: unknown) => {
      cleanup();
      reject(error instanceof Error ? error : new Error("loadFile failed"));
    });
  });
}

async function waitForFonts(win: BrowserWindow): Promise<void> {
  try {
    await win.webContents.executeJavaScript(
      `document.fonts ? document.fonts.ready : Promise.resolve()`,
      true,
    );
  } catch {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 500);
    });
  }
}

export async function printRegistrationFormToPdfBuffer(record: MerchantRecord): Promise<Buffer> {
  const workDir = await preparePdfWorkDir();
  const htmlPath = path.join(workDir, "index.html");
  const pdfSession = session.fromPartition(`merchant-pdf-${Date.now()}`, { cache: false });

  const html = buildRegistrationFormPdfHtml(record, {
    logoUrl: "logo.png",
    fontWoff2Url: "fonts/YekanBakhFaNum-VF.woff2",
    fontWoffUrl: "fonts/YekanBakhFaNum-VF.woff",
  });

  await fs.writeFile(htmlPath, html, "utf8");

  const win = new BrowserWindow({
    show: false,
    webPreferences: {
      session: pdfSession,
      preload: path.join(__dirname, "empty-preload.cjs"),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
    },
  });

  try {
    await waitForPageLoad(win, htmlPath);
    await waitForFonts(win);

    const pdf = await win.webContents.printToPDF({
      printBackground: true,
      preferCSSPageSize: true,
      margins: {
        marginType: "custom",
        top: 0.28,
        bottom: 0.3,
        left: 0.35,
        right: 0.5,
      },
    });

    return Buffer.from(pdf);
  } finally {
    win.destroy();
    await fs.rm(workDir, { recursive: true, force: true });
  }
}

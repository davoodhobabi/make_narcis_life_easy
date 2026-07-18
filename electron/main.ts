import { app, BrowserWindow, ipcMain, dialog, shell } from "electron";
import path from "node:path";
import fs from "node:fs/promises";
import fsSync from "node:fs";
import { generateMerchantContractDocxBuffer } from "./merchantContractDocxExport";
import { printRegistrationFormToPdfBuffer } from "./pdfExport";
import {
  readKeepaAuthFile,
  readKeepaLoginCredentialsFile,
  readKeepaSettingsFile,
  readMerchantsFile,
  writeKeepaAuthFile,
  writeKeepaLoginCredentialsFile,
  writeKeepaSettingsFile,
  writeMerchantsFile,
} from "./storage";
import type { KeepaAuthSession, KeepaSettings } from "../shared/keepa/keepaApi.type";
import type { KeepaLoginCredentials } from "../shared/keepa/keepaLoginCredentials.type";
import { APP_NAME } from "../shared/appMeta";
import type { MerchantRecord, MerchantsFilePayload } from "../shared/merchantRegistration.type";

declare const __dirname: string;

const isDev = Boolean(process.env.VITE_DEV_SERVER_URL);

function resolvePreloadPath(): string {
  return path.join(__dirname, "preload.cjs");
}

function resolveRendererUrl(): string {
  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    return process.env.VITE_DEV_SERVER_URL;
  }
  return path.join(__dirname, "../dist/index.html");
}

function resolveAppIconPath(): string | undefined {
  const candidates = [
    path.join(__dirname, "../build/icon.ico"),
    path.join(__dirname, "../build/icon.icns"),
    path.join(__dirname, "../assets/brand/narcis-app-icon.png"),
  ];
  return candidates.find((candidate) => {
    try {
      return fsSync.existsSync(candidate);
    } catch {
      return false;
    }
  });
}

function createWindow(): void {
  const icon = resolveAppIconPath();
  const win = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    title: APP_NAME,
    ...(icon ? { icon } : {}),
    webPreferences: {
      preload: resolvePreloadPath(),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    void win.loadURL(process.env.VITE_DEV_SERVER_URL);
    win.webContents.openDevTools({ mode: "detach" });
  } else {
    void win.loadFile(resolveRendererUrl());
  }
}

const dataRoot = () => path.join(app.getPath("userData"), "narcis");

function registerIpcHandlers(): void {
  ipcMain.handle("merchants:load", async () => readMerchantsFile(dataRoot()));

  ipcMain.handle("merchants:save", async (_event, payload: MerchantsFilePayload) => {
    await writeMerchantsFile(dataRoot(), payload);
  });

  ipcMain.handle("export:merchant-contract-docx", async (event, record: MerchantRecord) => {
    try {
      const docxBuffer = await generateMerchantContractDocxBuffer(record);
      const parent = BrowserWindow.fromWebContents(event.sender);
      const baseName = record.form.storeOrBrand || record.title || "merchant";
      const { canceled, filePath } = await dialog.showSaveDialog({
        title: "ذخیره قرارداد Word",
        defaultPath: path.join(app.getPath("documents"), `${baseName}-قرارداد.docx`),
        filters: [{ name: "Word", extensions: ["docx"] }],
        ...(parent ? { parent } : {}),
      });
      if (canceled || !filePath) {
        return { ok: false, canceled: true };
      }
      await fs.writeFile(filePath, docxBuffer);
      return { ok: true, path: filePath };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown DOCX error";
      console.error("[export:merchant-contract-docx]", error);
      return { ok: false, error: message };
    }
  });

  ipcMain.handle("export:merchant-pdf", async (event, record: MerchantRecord) => {
    try {
      const pdfBuffer = await printRegistrationFormToPdfBuffer(record);
      const parent = BrowserWindow.fromWebContents(event.sender);
      const { canceled, filePath } = await dialog.showSaveDialog({
        title: "ذخیره فرم PDF (MD-FR-02)",
        defaultPath: path.join(
          app.getPath("documents"),
          `${record.form.storeOrBrand || record.title || "merchant"}-MD-FR-02.pdf`,
        ),
        filters: [{ name: "PDF", extensions: ["pdf"] }],
        ...(parent ? { parent } : {}),
      });
      if (canceled || !filePath) {
        return { ok: false, canceled: true };
      }
      await fs.writeFile(filePath, pdfBuffer);
      return { ok: true, path: filePath };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown PDF error";
      console.error("[export:merchant-pdf]", error);
      return { ok: false, error: message };
    }
  });

  ipcMain.handle("shell:openPath", async (_event, targetPath: string) => {
    const res = await shell.openPath(targetPath);
    return { ok: res === "", error: res || undefined };
  });

  ipcMain.handle("keepa:settings:load", async () => readKeepaSettingsFile(dataRoot()));

  ipcMain.handle("keepa:settings:save", async (_event, payload: KeepaSettings) => {
    await writeKeepaSettingsFile(dataRoot(), payload);
  });

  ipcMain.handle("keepa:auth:load", async () => readKeepaAuthFile(dataRoot()));

  ipcMain.handle("keepa:auth:save", async (_event, payload: KeepaAuthSession) => {
    await writeKeepaAuthFile(dataRoot(), payload);
  });

  ipcMain.handle("keepa:login-credentials:load", async () => readKeepaLoginCredentialsFile(dataRoot()));

  ipcMain.handle("keepa:login-credentials:save", async (_event, payload: KeepaLoginCredentials) => {
    await writeKeepaLoginCredentialsFile(dataRoot(), payload);
  });
}

void app.whenReady().then(() => {
  registerIpcHandlers();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

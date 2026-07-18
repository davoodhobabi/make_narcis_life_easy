import type { KeepaAuthSession, KeepaSettings } from "../shared/keepa/keepaApi.type";
import { DEFAULT_KEEPA_SETTINGS, EMPTY_KEEPA_AUTH_SESSION } from "../shared/keepa/keepaApi.type";
import type { KeepaLoginCredentials } from "../shared/keepa/keepaLoginCredentials.type";
import { EMPTY_KEEPA_LOGIN_CREDENTIALS } from "../shared/keepa/keepaLoginCredentials.type";
import type { MerchantsFilePayload } from "../shared/merchantRegistration.type";
import fs from "node:fs/promises";
import path from "node:path";

const FILE_NAME = "merchants-data.json";
const KEEPA_SETTINGS_FILE = "keepa-settings.json";
const KEEPA_AUTH_FILE = "keepa-auth.json";
const KEEPA_LOGIN_CREDENTIALS_FILE = "keepa-login-credentials.json";

export async function readMerchantsFile(rootDir: string): Promise<MerchantsFilePayload> {
  const filePath = path.join(rootDir, FILE_NAME);
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as MerchantsFilePayload;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.records)) {
      return { version: 1, records: [] };
    }
    return parsed;
  } catch {
    return { version: 1, records: [] };
  }
}

export async function writeMerchantsFile(rootDir: string, payload: MerchantsFilePayload): Promise<void> {
  const filePath = path.join(rootDir, FILE_NAME);
  await fs.mkdir(rootDir, { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(payload, null, 2), "utf8");
}

export async function readKeepaSettingsFile(rootDir: string): Promise<KeepaSettings> {
  const filePath = path.join(rootDir, KEEPA_SETTINGS_FILE);
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as KeepaSettings;
    return { ...DEFAULT_KEEPA_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_KEEPA_SETTINGS };
  }
}

export async function writeKeepaSettingsFile(rootDir: string, payload: KeepaSettings): Promise<void> {
  const filePath = path.join(rootDir, KEEPA_SETTINGS_FILE);
  await fs.mkdir(rootDir, { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(payload, null, 2), "utf8");
}

export async function readKeepaAuthFile(rootDir: string): Promise<KeepaAuthSession> {
  const filePath = path.join(rootDir, KEEPA_AUTH_FILE);
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as KeepaAuthSession;
    return { ...EMPTY_KEEPA_AUTH_SESSION, ...parsed };
  } catch {
    return { ...EMPTY_KEEPA_AUTH_SESSION };
  }
}

export async function writeKeepaAuthFile(rootDir: string, payload: KeepaAuthSession): Promise<void> {
  const filePath = path.join(rootDir, KEEPA_AUTH_FILE);
  await fs.mkdir(rootDir, { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(payload, null, 2), "utf8");
}

export async function readKeepaLoginCredentialsFile(rootDir: string): Promise<KeepaLoginCredentials> {
  const filePath = path.join(rootDir, KEEPA_LOGIN_CREDENTIALS_FILE);
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as KeepaLoginCredentials;
    return {
      userName: typeof parsed.userName === "string" ? parsed.userName.trim() : "",
      password: typeof parsed.password === "string" ? parsed.password : "",
    };
  } catch {
    return { ...EMPTY_KEEPA_LOGIN_CREDENTIALS };
  }
}

export async function writeKeepaLoginCredentialsFile(
  rootDir: string,
  payload: KeepaLoginCredentials,
): Promise<void> {
  const filePath = path.join(rootDir, KEEPA_LOGIN_CREDENTIALS_FILE);
  await fs.mkdir(rootDir, { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(payload, null, 2), "utf8");
}

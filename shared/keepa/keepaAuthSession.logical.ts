import type { KeepaAuthSession } from "./keepaApi.type";
import { EMPTY_KEEPA_AUTH_SESSION } from "./keepaApi.type";
import { isKeepaBootstrapApiBaseUrl } from "./keepaTenantApiBaseUrl.logical";

let session: KeepaAuthSession = { ...EMPTY_KEEPA_AUTH_SESSION };
let persistHandler: ((s: KeepaAuthSession) => Promise<void>) | null = null;
let loadHandler: (() => Promise<KeepaAuthSession | null>) | null = null;
const sessionChangeHandlers = new Set<() => void>();

function normalizeApiBaseUrl(url: string): string {
  return url.trim().replace(/\/$/, "");
}

function notifyKeepaAuthSessionChanged(): void {
  for (const handler of sessionChangeHandlers) {
    handler();
  }
}

export function registerKeepaAuthPersistence(handlers: {
  save: (s: KeepaAuthSession) => Promise<void>;
  load: () => Promise<KeepaAuthSession | null>;
}): void {
  persistHandler = handlers.save;
  loadHandler = handlers.load;
}

export function registerKeepaAuthSessionChangeHandler(handler: () => void): () => void {
  sessionChangeHandlers.add(handler);
  return () => {
    sessionChangeHandlers.delete(handler);
  };
}

export function getKeepaAuthSession(): KeepaAuthSession {
  return session;
}

export function setKeepaAuthSession(next: KeepaAuthSession): void {
  session = next;
  void persistHandler?.(next);
  notifyKeepaAuthSessionChanged();
}

export function clearKeepaAuthSession(): void {
  session = { ...EMPTY_KEEPA_AUTH_SESSION };
  void persistHandler?.(session);
  notifyKeepaAuthSessionChanged();
}

export function isKeepaAuthSessionValidForApiBase(apiBaseUrl: string): boolean {
  if (!isKeepaAuthenticated()) {
    return true;
  }

  const currentBase = normalizeApiBaseUrl(apiBaseUrl);
  const sessionBase = normalizeApiBaseUrl(session.apiBaseUrl);

  if (!sessionBase) {
    return isKeepaBootstrapApiBaseUrl(currentBase);
  }

  return sessionBase === currentBase;
}

export function isKeepaAuthenticated(): boolean {
  return session.isAuthenticated && session.accessToken.trim().length > 0;
}

export async function hydrateKeepaAuthSession(): Promise<KeepaAuthSession> {
  if (!loadHandler) return session;
  const loaded = await loadHandler();
  if (loaded) {
    session = loaded;
  }
  return session;
}

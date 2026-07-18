import {
  EMPTY_KEEPA_LOGIN_CREDENTIALS,
  type KeepaLoginCredentials,
} from "./keepaLoginCredentials.type";

let credentials: KeepaLoginCredentials = { ...EMPTY_KEEPA_LOGIN_CREDENTIALS };
let persistHandler: ((value: KeepaLoginCredentials) => Promise<void>) | null = null;
let loadHandler: (() => Promise<KeepaLoginCredentials | null>) | null = null;

export function registerKeepaLoginCredentialsPersistence(handlers: {
  save: (value: KeepaLoginCredentials) => Promise<void>;
  load: () => Promise<KeepaLoginCredentials | null>;
}): void {
  persistHandler = handlers.save;
  loadHandler = handlers.load;
}

export function getKeepaLoginCredentials(): KeepaLoginCredentials {
  return credentials;
}

export function hasStoredKeepaLoginCredentials(): boolean {
  return Boolean(credentials.userName.trim() && credentials.password.trim());
}

export function setKeepaLoginCredentials(next: KeepaLoginCredentials): void {
  credentials = {
    userName: next.userName.trim(),
    password: next.password,
  };
  void persistHandler?.(credentials);
}

export async function hydrateKeepaLoginCredentials(): Promise<KeepaLoginCredentials> {
  if (!loadHandler) {
    return credentials;
  }

  const loaded = await loadHandler();
  if (loaded) {
    credentials = {
      userName: loaded.userName.trim(),
      password: loaded.password,
    };
  }

  return credentials;
}

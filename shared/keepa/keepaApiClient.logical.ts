import {
  KeepaApiError,
  KeepaAuthRequiredError,
  type KeepaAuthResponse,
  type KeepaRefreshTokenRequest,
} from "./keepaApi.type";
import {
  clearKeepaAuthSession,
  getKeepaAuthSession,
  isKeepaAuthSessionValidForApiBase,
  isKeepaAuthenticated,
  setKeepaAuthSession,
} from "./keepaAuthSession.logical";
import { KEEPA_AUTH_ENDPOINTS } from "./keepaEndpoints.logical";
import { getKeepaSettings } from "./keepaSettings.logical";

type RequestOptions = {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  skipAuth?: boolean;
  isRetry?: boolean;
  isFormData?: boolean;
  apiBaseUrl?: string;
};

type AuthorizedFetchOptions = {
  method?: string;
  headers?: Record<string, string>;
  body?: BodyInit | null;
  skipAuth?: boolean;
  isRetry?: boolean;
  apiBaseUrl?: string;
};

async function parseErrorDetail(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { Details?: { Description?: string }[]; errors?: string[] };
    if (Array.isArray(data.Details)) {
      return data.Details.map((d) => d.Description).filter(Boolean).join(", ") || res.statusText;
    }
    if (Array.isArray(data.errors)) {
      return data.errors.join(", ");
    }
    return res.statusText;
  } catch {
    return res.statusText;
  }
}

function normalizeApiBaseUrl(url: string): string {
  return url.trim().replace(/\/$/, "");
}

async function refreshKeepaToken(targetApiBaseUrl?: string): Promise<boolean> {
  const current = getKeepaAuthSession();
  if (!current.refreshToken.trim()) {
    clearKeepaAuthSession();
    return false;
  }

  const settings = getKeepaSettings();
  const base = normalizeApiBaseUrl(targetApiBaseUrl ?? settings.apiBaseUrl);
  const payload: KeepaRefreshTokenRequest = { refreshToken: current.refreshToken };

  try {
    const res = await fetch(`${base}${KEEPA_AUTH_ENDPOINTS.refreshToken}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.status === 401 || res.status === 403) {
      clearKeepaAuthSession();
      return false;
    }

    if (!res.ok) {
      clearKeepaAuthSession();
      return false;
    }

    const data = (await res.json()) as KeepaAuthResponse;
    if (!data.accessToken) {
      clearKeepaAuthSession();
      return false;
    }

    setKeepaAuthSession({
      isAuthenticated: true,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken ?? current.refreshToken,
      expiresIn: data.expiresIn ?? null,
      permissions: data.permissions ?? [],
      mode: current.mode,
      apiBaseUrl: base,
    });
    return true;
  } catch {
    clearKeepaAuthSession();
    return false;
  }
}

export async function tryRefreshKeepaToken(targetApiBaseUrl?: string): Promise<boolean> {
  return refreshKeepaToken(targetApiBaseUrl);
}

async function prepareKeepaAuth(apiBaseUrl: string, skipAuth: boolean): Promise<void> {
  if (skipAuth) {
    return;
  }

  const base = normalizeApiBaseUrl(apiBaseUrl);
  const session = getKeepaAuthSession();
  const hasRefreshToken = Boolean(session.refreshToken.trim());

  if (isKeepaAuthSessionValidForApiBase(base) && isKeepaAuthenticated()) {
    return;
  }

  if (!hasRefreshToken) {
    throw new KeepaAuthRequiredError();
  }

  const refreshed = await refreshKeepaToken(base);
  if (!refreshed) {
    throw new KeepaAuthRequiredError();
  }
}

function resolveKeepaApiBaseUrl(options: Pick<RequestOptions, "apiBaseUrl">): string {
  const override = options.apiBaseUrl?.trim();
  if (override) {
    return normalizeApiBaseUrl(override);
  }

  const session = getKeepaAuthSession();
  if (isKeepaAuthenticated() && session.apiBaseUrl.trim()) {
    return normalizeApiBaseUrl(session.apiBaseUrl);
  }

  return normalizeApiBaseUrl(getKeepaSettings().apiBaseUrl);
}

export async function keepaAuthorizedFetch(
  path: string,
  options: AuthorizedFetchOptions = {},
): Promise<Response> {
  const base = resolveKeepaApiBaseUrl(options);
  const url = path.startsWith("http") ? path : `${base}${path}`;

  await prepareKeepaAuth(base, Boolean(options.skipAuth));

  const headers: Record<string, string> = { ...(options.headers ?? {}) };

  if (!options.skipAuth && isKeepaAuthenticated()) {
    headers.Authorization = `Bearer ${getKeepaAuthSession().accessToken}`;
  }

  const res = await fetch(url, {
    method: options.method ?? "GET",
    headers,
    body: options.body ?? undefined,
  });

  if (res.status === 401 && !options.skipAuth) {
    if (options.isRetry) {
      clearKeepaAuthSession();
      throw new KeepaAuthRequiredError();
    }

    const refreshed = await refreshKeepaToken(base);
    if (refreshed) {
      return keepaAuthorizedFetch(path, { ...options, isRetry: true, apiBaseUrl: base });
    }

    throw new KeepaAuthRequiredError();
  }

  return res;
}

export async function keepaApiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { ...(options.headers ?? {}) };

  let body: string | FormData | undefined;
  if (options.body !== undefined) {
    if (options.isFormData && options.body instanceof FormData) {
      body = options.body;
    } else {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(options.body);
    }
  }

  const res = await keepaAuthorizedFetch(path, {
    method: options.method,
    headers,
    body,
    skipAuth: options.skipAuth,
    isRetry: options.isRetry,
    apiBaseUrl: options.apiBaseUrl,
  });

  if (!res.ok) {
    const detail = await parseErrorDetail(res);
    throw new KeepaApiError(res.status, detail);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  if (!text) {
    return undefined as T;
  }

  return parseResponseBody<T>(text);
}

function parseResponseBody<T>(text: string): T {
  const trimmed = text.trim().replace(/^\uFEFF/, "");
  if (!trimmed) {
    return undefined as T;
  }

  try {
    return JSON.parse(trimmed) as T;
  } catch {
    return trimmed as T;
  }
}

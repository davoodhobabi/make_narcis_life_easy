import { useEffect, useState } from "react";
import { keepaLogoutRemote } from "@shared/keepa/keepaAuthApi.logical";
import {
  clearKeepaAuthSession,
  isKeepaAuthenticated,
  registerKeepaAuthSessionChangeHandler,
} from "@shared/keepa/keepaAuthSession.logical";

type LoginResolver = (success: boolean) => void;

let pendingResolver: LoginResolver | null = null;
let openLoginModalHandler: (() => void) | null = null;
const sessionChangeHandlers = new Set<() => void>();

export function registerKeepaSessionChangeHandler(handler: () => void): () => void {
  sessionChangeHandlers.add(handler);
  return () => {
    sessionChangeHandlers.delete(handler);
  };
}

export function notifyKeepaSessionChanged(): void {
  for (const handler of sessionChangeHandlers) {
    handler();
  }
}

export function registerKeepaLoginModal(open: () => void): () => void {
  openLoginModalHandler = open;
  return () => {
    if (openLoginModalHandler === open) {
      openLoginModalHandler = null;
    }
  };
}

export function openKeepaLoginModal(): void {
  openLoginModalHandler?.();
}

export function completeKeepaLoginRequest(success: boolean): void {
  pendingResolver?.(success);
  pendingResolver = null;
}

export async function logoutKeepa(): Promise<void> {
  await keepaLogoutRemote();
  clearKeepaAuthSession();
  notifyKeepaSessionChanged();
}

export function useKeepaAuthState(): boolean {
  const [loggedIn, setLoggedIn] = useState(() => isKeepaAuthenticated());

  useEffect(() => {
    const sync = () => {
      setLoggedIn(isKeepaAuthenticated());
    };
    const unregisterUi = registerKeepaSessionChangeHandler(sync);
    const unregisterAuth = registerKeepaAuthSessionChangeHandler(sync);
    return () => {
      unregisterUi();
      unregisterAuth();
    };
  }, []);

  return loggedIn;
}

export function requestKeepaLogin(): Promise<void> {
  if (isKeepaAuthenticated()) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    pendingResolver = (success) => {
      if (success) resolve();
      else reject(new Error("KEEPA_LOGIN_CANCELED"));
    };
    if (openLoginModalHandler) {
      openLoginModalHandler();
      return;
    }
    reject(
      new Error(
        "رابط ورود Keepa در دسترس نیست — یک‌بار برنامه را ری‌لود کنید یا از دکمه «ورود به Keepa» استفاده کنید",
      ),
    );
  });
}

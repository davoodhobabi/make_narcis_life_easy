import { useEffect, useState } from "react";
import { isKeepaAuthenticated } from "@shared/keepa/keepaAuthSession.logical";
import { openKeepaLoginModal, registerKeepaSessionChangeHandler } from "../../keepaAuthUi.logical";
import type { KeepaLoginPromptProps } from "./KeepaLoginPrompt.type";
import { keepaLoginPromptCss } from "./KeepaLoginPrompt.style";

export function KeepaLoginPrompt({
  message = "برای این بخش ابتدا وارد Keepa شوید",
}: KeepaLoginPromptProps) {
  const [authed, setAuthed] = useState(() => isKeepaAuthenticated());

  useEffect(() => {
    return registerKeepaSessionChangeHandler(() => {
      setAuthed(isKeepaAuthenticated());
    });
  }, []);

  if (authed) return null;

  return (
    <>
      <style>{keepaLoginPromptCss}</style>
      <div className="mw-keepaLoginRow">
        <span className="mw-label">{message}</span>
        <button type="button" className="mw-btn mw-btnAccent" onClick={openKeepaLoginModal}>
          ورود به Keepa
        </button>
      </div>
    </>
  );
}

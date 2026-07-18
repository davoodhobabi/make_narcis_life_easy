import { useLayoutEffect, useState } from "react";
import {
  completeKeepaLoginRequest,
  notifyKeepaSessionChanged,
  registerKeepaLoginModal,
} from "../../keepaAuthUi.logical";

export function useKeepaAuthProvider() {
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  useLayoutEffect(() => {
    return registerKeepaLoginModal(() => setLoginModalOpen(true));
  }, []);

  const onLoginModalClose = () => {
    setLoginModalOpen(false);
    completeKeepaLoginRequest(false);
  };

  const onLoginModalSuccess = () => {
    setLoginModalOpen(false);
    completeKeepaLoginRequest(true);
    notifyKeepaSessionChanged();
  };

  return {
    loginModalOpen,
    onLoginModalClose,
    onLoginModalSuccess,
  };
}

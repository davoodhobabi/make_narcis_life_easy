import { AdminLoginModal } from "../AdminLoginModal/AdminLoginModal";
import { useKeepaAuthProvider } from "./KeepaAuthProvider.logical";
import type { KeepaAuthProviderProps } from "./KeepaAuthProvider.type";

export function KeepaAuthProvider({ children }: KeepaAuthProviderProps) {
  const { loginModalOpen, onLoginModalClose, onLoginModalSuccess } = useKeepaAuthProvider();

  return (
    <>
      {children}
      <AdminLoginModal open={loginModalOpen} onClose={onLoginModalClose} onLoggedIn={onLoginModalSuccess} />
    </>
  );
}

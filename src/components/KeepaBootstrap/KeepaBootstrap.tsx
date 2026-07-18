import type { KeepaBootstrapProps } from "./KeepaBootstrap.type";
import { useKeepaBootstrap } from "./KeepaBootstrap.logical";

export function KeepaBootstrap({ children }: KeepaBootstrapProps) {
  const { ready } = useKeepaBootstrap();

  if (!ready) {
    return null;
  }

  return children;
}

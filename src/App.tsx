import type { AppProps } from "./App.type";
import { KeepaAuthProvider } from "./components/KeepaAuthProvider/KeepaAuthProvider";
import { KeepaBootstrap } from "./components/KeepaBootstrap/KeepaBootstrap";
import { MerchantWorkspace } from "./components/MerchantWorkspace/MerchantWorkspace";
import { appCss } from "./App.style";

export function App(_props: AppProps) {
  return (
    <>
      <style>{appCss}</style>
      <KeepaBootstrap>
        <KeepaAuthProvider>
          <MerchantWorkspace />
        </KeepaAuthProvider>
      </KeepaBootstrap>
    </>
  );
}

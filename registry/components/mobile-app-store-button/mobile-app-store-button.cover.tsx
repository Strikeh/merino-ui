import { MobileAppStoreButton } from "./mobile-app-store-button";

export const coverWidth = 280;

export function Cover() {
  return (
    <div className="grid justify-items-center gap-3">
      <MobileAppStoreButton store="app-store" href="#app-store" size="lg" />
      <MobileAppStoreButton store="google-play" href="#google-play" size="lg" />
    </div>
  );
}

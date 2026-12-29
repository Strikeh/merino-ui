import { MobileAppStoreButton } from "./mobile-app-store-button";

export function Example() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <MobileAppStoreButton store="app-store" href="#app-store" />
      <MobileAppStoreButton store="google-play" href="#google-play" />
      <MobileAppStoreButton store="galaxy-store" href="#galaxy-store" />
    </div>
  );
}

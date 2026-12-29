import { MobileAppStoreButton } from "./mobile-app-store-button";

export function Example() {
  return (
    <div className="grid justify-items-center gap-6">
      <div className="flex flex-wrap justify-center gap-3">
        <MobileAppStoreButton store="app-store" href="#app-store" size="lg" />
        <MobileAppStoreButton store="google-play" href="#google-play" size="lg" />
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <MobileAppStoreButton store="app-store" href="#app-store" />
        <MobileAppStoreButton store="google-play" href="#google-play" />
      </div>
    </div>
  );
}

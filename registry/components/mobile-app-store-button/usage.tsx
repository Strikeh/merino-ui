import { MobileAppStoreButton } from "./mobile-app-store-button";

export function GetTheApp() {
  return (
    <div className="flex flex-wrap gap-3">
      <MobileAppStoreButton store="app-store" href="https://apps.apple.com/app/id0000000000" />
      <MobileAppStoreButton
        store="google-play"
        href="https://play.google.com/store/apps/details?id=com.example.app"
      />
    </div>
  );
}

/** On a page in German: the badge each store publishes for that language, never a translation of your own. */
export function GetTheAppInGerman() {
  return (
    <MobileAppStoreButton store="app-store" href="https://apps.apple.com/de/app/id0000000000">
      <img src="/badges/app-store-de.svg" alt="Laden im App Store" />
    </MobileAppStoreButton>
  );
}

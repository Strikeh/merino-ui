import { MobileAppStoreButton } from "./mobile-app-store-button";

export function Example() {
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-5 rounded-card border border-hairline bg-surface px-5 py-8 text-center">
      <div className="grid gap-1.5">
        <h3 className="text-ui-xl font-(--merino-weight-title) text-fg">Take the route along</h3>
        <p className="text-ui-sm text-fg-muted">The app opens this walk where you left it.</p>
      </div>
      <div className="flex flex-col items-center gap-4">
        <MobileAppStoreButton store="app-store" href="#app-store" size="lg" />
        <MobileAppStoreButton store="google-play" href="#google-play" size="lg" />
        <MobileAppStoreButton store="galaxy-store" href="#galaxy-store" size="lg" />
      </div>
    </div>
  );
}

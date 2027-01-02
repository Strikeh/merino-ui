import { MobileAppStoreButton } from "./mobile-app-store-button";

export function Example() {
  return (
    <section
      data-theme="dark"
      className="flex w-full max-w-2xl flex-col gap-5 rounded-card border border-hairline bg-surface p-6 text-fg sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="grid gap-1.5">
        <h3 className="text-ui-xl font-(--merino-weight-title)">Tides in your pocket</h3>
        <p className="text-ui-sm text-fg-muted">Today&apos;s high water, also without a signal.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <MobileAppStoreButton store="app-store" href="#app-store" />
        <MobileAppStoreButton store="google-play" href="#google-play" />
      </div>
    </section>
  );
}

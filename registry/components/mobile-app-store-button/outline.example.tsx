import { MobileAppStoreButton } from "./mobile-app-store-button";

export function Example() {
  return (
    <section className="grid w-full max-w-sm justify-items-start gap-4 rounded-card border border-hairline bg-surface p-5">
      <div className="grid gap-1.5">
        <h3 className="text-ui-lg font-(--merino-weight-title) text-fg">Kiln log for iPhone</h3>
        <p className="text-ui-sm text-fg-muted">
          Note each firing at the kiln, and see the curve before you open the lid.
        </p>
      </div>
      <MobileAppStoreButton store="app-store" href="#app-store" variant="outline" />
    </section>
  );
}

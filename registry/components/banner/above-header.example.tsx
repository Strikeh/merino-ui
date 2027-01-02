import { Banner, BannerAction } from "./banner";

export function Example() {
  return (
    <div className="w-full overflow-hidden rounded-card border border-hairline bg-surface">
      <Banner
        tone="neutral"
        action={<BannerAction href="#changelog">See what changed</BannerAction>}
      >
        Invoices can now be sent in French and Dutch.
      </Banner>
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-hairline px-4 py-3 text-ui-base">
        <span className="font-(--merino-weight-title) text-fg">Northwind</span>
        <nav aria-label="Northwind" className="flex gap-4 text-ui-sm text-fg-muted">
          <a
            href="#invoices"
            className="inline-flex items-center hover:text-fg pointer-coarse:min-h-(--merino-hit-min)"
          >
            Invoices
          </a>
          <a
            href="#clients"
            className="inline-flex items-center hover:text-fg pointer-coarse:min-h-(--merino-hit-min)"
          >
            Clients
          </a>
          <a
            href="#settings"
            className="inline-flex items-center hover:text-fg pointer-coarse:min-h-(--merino-hit-min)"
          >
            Settings
          </a>
        </nav>
      </header>
      <p className="px-4 py-8 text-ui-sm text-fg-muted">
        The banner sits above the header, so it stays across the full width on every page.
      </p>
    </div>
  );
}

import { useState } from "react";
import { Pagination } from "./pagination";

export function Demo() {
  const [page, setPage] = useState(5);
  return (
    <div className="grid gap-8">
      <div className="grid gap-2">
        <Pagination aria-label="Orders" page={page} onPageChange={setPage} pageCount={20} />
        <span className="text-ui-sm text-fg-muted" aria-live="polite">
          Showing orders {(page - 1) * 25 + 1} to {page * 25}
        </span>
      </div>
      <Pagination
        aria-label="Invoices"
        variant="outline"
        size="sm"
        defaultPage={1}
        pageCount={12}
      />
      <Pagination aria-label="Changelog" size="lg" defaultPage={2} pageCount={4} />
      <Pagination
        aria-label="Articles"
        defaultPage={3}
        pageCount={9}
        getHref={(target) => `#articles-${target}`}
      />
      <Pagination
        aria-label="Customers"
        size="sm"
        defaultPage={2}
        pageCount={10}
        pageSizeOptions={[10, 25, 50]}
      />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="pagination-page"][data-current]',
  hook: "--merino-accent-text",
  property: "color",
  accent: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="pagination-previous"]:focus' },
  { press: "Tab", expectFocus: '[data-slot="pagination-page"]:focus' },
  {
    press: "Enter",
    expectAttr: {
      selector: '[data-slot="pagination-page"]:focus',
      name: "aria-current",
      value: "page",
    },
  },
];

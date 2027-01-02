# Pagination

> Page navigation with previous and next, numbered pages and ellipses that keep the same width while you page. Pages are buttons, or links when you give it addresses. An optional select sets how many rows a page holds.

Item `pagination`, kind component, category `navigation`, free (MIT).

## When to use

- A long list or result set split into numbered pages the person can jump between.
- Pages with their own address, such as search results: pass getHref so each page is a real link.

## When not to use

- An endless feed; load more on scroll or with a button instead.
- Switching between a few views of the same content; use tabs.

## Install

```sh
npx shadcn@latest add @merino-ui/pagination
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/pagination.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-core`, `merino-ui-foundation`, `select`. npm packages: `@base-ui/react`.

## Usage

```tsx
"use client";

import { useState } from "react";
import { Pagination } from "@/components/merino-ui/pagination";

export function ResultsPager({ total }: { total: number }) {
  const [page, setPage] = useState(1);
  return (
    <Pagination
      aria-label="Search results"
      page={page}
      onPageChange={setPage}
      pageCount={Math.ceil(total / 20)}
    />
  );
}
```

## Examples

### Slicing a list

Controlled page state decides which rows of a customer list are shown.

```tsx
"use client";

import { useState } from "react";
import { Pagination } from "@/components/merino-ui/pagination";

const customers = [
  "Amara Okafor",
  "Bruno Keller",
  "Chiara Rossi",
  "Daniel Weiss",
  "Elena Petrova",
  "Farid Haddad",
  "Greta Lindholm",
  "Hiro Tanaka",
  "Ines Duarte",
  "Jonas Berg",
  "Kavya Menon",
  "Lucas Moreau",
];
const perPage = 4;

export function Example() {
  const [page, setPage] = useState(1);
  const visible = customers.slice((page - 1) * perPage, page * perPage);
  return (
    <div className="grid max-w-sm gap-4">
      <ul aria-label="Customers" className="grid gap-1 text-ui-base text-fg">
        {visible.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
      <Pagination
        aria-label="Customer pages"
        page={page}
        onPageChange={setPage}
        pageCount={Math.ceil(customers.length / perPage)}
      />
    </div>
  );
}
```

### Wide page range

siblingCount and boundaryCount keep more pages visible around the current one and at the edges.

```tsx
import { Pagination } from "@/components/merino-ui/pagination";

export function Example() {
  return (
    <div className="grid gap-2">
      <Pagination
        aria-label="Audit log"
        variant="outline"
        defaultPage={25}
        pageCount={60}
        siblingCount={2}
        boundaryCount={2}
      />
      <p className="text-ui-sm text-fg-muted">Two neighbours and two edge pages stay visible.</p>
    </div>
  );
}
```

### Translated labels

The labels prop replaces the visible and spoken words for another language.

```tsx
"use client";

import { Pagination } from "@/components/merino-ui/pagination";

export function Example() {
  return (
    <Pagination
      aria-label="Commandes"
      defaultPage={3}
      pageCount={8}
      labels={{
        previous: "Page précédente",
        next: "Page suivante",
        page: (page) => `Page ${page} sur 8`,
      }}
    />
  );
}
```

### Page size

A rows per page select; choosing a size returns to page 1 and the parent recomputes the page count.

```tsx
"use client";

import { useState } from "react";
import { Pagination } from "@/components/merino-ui/pagination";

const total = 240;

export function Example() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const first = (page - 1) * pageSize + 1;
  return (
    <div className="grid gap-2">
      <Pagination
        aria-label="Invoices"
        page={page}
        onPageChange={setPage}
        pageSize={pageSize}
        onPageSizeChange={setPageSize}
        pageSizeOptions={[10, 25, 50]}
        pageCount={Math.ceil(total / pageSize)}
      />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        Invoices {first} to {Math.min(page * pageSize, total)} of {total}
      </p>
    </div>
  );
}
```

### Sizes

Small for a dense table, large where the pages are the main way through.

```tsx
import { Pagination } from "@/components/merino-ui/pagination";

export function Example() {
  return (
    <div className="grid justify-items-center gap-4">
      <Pagination aria-label="Small pages" size="sm" defaultPage={2} pageCount={4} />
      <Pagination aria-label="Medium pages" defaultPage={2} pageCount={4} />
      <Pagination aria-label="Large pages" size="lg" defaultPage={2} pageCount={4} />
    </div>
  );
}
```

### Pages as links

With getHref every page is an anchor with its own address.

```tsx
"use client";

import { Pagination } from "@/components/merino-ui/pagination";

export function Example() {
  return (
    <Pagination
      aria-label="Articles"
      defaultPage={3}
      pageCount={9}
      getHref={(page) => `#articles-${page}`}
    />
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `pageCount` | `number` |  | Total number of pages. Required. |
| `page` | `number` |  | Controlled current page, 1-based. Pair with onPageChange. |
| `defaultPage` | `number` | `1` | Initial page when uncontrolled. Defaults to 1. |
| `onPageChange` | `(page: number) => void` |  | Called when a different page is chosen. |
| `siblingCount` | `number` | `1` | Pages shown on each side of the current page. Defaults to 1. |
| `boundaryCount` | `number` | `1` | Pages always shown at the start and the end. Defaults to 1. |
| `getHref` | `(page: number) => string` |  | Renders each page as a link through the UiProvider link component. |
| `pageSizeOptions` | `readonly number[]` |  | The sizes the page size select offers, such as [10, 25, 50]. The select is hidden when omitted. |
| `pageSize` | `number` |  | Controlled rows per page. Pair with onPageSizeChange. Defaults to the first of pageSizeOptions. |
| `defaultPageSize` | `number` | `pageSizeOptions?.[0]` | Initial rows per page when uncontrolled. |
| `onPageSizeChange` | `(pageSize: number) => void` |  | Called with the new size. Choosing a size also returns to page 1. |
| `variant` | `"ghost" \| "outline"` | `"ghost"` | Visual weight of the page buttons. Defaults to ghost. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Control height. Defaults to md. |
| `labels` | `{ nav, previous, next, page(n), pageSize }` |  | Replaces the spoken and visible words, for another language. |
| `aria-label` | `string` | `"Pagination"` | Names the navigation landmark. Defaults to "Pagination"; give each pager on a page its own name. |
| `container` | `HTMLElement \| ref` |  | Mount point of the page size list, to inherit a themed subtree. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders the nav as your own element. |
| `className` | `string` |  | Merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Applied to the nav. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the nav element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab, Shift+Tab | Moves between previous, each page and next; it is a list of controls, not a single stop. |
| Enter, Space | Goes to the focused page. A link page follows its address with Enter. |
| Enter, Space, ArrowDown, ArrowUp | With pageSizeOptions, opens the rows per page select, moves through the sizes and chooses one. |

## Accessibility

- A nav landmark with a name; the current page has aria-current="page".
- Each page has an accessible name such as "Page 3"; previous and next are named "Previous page" and "Next page".
- Previous is disabled on the first page and next on the last, so they leave the tab order there.
- The ellipses are decoration and hidden from assistive technology.
- Touch targets reach 44 px on coarse pointers.

## Motion

Hover and press change colour over --merino-dur-fast and scale by --merino-press-scale. With reduced motion the press scale is 1 and colour changes use a short fade.

## Responsive

As wide as its pages, up to its container. What does not fit on one line goes on under it, and the lines break at the same place on every page, so next keeps its place while paging. On touch a 320 px phone fits six controls a line, arrows included; set siblingCount to 0 for fewer lines. In a flex row the text beside it wraps before the pages do.

## Notes for AI

- Pass pageCount and either page with onPageChange (controlled) or nothing (uncontrolled).
- For results with their own URLs, pass getHref and keep page in sync with the route; links come from the UiProvider Link component.
- Give the nav an aria-label that says what is paged, such as "Search results", when a screen has more than one.
- getPageRange({ page, pageCount, siblingCount, boundaryCount }) is exported if you need the same page list elsewhere.
- Give pageSizeOptions to add a rows per page select; derive pageCount from the total and the current size, since the component does not know the total.

## Related

Links to read next; none of them is installed with this item.

- [Table](https://merino-ui.com/table/markdown) (`table`)
- `data-table`
- [Tabs](https://merino-ui.com/tabs/markdown) (`tabs`)

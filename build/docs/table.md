# Table

> A basic styled table with a focusable scroll area, sticky header, striped rows and numeric columns. It keeps no state: sorting, selection and paging are built on top.

Item `table`, kind component, category `data-display`, free (MIT).

## When to use

- Showing records that share the same columns, such as invoices, members or logs.
- A read-only table you will wrap with your own sorting, selection or paging.

## When not to use

- Layout; use CSS grid or flex.
- Sorting, filtering, row selection or column resizing: these belong to the Pro data table.
- Splitting a long list over pages: pair the table with the pagination item.

## Install

```sh
npx shadcn@latest add @merino-ui/table
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/table.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/merino-ui/table";

export function InvoiceList() {
  return (
    <Table aria-label="Recent invoices">
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead align="end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>INV-0042</TableCell>
          <TableCell>Paid</TableCell>
          <TableCell numeric>€1,240.00</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
```

## Examples

### Row density

Compact and comfortable rows set explicitly instead of following the page.

```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/merino-ui/table";

const people = [
  { name: "Amélie Dubois", role: "Designer", city: "Lyon" },
  { name: "Tomas Berg", role: "Engineer", city: "Gothenburg" },
  { name: "Priya Raman", role: "Product manager", city: "Pune" },
];

export function Example() {
  return (
    <div className="grid max-w-2xl gap-8">
      {(["compact", "comfortable"] as const).map((density) => (
        <Table key={density} aria-label={`Team, ${density} rows`} density={density}>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>City</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {people.map((person) => (
              <TableRow key={person.name}>
                <TableCell>{person.name}</TableCell>
                <TableCell>{person.role}</TableCell>
                <TableCell>{person.city}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ))}
    </div>
  );
}
```

### Sticky header

The header stays visible while a long list scrolls inside its box.

```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/merino-ui/table";

const orders = Array.from({ length: 12 }, (_, index) => ({
  id: `ORD-${1200 + index}`,
  customer: ["Northwind Traders", "Lumen Studio", "Harbour & Co", "Fieldwork Ltd"][index % 4],
  total: `€${(120 + index * 37.5).toFixed(2)}`,
}));

export function Example() {
  return (
    <div className="max-h-64 max-w-xl overflow-auto">
      <Table aria-label="Open orders" stickyHeader striped>
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead align="end">Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell>{order.id}</TableCell>
              <TableCell>{order.customer}</TableCell>
              <TableCell numeric>{order.total}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
```

### Actions per row

A menu at the end of each row, named for the row it acts on.

Also needs `dropdown-menu`: `npx shadcn@latest add @merino-ui/dropdown-menu`.

```tsx
"use client";

import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/merino-ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/merino-ui/table";

export function Example() {
  const [clients, setClients] = useState(["Northwind Traders", "Lumen Studio", "Fieldwork Ltd"]);
  const [message, setMessage] = useState("");
  return (
    <div className="grid w-full max-w-md gap-2">
      <Table aria-label="Clients">
        <TableHeader>
          <TableRow>
            <TableHead>Client</TableHead>
            <TableHead align="end">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((client) => (
            <TableRow key={client}>
              <TableCell>{client}</TableCell>
              <TableCell align="end">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    aria-label={`Actions for ${client}`}
                    className="inline-flex size-8 cursor-pointer items-center justify-center rounded-button text-fg-muted hover:bg-surface-hover hover:text-fg data-popup-open:bg-surface-hover pointer-coarse:size-(--merino-hit-min)"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      className="size-4"
                      fill="currentColor"
                    >
                      <circle cx="3.5" cy="8" r="1.25" />
                      <circle cx="8" cy="8" r="1.25" />
                      <circle cx="12.5" cy="8" r="1.25" />
                    </svg>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setMessage(`Opened ${client}.`)}>
                      Open
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      tone="danger"
                      onClick={() => {
                        setClients((all) => all.filter((name) => name !== client));
                        setMessage(`Removed ${client}.`);
                      }}
                    >
                      Remove
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p role="status" className="min-h-5 text-ui-sm text-fg-muted">
        {message}
      </p>
    </div>
  );
}
```

### Loading and empty

Placeholder rows while the data loads, then an empty state across the columns.

Also needs `empty-state`, `skeleton`: `npx shadcn@latest add @merino-ui/empty-state @merino-ui/skeleton`.

```tsx
"use client";

import { useState } from "react";
import { EmptyState, EmptyStateDescription, EmptyStateTitle } from "@/components/merino-ui/empty-state";
import { Skeleton } from "@/components/merino-ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/merino-ui/table";

export function Example() {
  const [waiting, setWaiting] = useState(true);
  return (
    <div className="grid w-full max-w-md gap-3">
      <Table aria-label="Payments" aria-busy={waiting}>
        <TableHeader>
          <TableRow>
            <TableHead>Client</TableHead>
            <TableHead align="end">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {waiting ? (
            ["w-32", "w-40", "w-28"].map((width) => (
              <TableRow key={width}>
                <TableCell>
                  <Skeleton shape="text" className={width} />
                </TableCell>
                <TableCell>
                  <Skeleton shape="text" className="ms-auto w-16" />
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={2}>
                <EmptyState size="sm">
                  <EmptyStateTitle>No payments yet</EmptyStateTitle>
                  <EmptyStateDescription>
                    Payments show here once a client settles an invoice.
                  </EmptyStateDescription>
                </EmptyState>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setWaiting((value) => !value)}
      >
        {waiting ? "Finish loading" : "Load again"}
      </button>
    </div>
  );
}
```

### Caption, total and selected row

A named table with a selected row and a total under it.

```tsx
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/merino-ui/table";

const orders = [
  { id: "ORD-311", client: "Northwind Traders", amount: "€1,240.00" },
  { id: "ORD-310", client: "Lumen Studio", amount: "€860.50" },
  { id: "ORD-309", client: "Harbour & Co", amount: "€2,015.00" },
];

export function Example() {
  return (
    <Table aria-label="Recent orders" striped className="max-w-xl">
      <TableCaption>Recent orders</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Order</TableHead>
          <TableHead>Client</TableHead>
          <TableHead align="end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order, index) => (
          <TableRow key={order.id} selected={index === 1}>
            <TableHead scope="row" className="text-fg">
              {order.id}
            </TableHead>
            <TableCell>{order.client}</TableCell>
            <TableCell numeric>{order.amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>Total</TableCell>
          <TableCell numeric>€4,115.50</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `density` | `"compact" \| "standard" \| "comfortable"` |  | Table: row height and padding. Follows the page's data-density when omitted. |
| `striped` | `boolean` | `false` | Table: tints every second body row. |
| `stickyHeader` | `boolean` | `false` | Table: keeps the header row at the top of the scroll area. Give Table a max height, such as max-h-96, so it scrolls. |
| `selected` | `boolean` | `false` | TableRow: styles the row as chosen through data-selected. It holds no selection state. |
| `align` | `"start" \| "center" \| "end"` | `"start"` | TableHead and TableCell: text alignment. Defaults to start. |
| `numeric` | `boolean` | `false` | TableCell: right-aligns and uses figures of equal width. |
| `scope` | `"col" \| "row" \| "colgroup" \| "rowgroup"` | `"col"` | TableHead: defaults to col. Use row for the first cell of a body row. |
| `tableRef` | `Ref<HTMLTableElement>` |  | Table: points at the inner table element. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Every part except Table: render another element. |
| `className` | `string` |  | Every part: merged last. On Table it lands on the scroll wrapper. |
| `style` | `CSSProperties` |  | Every part: applied to its element; on Table, the scroll wrapper. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop on every part; Table's points at the scroll wrapper. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Focuses the scroll area. |
| Arrow keys, Page Up, Page Down, Home, End | Scroll the table while the scroll area has focus. |

## Accessibility

- Real table, row and cell elements, so assistive technology reads headers with each cell.
- The scroll area is focusable so a wide table can scroll without a mouse; it becomes a named region when you pass aria-label or aria-labelledby.
- Name every table, with TableCaption or aria-label. Use TableHead with scope="row" for the first cell of a row that names it.
- Selected is shown by a tint only; if the selection matters, add a visible mark or a checkbox column.

## Motion

Row hover colour fades over --merino-dur-fast. With reduced motion the change is a short linear fade.

## Responsive

The table is full width and scrolls sideways inside its wrapper when columns do not fit; header cells never wrap.

## Notes for AI

- Compose Table, TableHeader, TableBody, TableRow, TableHead and TableCell, in that nesting; TableCaption and TableFooter are optional.
- Always pass aria-label or a TableCaption so the table has a name.
- This table has no sorting, selection or paging. For sorting and selection use the Pro data table; for paging pair it with the pagination item.
- Use numeric on TableCell and align="end" on its TableHead for columns of numbers.
- className, style and ref go to the scroll wrapper, not the table element; use tableRef for the table.

## Related

Links to read next; none of them is installed with this item.

- `data-table`
- [Pagination](https://merino-ui.com/pagination/markdown) (`pagination`)

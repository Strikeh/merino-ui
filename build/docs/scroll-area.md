# Scroll area

> A region that scrolls natively, with a thin scrollbar that appears on use and faded edges where there is more to see.

Item `scroll-area` · component · category `layout` · free (MIT)

## When to use

- A panel, list or table with a fixed height whose content is longer than the room.
- A row of chips or tabs wider than its container.
- Content that should keep native scrolling, touch and keyboard, with a quieter scrollbar.

## When not to use

- The page itself; let the browser scroll it.
- A long list that needs virtualisation; a scroll area does not recycle rows.
- Content that fits; skip the wrapper.

## Install

```sh
npx shadcn@latest add @merino-ui/scroll-area
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/scroll-area.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { ScrollArea } from "@/components/merino-ui/scroll-area";

export function ChangeLog() {
  return (
    <ScrollArea aria-label="Release notes" className="h-48 w-80 rounded-card border border-border">
      <ul className="grid gap-2 p-3 text-ui-sm">
        <li>2.4 adds CSV export.</li>
        <li>2.3 fixes the date picker on Safari.</li>
        <li>2.2 speeds up the invoice list.</li>
        <li>2.1 adds dark mode.</li>
      </ul>
    </ScrollArea>
  );
}
```

## Examples

### Long list

A fixed-height list of orders that scrolls vertically.

```tsx
import { ScrollArea } from "@/components/merino-ui/scroll-area";

const orders = [
  "Order 4821 · Ghent",
  "Order 4822 · Antwerp",
  "Order 4823 · Leuven",
  "Order 4824 · Bruges",
  "Order 4825 · Namur",
  "Order 4826 · Liège",
  "Order 4827 · Mechelen",
  "Order 4828 · Hasselt",
];

export function Example() {
  return (
    <ScrollArea aria-label="Recent orders" className="h-40 w-64 rounded-card border border-border">
      <ul className="divide-y divide-border text-ui-sm">
        {orders.map((order) => (
          <li key={order} className="px-3 py-2">
            {order}
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}
```

### Both directions

A wide table scrolls sideways and down inside a small box.

```tsx
import { ScrollArea } from "@/components/merino-ui/scroll-area";

const quarters = ["Q1", "Q2", "Q3", "Q4"];
const regions = ["Flanders", "Wallonia", "Brussels", "Luxembourg", "Limburg", "Namur"];

export function Example() {
  return (
    <ScrollArea
      orientation="both"
      aria-label="Sales by region and quarter"
      className="h-36 w-72 rounded-card border border-border"
    >
      <table className="w-[40rem] text-ui-sm">
        <thead>
          <tr>
            <th className="px-3 py-2 text-start">Region</th>
            {quarters.map((quarter) => (
              <th key={quarter} className="px-3 py-2 text-end">
                {quarter}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {regions.map((region, row) => (
            <tr key={region}>
              <td className="px-3 py-2">{region}</td>
              {quarters.map((quarter, column) => (
                <td key={quarter} className="px-3 py-2 text-end tabular-nums">
                  {(row + 3) * (column + 4) * 1200}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollArea>
  );
}
```

### Without edge fade

fade={false} keeps the text at full strength up to the edge.

```tsx
import { ScrollArea } from "@/components/merino-ui/scroll-area";

export function Example() {
  return (
    <ScrollArea
      fade={false}
      aria-label="Terms"
      className="h-32 w-72 rounded-card border border-border bg-surface-sunken"
    >
      <p className="p-3 text-ui-sm leading-ui-body text-fg-muted">
        Cancel at any time before the renewal date. Refunds for the current period are issued within
        five working days. Seats added mid-period are prorated to the renewal date. Data stays
        available for thirty days after cancellation and can be exported from the settings page at
        any point in that period.
      </p>
    </ScrollArea>
  );
}
```

### Sideways

A single row that scrolls left and right and fades at the edges.

```tsx
import { ScrollArea } from "@/components/merino-ui/scroll-area";

const tags = ["Roasters", "Grinders", "Filters", "Kettles", "Scales", "Mugs", "Beans", "Servers"];

export function Example() {
  return (
    <ScrollArea
      orientation="horizontal"
      aria-label="Categories"
      className="w-full max-w-sm rounded-card border border-border bg-surface text-ui-sm text-fg"
    >
      <ul className="flex w-max gap-6 p-4">
        {tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
    </ScrollArea>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal" \| "both"` | `"vertical"` | Which directions get a scrollbar. |
| `fade` | `boolean` | `true` | Fades the content at an edge that has more to scroll to. |
| `aria-label` | `string` |  | Names the scrolling region. Pass it, or aria-labelledby, whenever the content scrolls. |
| `viewportClassName` | `string` |  | Classes for the scrolling viewport, such as padding. |
| `className` | `string` |  | Merged last on the root. Give the root a height or max-height, or nothing scrolls. |
| `style` | `CSSProperties` |  | Applied to the root. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop that points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab, Shift+Tab | Moves focus into the region when it scrolls, then through the controls inside it. |
| Arrow keys, Page Up, Page Down, Home, End | Scrolls the focused region natively. |

## Accessibility

- The viewport is the browser's own scroll container, so wheel, touch, find in page and keyboard scrolling keep working.
- A region that scrolls is focusable, so keyboard users can scroll it; name it with aria-label.
- The scrollbar is presentational and hidden from assistive technology.

## Motion

The scrollbar fades in over --merino-dur-fast when the pointer is over the area or it scrolls, and stays visible on touch screens. Content that fits has none. Its thumb thickens under the pointer, also over --merino-dur-fast. With reduced motion both are short cuts. The edge fade follows the scroll position without animation.

## Responsive

Fills the width of its container and takes its height from the className you give it. On coarse pointers the scrollbar stays visible.

## Notes for AI

- Always give the root a height or max-height, such as className="h-64".
- Pass an aria-label that says what scrolls, such as "Recent orders".
- Use viewportClassName for padding so the scrollbar stays at the edge of the box.

## Related

Links to read next; none of them is installed with this item.

- [Table](https://merino-ui.com/table/markdown) (`table`)
- [Tabs](https://merino-ui.com/tabs/markdown) (`tabs`)
- [Card](https://merino-ui.com/card/markdown) (`card`)

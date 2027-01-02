# Scroll area

> A box that scrolls the browser's own way under a slim scrollbar with a thumb you can drag, and fades softly where there is more to see.

Item `scroll-area`, kind component, category `layout`, free (MIT).

## When to use

- A panel, list, log or table with a fixed or maximum height whose content is longer than the room.
- A row of files, days or chips wider than its container.
- A drawing or a wide table that scrolls both ways inside a small box.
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
    <ScrollArea
      aria-label="Release notes"
      className="h-48 w-80 rounded-card border border-hairline"
    >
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

### Go to the newest line

viewportRef scrolls the log, and data-overflow-y-end hides the button at the end.

Also needs `icon-button`: `npx shadcn@latest add @merino-ui/icon-button`.

```tsx
"use client";

import { useRef } from "react";
import { usePrefersReducedMotion } from "@/components/merino-ui/core";
import { IconButton } from "@/components/merino-ui/icon-button";
import { ScrollArea } from "@/components/merino-ui/scroll-area";

const lines = [
  ["9:02:11", "Checked out release 4.2"],
  ["9:02:14", "Installed 812 packages"],
  ["9:02:39", "Types checked, no errors"],
  ["9:03:20", "1,204 tests passed"],
  ["9:03:58", "Built the shop in 38 s"],
  ["9:04:06", "Uploaded 96 files"],
  ["9:04:09", "Moved prices to the new table"],
  ["9:04:21", "Warmed up three servers"],
  ["9:04:30", "Sent 10% of visitors to 4.2"],
  ["9:09:30", "No new errors in 5 min"],
  ["9:09:31", "Sent everyone to 4.2"],
] as const;

/** The button reads data-overflow-y-end off the area before it, so it shows only while lines are left. */
export function Example() {
  const log = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  const showNewest = () => {
    log.current?.scrollTo({
      top: log.current.scrollHeight,
      behavior: reduced ? "auto" : "smooth",
    });
    // The button goes away at the end and would take the focus with it.
    log.current?.focus({ preventScroll: true });
  };

  return (
    <div className="relative w-full max-w-96">
      <ScrollArea
        aria-label="Release log"
        viewportRef={log}
        className="peer h-60 rounded-card border border-hairline bg-surface"
      >
        <ol className="grid gap-2.5 p-4 text-ui-sm">
          {lines.map(([time, text]) => (
            <li key={time} className="flex gap-4">
              <time className="shrink-0 text-fg-muted tabular-nums">{time}</time>
              <span>{text}</span>
            </li>
          ))}
        </ol>
      </ScrollArea>
      <IconButton
        label="Go to the newest line"
        variant="secondary"
        size="sm"
        className="invisible absolute end-4 bottom-3 opacity-0 [transition:opacity_var(--merino-dur-base),visibility_var(--merino-dur-base)] peer-data-overflow-y-end:visible peer-data-overflow-y-end:opacity-100"
        onClick={showNewest}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4 shrink-0 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5]"
        >
          <path d="M8 3v10M4 9l4 4 4-4" />
        </svg>
      </IconButton>
    </div>
  );
}
```

### Sideways, day by day

A row that stops at a day through the browser's own scroll snap.

```tsx
"use client";

import { useState } from "react";
import { cn } from "@/components/merino-ui/core";
import { ScrollArea } from "@/components/merino-ui/scroll-area";

const days = [
  { day: "Mon", date: 11, free: 3 },
  { day: "Tue", date: 12, free: 1 },
  { day: "Wed", date: 13, free: 0 },
  { day: "Thu", date: 14, free: 4 },
  { day: "Fri", date: 15, free: 2 },
  { day: "Mon", date: 18, free: 6 },
  { day: "Tue", date: 19, free: 0 },
  { day: "Wed", date: 20, free: 5 },
  { day: "Thu", date: 21, free: 2 },
  { day: "Fri", date: 22, free: 4 },
] as const;

/** The row stops at a day: snap classes go on the viewport and the days, as on any scroller. */
export function Example() {
  const [chosen, setChosen] = useState<number>(12);
  return (
    <ScrollArea
      orientation="horizontal"
      aria-label="Days in January"
      className="w-full max-w-96 rounded-card border border-hairline bg-surface text-ui-sm text-fg"
      viewportClassName="snap-x"
    >
      {/* The room under the days is the scrollbar's. */}
      <ul className="flex w-max gap-2 p-4 pb-5">
        {days.map(({ day, date, free }) => (
          <li key={date} className="snap-start">
            <button
              type="button"
              aria-pressed={date === chosen}
              disabled={free === 0}
              onClick={() => setChosen(date)}
              className={cn(
                "grid w-18 justify-items-center gap-0.5 rounded-control border border-transparent py-2.5 disabled:text-fg-disabled",
                "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
                date === chosen
                  ? "bg-accent text-accent-fg"
                  : "bg-fill enabled:hover:bg-fill-hover",
              )}
            >
              <span className="text-ui-xs">{day}</span>
              <span className="text-ui-lg font-semibold tabular-nums">{date}</span>
              <span className="text-ui-xs">{free === 0 ? "Full" : `${free} free`}</span>
            </button>
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}
```

### Both directions

A drawing larger than its box, with a fade on every side that has more.

```tsx
import { ScrollArea } from "@/components/merino-ui/scroll-area";

const racks = [
  { name: "A", hue: "meadow", x: 56 },
  { name: "B", hue: "meadow", x: 128 },
  { name: "C", hue: "cobalt", x: 200 },
  { name: "D", hue: "cobalt", x: 272 },
  { name: "E", hue: "iris", x: 344 },
  { name: "F", hue: "iris", x: 416 },
] as const;

const rooms = [
  { name: "Cold room", detail: "4 °C", hue: "azure", x: 512, y: 56, width: 200, height: 104 },
  { name: "Packing", detail: "3 tables", hue: "ember", x: 512, y: 184, width: 200, height: 104 },
  { name: "Returns", detail: "18 boxes", hue: "rose", x: 512, y: 336, width: 200, height: 92 },
  { name: "Loading", detail: "Docks 1 to 4", hue: "jade", x: 56, y: 336, width: 404, height: 92 },
] as const;

const picks = [
  { x: 114, y: 116 },
  { x: 258, y: 212 },
  { x: 330, y: 148 },
  { x: 474, y: 244 },
] as const;

/** A drawing wider and taller than its box, moved about with two fingers, the wheel or either thumb. */
export function Example() {
  return (
    <ScrollArea
      orientation="both"
      aria-label="Warehouse plan"
      className="h-72 w-full max-w-md rounded-card border border-hairline bg-surface"
    >
      <svg
        role="img"
        aria-label="Racks A to F, the cold room, packing, returns and loading, with one order's route past four racks"
        width="768"
        height="480"
        viewBox="0 0 768 480"
        className="block max-w-none text-ui-xs"
      >
        <rect
          x="24.5"
          y="16.5"
          width="719"
          height="439"
          rx="12"
          className="fill-surface-sunken stroke-border-strong"
        />
        {racks.map(({ name, hue, x }) => (
          <g key={name} data-accent={hue}>
            <text x={x + 22} y="46" textAnchor="middle" className="fill-fg font-semibold">
              {name}
            </text>
            {[56, 104, 152, 200, 248].map((y) => (
              <rect
                key={y}
                x={x + 0.5}
                y={y + 0.5}
                width="43"
                height="39"
                rx="5"
                className="fill-accent-subtle stroke-accent-border"
              />
            ))}
          </g>
        ))}
        {rooms.map(({ name, detail, hue, x, y, width, height }) => (
          <g key={name} data-accent={hue}>
            <rect
              x={x + 0.5}
              y={y + 0.5}
              width={width - 1}
              height={height - 1}
              rx="8"
              className="fill-accent-subtle stroke-accent-border"
            />
            <text x={x + 16} y={y + 28} className="fill-accent-text text-ui-sm font-semibold">
              {name}
            </text>
            <text x={x + 16} y={y + 46} className="fill-fg-muted text-ui-xs">
              {detail}
            </text>
          </g>
        ))}
        {[104, 204, 304, 404].map((x) => (
          <path key={x} d={`M${x - 24} 455.5h48`} className="stroke-fg stroke-4" />
        ))}
        <path
          d="M258 336V312H114V116M258 312V212M330 312V148M258 312H474V244M474 312H486V236H512"
          className="fill-none stroke-fg stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
        />
        {picks.map(({ x, y }, index) => (
          <g key={x}>
            <circle cx={x} cy={y} r="10" className="fill-fg" />
            <text
              x={x}
              y={y + 4}
              textAnchor="middle"
              className="fill-fg-inverse font-semibold tabular-nums"
            >
              {index + 1}
            </text>
          </g>
        ))}
      </svg>
    </ScrollArea>
  );
}
```

### Sticky header and column

scrollbar="always" and fade={false} for a table whose head and first column stay.

```tsx
import { cn } from "@/components/merino-ui/core";
import { ScrollArea } from "@/components/merino-ui/scroll-area";

const shops = ["Ghent", "Antwerp", "Leuven", "Bruges", "Namur", "Liège", "Online"];

const stock = [
  ["Hand grinder", 12, 8, 3, 0, 5, 7, 64],
  ["Pour-over kettle", 6, 9, 4, 2, 0, 3, 41],
  ["Paper filters", 140, 96, 88, 52, 47, 61, 820],
  ["Glass server", 7, 0, 6, 4, 3, 2, 35],
  ["Brew scale", 11, 14, 5, 6, 2, 0, 58],
  ["Travel mug", 23, 31, 18, 12, 9, 15, 204],
  ["Milk jug", 9, 6, 0, 3, 4, 5, 47],
  ["Cleaning brush", 34, 27, 19, 16, 11, 13, 150],
] as const;

const head = "h-10 border-b border-hairline px-3 font-medium";

/** What stays put would fade too, so the fade is off and the scrollbars show that there is more. */
export function Example() {
  return (
    <ScrollArea
      orientation="both"
      fade={false}
      scrollbar="always"
      aria-label="Stock by shop"
      className="h-56 w-full max-w-md rounded-card border border-hairline bg-surface"
      viewportClassName="scroll-ps-40 scroll-pt-10"
    >
      <table className="w-max border-separate border-spacing-0 pe-2 pb-3 text-ui-sm text-fg">
        <thead className="sticky top-0 z-2 bg-surface">
          <tr>
            <th
              scope="col"
              className={cn(head, "sticky start-0 z-1 w-40 border-e bg-surface ps-4 text-start")}
            >
              In stock
            </th>
            {shops.map((shop) => (
              <th key={shop} scope="col" className={cn(head, "min-w-20 text-end")}>
                {shop}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {stock.map(([item, ...counts]) => (
            <tr key={item}>
              {/* On a scaled screen a pinned cell can end between two pixels. The line of its own colour under
                  it keeps what scrolls behind from showing there. */}
              <th
                scope="row"
                className="sticky start-0 z-1 h-9 border-e border-hairline bg-surface ps-4 pe-3 text-start font-normal shadow-[0_1px_0_var(--merino-surface)]"
              >
                {item}
              </th>
              {counts.map((count, shop) => (
                <td
                  key={shops[shop]}
                  className={cn(
                    "px-3 text-end tabular-nums",
                    count === 0 && "font-medium text-danger-text",
                  )}
                >
                  {count}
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

### Grows, then scrolls

A max height: the box follows its rows until it is full.

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/merino-ui/button";
import { ScrollArea } from "@/components/merino-ui/scroll-area";

const stops = [
  ["Bakery Vermeer", "Ghent"],
  ["Café Lumen", "Aalst"],
  ["Hotel Astor", "Brussels"],
  ["The Corner Desk", "Mechelen"],
  ["Studio Marlo", "Antwerp"],
  ["Library café", "Lier"],
  ["Bistro Noor", "Leuven"],
  ["Tea room Elm", "Tienen"],
] as const;

/** A max height instead of a height: the box is as tall as its rows until it reaches it. */
export function Example() {
  const [count, setCount] = useState(3);
  const route = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (route.current) route.current.scrollTop = route.current.scrollHeight;
  }, [count]);

  return (
    <div className="grid w-full max-w-80 gap-3">
      <ScrollArea
        aria-label="Stops on the route"
        viewportRef={route}
        className="max-h-52 rounded-card border border-hairline bg-surface"
      >
        <ol className="divide-y divide-hairline text-ui-sm">
          {stops.slice(0, count).map(([name, town]) => (
            <li key={name} className="flex justify-between gap-4 px-4 py-2.5">
              <span className="truncate font-medium">{name}</span>
              <span className="text-fg-muted">{town}</span>
            </li>
          ))}
        </ol>
      </ScrollArea>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="secondary"
          disabled={count === stops.length}
          onClick={() => setCount(count + 1)}
        >
          Add a stop
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={count === 1}
          onClick={() => setCount(count - 1)}
        >
          Take one off
        </Button>
      </div>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal" \| "both"` | `"vertical"` | Which directions get a scrollbar. |
| `fade` | `boolean` | `true` | Fades the content at an edge that has more to scroll to. |
| `scrollbar` | `"auto" \| "always"` | `"auto"` | When the scrollbar shows: auto on hover, while scrolling and on touch, always whenever there is more to scroll to. |
| `aria-label` | `string` |  | Names the scrolling region. Pass it, or aria-labelledby, whenever the content scrolls. |
| `viewportClassName` | `string` |  | Classes for the scrolling viewport, such as padding or scroll snap. |
| `viewportRef` | `Ref<HTMLDivElement>` |  | The element that scrolls, for scrollTo, scrollTop or a scroll listener. |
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
- What gets the focus stops clear of the faded edge.
- The scrollbar is presentational and hidden from assistive technology.

## Motion

The scrollbar fades in over --merino-dur-fast when the pointer is over the area or it scrolls, and stays visible on touch screens or with scrollbar="always". Content that fits has none. Its thumb thickens under the pointer, also over --merino-dur-fast. With reduced motion both are short cuts. The edge fade follows the scroll position without animation.

## Responsive

Fills the width of its container and takes its height, or its max height, from the className you give it. On coarse pointers the scrollbar stays visible.

## Notes for AI

- Always give the root a height or a max-height, such as className="h-64" or "max-h-64". With a max-height it is as tall as its content until it is full.
- Pass an aria-label that says what scrolls, such as "Recent orders".
- Use viewportClassName for padding so the scrollbar stays at the edge of the box. Leave 12px at the end side, or under a row, so nothing lies under the scrollbar.
- The root carries data-overflow-y-start, data-overflow-y-end, data-overflow-x-start and data-overflow-x-end while there is more on that side; style from those instead of listening to scroll.
- Set fade={false} when a header or column inside is sticky, or it fades with the rest.
- In a card with overflow-hidden, set [--merino-focus-ring:inset_0_0_0_2px_var(--merino-ring)] on the card so the focus ring is not cut off.

## Related

Links to read next; none of them is installed with this item.

- [Table](https://merino-ui.com/table/markdown) (`table`)
- [Tabs](https://merino-ui.com/tabs/markdown) (`tabs`)
- [Card](https://merino-ui.com/card/markdown) (`card`)

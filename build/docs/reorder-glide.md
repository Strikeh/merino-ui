# Reorder glide

> Items that change place glide to their new position instead of teleporting.

Item `reorder-glide`, kind motion, category `motion`, free (MIT).

## When to use

- A list that is sorted, filtered or reordered by a control or a drop.
- A leaderboard or ranking whose order changes.

## When not to use

- Rows that are only added or removed; use list-enter-leave.
- Lists with hundreds of rows; the hook measures every row.

## Install

```sh
npx shadcn@latest add @merino-ui/reorder-glide
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/reorder-glide.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`.

Import components/merino-ui/motion/reorder-glide.css in your global stylesheet, after merino-ui.css.

## Usage

```tsx
"use client";

import { useRef } from "react";
import { useReorderGlide } from "@/components/merino-ui/motion/reorder-glide";
import "@/components/merino-ui/motion/reorder-glide.css";

export function Ranking({ names }: { names: string[] }) {
  const ref = useRef<HTMLUListElement>(null);
  useReorderGlide(ref, names);
  return (
    <ul ref={ref} data-merino-glide>
      {names.map((name) => (
        <li key={name} data-glide-key={name}>
          {name}
        </li>
      ))}
    </ul>
  );
}
```

## Examples

### Sort by name

A button sorts the rows and each row glides to its new place.

```tsx
"use client";

import { useRef, useState } from "react";
import { useReorderGlide } from "@/components/merino-ui/motion/reorder-glide";
import "@/components/merino-ui/motion/reorder-glide.css";

export function Example() {
  const ref = useRef<HTMLUListElement>(null);
  const [asc, setAsc] = useState(true);
  const names = asc ? ["Ada", "Grace", "Linus"] : ["Linus", "Grace", "Ada"];
  useReorderGlide(ref, names);
  return (
    <div className="flex flex-col gap-2 text-ui-sm">
      <button
        type="button"
        className="h-8 w-fit rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setAsc((value) => !value)}
      >
        {asc ? "Sort Z to A" : "Sort A to Z"}
      </button>
      <ul ref={ref} aria-label="Names" data-merino-glide className="flex flex-col gap-1">
        {names.map((name) => (
          <li key={name} data-glide-key={name}>
            {name}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

### Wrapping tiles

Tiles in a wrapping row glide in two directions when they are shuffled.

```tsx
"use client";

import { useRef, useState } from "react";
import { useReorderGlide } from "@/components/merino-ui/motion/reorder-glide";
import "@/components/merino-ui/motion/reorder-glide.css";

export function Example() {
  const ref = useRef<HTMLDivElement>(null);
  const [tiles, setTiles] = useState(["A", "B", "C", "D"]);
  useReorderGlide(ref, tiles);
  return (
    <div className="flex flex-col gap-2 text-ui-sm">
      <button
        type="button"
        className="h-8 w-fit rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setTiles((list) => [...list.slice(1), list[0] ?? ""])}
      >
        Rotate
      </button>
      <div ref={ref} data-merino-glide className="flex w-32 flex-wrap gap-2">
        {tiles.map((tile) => (
          <span
            key={tile}
            data-glide-key={tile}
            className="size-14 rounded-card border border-hairline p-2"
          >
            {tile}
          </span>
        ))}
      </div>
    </div>
  );
}
```

## API

| Name | Type | Notes |
| --- | --- | --- |
| `ref` | `RefObject<HTMLElement \| null>` | useReorderGlide: the container whose direct children glide. |
| `order` | `readonly string[]` | useReorderGlide: the keys in their current order. The glide runs when it changes. |
| `data-glide-key` | `attribute` | Put a stable key on each direct child of the container. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Order is communicated by the DOM order, which changes at once; the glide is visual only.
- Move focus with the item if the person reordered with the keyboard.

## Motion

Each moved item starts where it stood just before the new order, also when the list itself has moved on the page, and glides to its new place over --merino-dur-slow with --merino-ease-standard, using transform. With reduced motion (system setting or data-motion="reduced") items change place at once.

## Responsive

Positions are measured in both directions just before and just after each new order, so it works for a column, a row or a wrapping grid.

## Notes for AI

- Call useReorderGlide(ref, keys) with the container ref and the current key order; give each child data-glide-key and mark the container data-merino-glide.
- Reorder the items in the DOM as usual; the hook only animates the difference.

## Related

Links to read next; none of them is installed with this item.

- [List enter and leave](https://merino-ui.com/list-enter-leave/markdown) (`list-enter-leave`)
- [Sliding indicator](https://merino-ui.com/sliding-indicator/markdown) (`sliding-indicator`)
- [Fold open](https://merino-ui.com/fold-open/markdown) (`fold-open`)

## Used by

Items whose own motion follows this recipe. A link only: the recipe is not part of their install.

- `data-table`
- `envelope`
- `sortable-list`

# Sliding indicator

> A bar under the active tab or link glides to the next one instead of jumping.

Item `sliding-indicator` · motion · category `motion` · free (MIT)

## When to use

- A tab strip, navigation bar or segmented control with one active item and an underline or bar.

## When not to use

- A filled pill that must change width and shape; the bar only changes position and length.
- Merino UI's tabs, which already include their indicator.

## Install

```sh
npx shadcn@latest add @merino-ui/sliding-indicator
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/sliding-indicator.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`.

Import components/merino-ui/motion/sliding-indicator.css in your global stylesheet, after merino-ui.css.

## Usage

```tsx
"use client";

import { useRef, useState } from "react";
import { useSlidingIndicator } from "@/components/merino-ui/motion/sliding-indicator";
import "@/components/merino-ui/motion/sliding-indicator.css";

export function Sections({ names }: { names: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(names[0]);
  useSlidingIndicator(ref, active);
  return (
    <div ref={ref} data-merino-indicator>
      {names.map((name) => (
        <button
          type="button"
          key={name}
          aria-pressed={name === active}
          data-active={name === active ? "true" : "false"}
          onClick={() => setActive(name)}
        >
          {name}
        </button>
      ))}
      <span data-part="indicator" aria-hidden="true" />
    </div>
  );
}
```

## Examples

### Navigation links

Links mark the current page with aria-current while the bar follows it.

```tsx
"use client";

import { useRef, useState } from "react";
import { useSlidingIndicator } from "@/components/merino-ui/motion/sliding-indicator";
import "@/components/merino-ui/motion/sliding-indicator.css";

export function Example() {
  const ref = useRef<HTMLElement>(null);
  const [page, setPage] = useState("Home");
  useSlidingIndicator(ref, page);
  return (
    <nav ref={ref} aria-label="Main" data-merino-indicator className="flex gap-4 text-ui-sm">
      {["Home", "Pricing", "Docs"].map((name) => (
        <a
          key={name}
          href={"#" + name}
          aria-current={page === name ? "page" : undefined}
          data-active={page === name ? "true" : "false"}
          className="h-9 leading-9 pointer-coarse:h-(--merino-hit-min) pointer-coarse:leading-(--merino-hit-min)"
          onClick={() => setPage(name)}
        >
          {name}
        </a>
      ))}
      <span data-part="indicator" aria-hidden="true" className="text-accent-text" />
    </nav>
  );
}
```

### Segmented control

Two options share one bar that moves between them.

```tsx
"use client";

import { useRef, useState } from "react";
import { useSlidingIndicator } from "@/components/merino-ui/motion/sliding-indicator";
import "@/components/merino-ui/motion/sliding-indicator.css";

export function Example() {
  const ref = useRef<HTMLDivElement>(null);
  const [view, setView] = useState("List");
  useSlidingIndicator(ref, view);
  return (
    <div
      ref={ref}
      role="group"
      aria-label="View"
      data-merino-indicator
      className="inline-flex gap-4 text-ui-sm"
    >
      {["List", "Grid"].map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={view === name}
          data-active={view === name ? "true" : "false"}
          className="h-9 pointer-coarse:min-h-(--merino-hit-min)"
          onClick={() => setView(name)}
        >
          {name}
        </button>
      ))}
      <span data-part="indicator" aria-hidden="true" className="text-accent-text" />
    </div>
  );
}
```

## API

| Name | Type | Notes |
| --- | --- | --- |
| `ref` | `RefObject<HTMLElement \| null>` | useSlidingIndicator: the container that holds the items and the indicator. |
| `active` | `unknown` | useSlidingIndicator: any value that changes when the active item changes. |
| `data-active` | `"true" \| "false"` | Put it on every item: "true" on the active one, "false" on the rest. The hook measures the active item and watches every marked item, so an inactive sibling that grows moves the bar. |
| `--merino-indicator-x / --merino-indicator-w` | `CSS variables` | Set by the hook on the container, in unitless pixels: the left offset and the width. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- The indicator is decoration (aria-hidden). The active item must also be exposed with aria-selected, aria-current or aria-pressed.
- Do not rely on the bar's colour alone to show which item is active.

## Motion

The bar slides and stretches over --merino-dur-base with --merino-ease-standard, using transform. It does not animate on first paint. With reduced motion (system setting or data-motion="reduced") the bar jumps to the new item.

## Responsive

The hook measures again when the container resizes, without a slide, so wrapping or a width change never leaves the bar behind.

## Notes for AI

- Call useSlidingIndicator(ref, activeId) with a ref to the container, mark every item with data-active ("true" on the active item, "false" on the others, never omitted), expose the selected one with aria-pressed, give each button type="button" and render a span with data-part="indicator" and aria-hidden inside it.
- Give the indicator a text colour class; it paints with currentColor.

## Related

Links to read next; none of them is installed with this item.

- [Step forward and back](https://merino-ui.com/step-forward-back/markdown) (`step-forward-back`)
- [Reorder glide](https://merino-ui.com/reorder-glide/markdown) (`reorder-glide`)
- [Press](https://merino-ui.com/press/markdown) (`press`)

## Used by

Items whose own motion follows this recipe. A link only: the recipe is not part of their install.

- [Tabs](https://merino-ui.com/tabs/markdown) (`tabs`)
- [On this page](https://merino-ui.com/on-this-page/markdown) (`on-this-page`)

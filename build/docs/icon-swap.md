# Icon swap

> Two icons share one spot and trade places with a quick scale, blur and fade.

Item `icon-swap`, kind motion, category `motion`, free (MIT).

## When to use

- A control whose icon changes with its state, such as copy and copied, or play and pause.
- A menu icon that turns into a close icon.

## When not to use

- A text label that changes; use text-swap.
- A status that draws a check; use check-draw.

## Install

```sh
npx shadcn@latest add @merino-ui/icon-swap
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/icon-swap.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`.

Import components/merino-ui/motion/icon-swap.css in your global stylesheet, after merino-ui.css.

## Usage

```tsx
"use client";

import "@/components/merino-ui/motion/icon-swap.css";

export function CopyButton({ copied, onCopy }: { copied: boolean; onCopy: () => void }) {
  return (
    <button type="button" aria-label={copied ? "Copied" : "Copy"} onClick={onCopy}>
      <span data-merino-icon-swap data-state={copied ? "b" : "a"} aria-hidden="true">
        <span data-icon="a">Copy</span>
        <span data-icon="b">Done</span>
      </span>
    </button>
  );
}
```

## Examples

### Menu and close

A menu button's two bars swap with a close mark as the menu opens.

```tsx
"use client";

import { useState } from "react";
import "@/components/merino-ui/motion/icon-swap.css";

export function Example() {
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      aria-label={open ? "Close menu" : "Open menu"}
      aria-expanded={open}
      className="inline-flex size-8 items-center justify-center rounded-button border border-(--merino-control-edge) bg-fill pointer-coarse:size-(--merino-hit-min)"
      onClick={() => setOpen((value) => !value)}
    >
      <span data-merino-icon-swap data-state={open ? "b" : "a"} aria-hidden="true">
        <span data-icon="a">=</span>
        <span data-icon="b">x</span>
      </span>
    </button>
  );
}
```

### Play and pause

The playback button swaps its icon and its accessible name together.

```tsx
"use client";

import { useState } from "react";
import "@/components/merino-ui/motion/icon-swap.css";

export function Example() {
  const [playing, setPlaying] = useState(false);
  return (
    <button
      type="button"
      aria-label={playing ? "Pause" : "Play"}
      className="inline-flex h-8 items-center gap-2 rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm pointer-coarse:min-h-(--merino-hit-min)"
      onClick={() => setPlaying((value) => !value)}
    >
      <span data-merino-icon-swap data-state={playing ? "b" : "a"} aria-hidden="true">
        <span data-icon="a">Play</span>
        <span data-icon="b">Pause</span>
      </span>
    </button>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `data-merino-icon-swap` | `attribute` |  | Put it on the wrapper that holds both icons. |
| `data-state` | `"a" \| "b"` | `"a"` | Which icon shows. |
| `data-icon` | `"a" \| "b"` |  | Put it on each of the two icons. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Both icons are decoration. Name the state in the button's accessible label, and change that label with the state.
- Put aria-hidden on the wrapper so the hidden icon is never announced.

## Motion

The leaving icon shrinks, blurs and fades while the arriving one does the reverse, over --merino-dur-base with --merino-ease-standard. With reduced motion (system setting or data-motion="reduced") the icons only cross-fade, with no scale or blur.

## Responsive

The wrapper is as large as the larger icon, so it keeps the button's size at any width.

## Notes for AI

- Stack two icons inside one wrapper with data-merino-icon-swap and give them data-icon="a" and "b".
- Switch data-state on the wrapper and update the button's aria-label to match.

## Related

Links to read next; none of them is installed with this item.

- [Check draw](https://merino-ui.com/check-draw/markdown) (`check-draw`)
- [Press](https://merino-ui.com/press/markdown) (`press`)
- [Text swap](https://merino-ui.com/text-swap/markdown) (`text-swap`)

## Used by

Items whose own motion follows this recipe. A link only: the recipe is not part of their install.

- [Copy button](https://merino-ui.com/copy-button/markdown) (`copy-button`)
- [Theme toggle](https://merino-ui.com/theme-toggle/markdown) (`theme-toggle`)
- [Password field](https://merino-ui.com/password-field/markdown) (`password-field`)
- [Latch button](https://merino-ui.com/latch-button/markdown) (`latch-button`)

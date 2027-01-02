# Grow from trigger

> A popup scales and fades out of the control that opened it, and back into it when it closes.

Item `grow-from-trigger`, kind motion, category `motion`, free (MIT).

## When to use

- A menu, popover or card that opens next to the control that triggered it.
- Any floating surface whose origin should be visible, so the eye follows the open.

## When not to use

- A surface that opens from a screen edge; use slide-from-edge.
- Content that pushes the layout open in place; use fold-open.

## Install

```sh
npx shadcn@latest add @merino-ui/grow-from-trigger
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/grow-from-trigger.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`.

Import components/merino-ui/motion/grow-from-trigger.css in your global stylesheet, after merino-ui.css.

## Usage

```tsx
"use client";

import { useState, type CSSProperties } from "react";
import "@/components/merino-ui/motion/grow-from-trigger.css";

export function Menu() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        Options
      </button>
      <div
        data-merino-grow
        data-state={open ? "open" : "closed"}
        inert={!open}
        style={{ "--merino-grow-origin": "top left" } as CSSProperties}
      >
        Rename, duplicate or archive.
      </div>
    </div>
  );
}
```

## Examples

### Origin at the right edge

A trigger on the right sets the origin to the top right corner.

```tsx
"use client";

import { type CSSProperties, useId, useState } from "react";
import "@/components/merino-ui/motion/grow-from-trigger.css";

export function Example() {
  const [open, setOpen] = useState(true);
  const panelId = useId();
  return (
    <div className="relative flex min-h-32 justify-end">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setOpen((value) => !value)}
      >
        Share
      </button>
      <div
        id={panelId}
        data-merino-grow
        data-state={open ? "open" : "closed"}
        inert={!open}
        style={{ "--merino-grow-origin": "top right" } as CSSProperties}
        className="absolute right-0 top-full mt-2 w-44 rounded-card border border-hairline bg-surface p-3 text-ui-sm"
      >
        Anyone with the link can view.
      </div>
    </div>
  );
}
```

### Closed by default

The surface starts closed and inert, then grows when the button is pressed.

```tsx
"use client";

import { useId, useState } from "react";
import "@/components/merino-ui/motion/grow-from-trigger.css";

export function Example() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setOpen((value) => !value)}
      >
        Details
      </button>
      <div
        id={panelId}
        data-merino-grow
        data-state={open ? "open" : "closed"}
        inert={!open}
        className="rounded-card border border-hairline bg-surface p-3 text-ui-sm"
      >
        Updated two hours ago.
      </div>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `data-merino-grow` | `attribute` |  | Put it on the popup surface. |
| `data-state` | `"open" \| "closed"` |  | Drives the transition. Keep the surface mounted so the exit can play. |
| `--merino-grow-origin` | `CSS variable` | `top left` | Transform origin, as a CSS origin such as "top right" or "12px 0". Point it at the trigger. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Set inert on the surface while it is closed, so a mounted but invisible popup is not focusable or announced.
- The recipe moves nothing but the surface; focus handling stays with the popup component.

## Motion

Opens over --merino-dur-base with --merino-ease-enter, scaling up from the origin and fading in; closes with --merino-ease-exit. With reduced motion (system setting or data-motion="reduced") it fades only, with no scale.

## Responsive

Independent of width. Set the origin from the trigger's side so it stays correct when the popup flips.

## Notes for AI

- Keep the popup mounted and toggle data-state between open and closed; add inert when closed.
- Set --merino-grow-origin on the surface to the corner nearest the trigger.
- Merino UI popovers and menus already animate this way; use this recipe for custom surfaces.

## Related

Links to read next; none of them is installed with this item.

- [Slide from edge](https://merino-ui.com/slide-from-edge/markdown) (`slide-from-edge`)
- [Fold open](https://merino-ui.com/fold-open/markdown) (`fold-open`)
- [Rise in](https://merino-ui.com/rise-in/markdown) (`rise-in`)

## Used by

Items whose own motion follows this recipe. A link only: the recipe is not part of their install.

- [Popover](https://merino-ui.com/popover/markdown) (`popover`)
- [Dropdown menu](https://merino-ui.com/dropdown-menu/markdown) (`dropdown-menu`)
- [Split button](https://merino-ui.com/split-button/markdown) (`split-button`)
- [Date picker](https://merino-ui.com/date-picker/markdown) (`date-picker`)
- [Time field](https://merino-ui.com/time-field/markdown) (`time-field`)
- [Context menu](https://merino-ui.com/context-menu/markdown) (`context-menu`)
- [Hover card](https://merino-ui.com/hover-card/markdown) (`hover-card`)

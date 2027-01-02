# Slide from edge

> A panel slides in from the left, right, top or bottom edge and back out the same way.

Item `slide-from-edge`, kind motion, category `motion`, free (MIT).

## When to use

- A side panel, drawer or bottom sheet anchored to one edge of its container.
- A toolbar or banner that enters from the top or bottom edge.

## When not to use

- A popup next to a trigger; use grow-from-trigger.
- Content that should push its neighbours; use fold-open.

## Install

```sh
npx shadcn@latest add @merino-ui/slide-from-edge
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/slide-from-edge.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`.

Import components/merino-ui/motion/slide-from-edge.css in your global stylesheet, after merino-ui.css.

## Usage

```tsx
import "@/components/merino-ui/motion/slide-from-edge.css";

export function SidePanel({ open }: { open: boolean }) {
  return (
    <aside
      aria-label="Filters"
      data-merino-slide
      data-edge="right"
      data-state={open ? "open" : "closed"}
      inert={!open}
      style={{ position: "absolute", insetBlock: 0, right: 0, width: "50%" }}
    >
      Filters
    </aside>
  );
}
```

## Examples

### Bottom sheet

A sheet pinned to the bottom edge slides up and down.

```tsx
"use client";

import { useId, useState } from "react";
import "@/components/merino-ui/motion/slide-from-edge.css";

export function Example() {
  const [open, setOpen] = useState(true);
  const panelId = useId();
  return (
    <div className="relative h-40 overflow-hidden rounded-card border border-hairline">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        className="m-2 h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setOpen((value) => !value)}
      >
        Toggle sheet
      </button>
      <div
        id={panelId}
        data-merino-slide
        data-edge="bottom"
        data-state={open ? "open" : "closed"}
        inert={!open}
        className="absolute inset-x-0 bottom-0 border-t border-hairline bg-surface p-3 text-ui-sm"
      >
        Choose a plan.
      </div>
    </div>
  );
}
```

### Left navigation

A navigation panel slides in from the left edge.

```tsx
"use client";

import { useId, useState } from "react";
import "@/components/merino-ui/motion/slide-from-edge.css";

export function Example() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className="relative h-40 overflow-hidden rounded-card border border-hairline">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        className="m-2 h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setOpen((value) => !value)}
      >
        Menu
      </button>
      <nav
        id={panelId}
        aria-label="Sections"
        data-merino-slide
        data-cover=""
        data-edge="left"
        data-state={open ? "open" : "closed"}
        inert={!open}
        className="absolute inset-y-0 left-0 w-40 border-r border-hairline bg-surface p-3 text-ui-sm"
      >
        Overview
      </nav>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `data-merino-slide` | `attribute` |  | Put it on the panel. The panel is positioned by your own classes. |
| `data-edge` | `"left" \| "right" \| "top" \| "bottom"` | `"right"` | The edge it slides from. Without it the panel only fades. |
| `data-state` | `"open" \| "closed"` |  | Drives the transition. Keep the panel mounted so the exit can play. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Set inert on the panel while it is closed so its controls are not reachable off screen.
- A modal panel still needs focus trapping and a labelled dialog role; this recipe only moves it.

## Motion

Slides its own width or height over --merino-dur-slow with --merino-ease-enter, and out over --merino-dur-base with --merino-ease-exit, fading with it. With reduced motion (system setting or data-motion="reduced") it only fades, with no slide.

## Responsive

The slide is a percentage of the panel's own size, so it works at any width. Clip the container with overflow-hidden when the panel sits inside a card.

## Notes for AI

- Keep the panel mounted; toggle data-state and add inert when closed.
- Choose the edge with data-edge; the panel's position classes should match that edge.
- Merino UI drawer already includes this motion; use the recipe for custom panels.

## Related

Links to read next; none of them is installed with this item.

- [Grow from trigger](https://merino-ui.com/grow-from-trigger/markdown) (`grow-from-trigger`)
- [Fold open](https://merino-ui.com/fold-open/markdown) (`fold-open`)
- [Rise in](https://merino-ui.com/rise-in/markdown) (`rise-in`)

## Used by

Items whose own motion follows this recipe. A link only: the recipe is not part of their install.

- [Drawer](https://merino-ui.com/drawer/markdown) (`drawer`)

# Drag and glide

> Content is dragged with a mouse or pen, then glides to rest or to a snap point without overshooting.

Item `drag-glide`, kind motion, category `motion`, free (MIT).

## When to use

- A row or canvas that a mouse should move the way a finger swipes it.
- Content that rests on fixed places, such as cards or pictures, and should settle on one after a flick.

## When not to use

- Lists whose order people change; use a reorder recipe.
- A page or panel that only needs to scroll; native scrolling is enough.

## Install

```sh
npx shadcn@latest add @merino-ui/drag-glide
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/drag-glide.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`.

Import components/merino-ui/motion/drag-glide.css in your global stylesheet, after merino-ui.css.

## Usage

```tsx
"use client";

import { useRef } from "react";
import { useDragGlide } from "@/components/merino-ui/motion/drag-glide";

export function Strip({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const glide = useDragGlide(ref, {
    onMove: ({ x }) => {
      if (ref.current) ref.current.scrollLeft = -x;
    },
  });
  return (
    <div
      ref={ref}
      className="flex gap-3 overflow-x-auto"
      onScroll={(event) => glide.setPosition({ x: -event.currentTarget.scrollLeft, y: 0 })}
    >
      {children}
    </div>
  );
}
```

## Examples

### Drag a scrolling row

A native scroller keeps touch and trackpad; a mouse can drag it too.

```tsx
"use client";

import { useRef } from "react";
import { useDragGlide } from "@/components/merino-ui/motion/drag-glide";
import "@/components/merino-ui/motion/drag-glide.css";

const orders = ["Order 2041", "Order 2042", "Order 2043", "Order 2044", "Order 2045", "Order 2046"];

export function Example() {
  const ref = useRef<HTMLUListElement>(null);
  const glide = useDragGlide(ref, {
    onMove: ({ x }) => {
      if (ref.current) ref.current.scrollLeft = -x;
    },
  });
  return (
    <ul
      ref={ref}
      // Focus on the list lets the arrow keys scroll it.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-label="Recent orders"
      className="flex w-full max-w-sm gap-2 overflow-x-auto pb-2"
      onScroll={(event) => glide.setPosition({ x: -event.currentTarget.scrollLeft, y: 0 })}
    >
      {orders.map((order) => (
        <li
          key={order}
          className="shrink-0 rounded-card border border-hairline bg-surface p-4 text-ui-sm text-fg"
        >
          {order}
        </li>
      ))}
    </ul>
  );
}
```

### Move a canvas

Both directions, inside bounds, resting where the flick ends.

```tsx
"use client";

import { useRef, useState } from "react";
import { useDragGlide } from "@/components/merino-ui/motion/drag-glide";
import "@/components/merino-ui/motion/drag-glide.css";

const bounds = { minX: -160, maxX: 0, minY: -80, maxY: 0 };

export function Example() {
  const ref = useRef<HTMLDivElement>(null);
  const [{ x, y }, setPosition] = useState({ x: 0, y: 0 });
  const glide = useDragGlide(ref, { axis: "both", bounds, onMove: setPosition });
  const reset = () => {
    glide.setPosition({ x: 0, y: 0 });
    setPosition({ x: 0, y: 0 });
  };
  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-2">
      <div
        ref={ref}
        className="h-40 w-full touch-none overflow-hidden rounded-card border border-hairline bg-surface-sunken"
      >
        <p
          className="w-max p-6 text-ui-sm text-fg"
          style={{ translate: `${x + 80}px ${y + 40}px` }}
        >
          Drag this floor plan
        </p>
      </div>
      <button
        type="button"
        className="rounded-button border border-(--merino-control-edge) bg-fill px-3 py-1.5 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)"
        onClick={reset}
      >
        Reset view
      </button>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `useDragGlide` | `(ref, { axis, bounds, snap, onMove, onRelease, touch }) => { setPosition, stop }` |  | Lets a mouse or pen drag the element in ref. The hook computes positions; you apply them in onMove. |
| `axis` | `"x" \| "y" \| "both"` | `"x"` | The directions the position follows the pointer in. |
| `bounds` | `{ minX?, maxX?, minY?, maxY? }` |  | Where the position may rest. A drag past them resists at 0.35 and a release returns. |
| `snap` | `(target, from) => point` |  | Turns the point a release would reach into the point it rests on; from is where the drag began. |
| `onMove` | `(position, phase) => void` |  | Every new position, with phase "drag", "glide" or "rest". |
| `onRelease` | `(velocity) => void` |  | Takes the release over: the hook rests where the drag ended and passes the speed in px per millisecond, so you can run your own glide. |
| `touch` | `boolean` | `false` | Lets a finger drag too. A swipe that sets off up or down stays with the page. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Dragging is a second way in: give the same content a button or native scrolling so it is reachable without a drag.
- A drag does not click the link or button it started on; a press that stays within 6 px still does.

## Motion

The content follows the pointer with no easing. On release it eases to rest over one to two and a half times --merino-dur-slow and never passes the resting point. With reduced motion (system setting or data-motion="reduced") there is no glide: it rests at once.

## Responsive

Mouse and pen; touch is left to native scrolling unless touch is set. Set touch-action on the element to the direction the page should still scroll.

## Notes for AI

- Import the stylesheet: without it the hook still drags, but releases rest at once.
- Positions follow the pointer, so for a native scroller scrollLeft is the negative of x. Call setPosition from its scroll handler to keep the two in step.
- Turn off scroll snapping while the element has data-merino-gliding, or the browser fights each position.
- Do not put a transition on the element in ref; the stylesheet uses its transition-duration to carry the glide time.

## Related

Links to read next; none of them is installed with this item.

- [Slide from edge](https://merino-ui.com/slide-from-edge/markdown) (`slide-from-edge`)
- [Reorder glide](https://merino-ui.com/reorder-glide/markdown) (`reorder-glide`)
- [Sliding indicator](https://merino-ui.com/sliding-indicator/markdown) (`sliding-indicator`)

## Used by

Items whose own motion follows this recipe. A link only: the recipe is not part of their install.

- `cover-flow`
- `deconstructed-carousel`
- `draggable-gallery`

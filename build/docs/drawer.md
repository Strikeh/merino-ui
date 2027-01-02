# Drawer

> A panel that slides in from the edge of the screen, modal with focus trap, scroll lock, Escape and swipe to dismiss, built from small parts you compose. A bottom sheet can rest at snap points such as part and full height.

Item `drawer`, kind component, category `overlays`, free (MIT).

## When to use

- Secondary content or a short task that keeps the page visible behind it, such as filters or a detail view.
- A bottom sheet for actions on a narrow screen.

## When not to use

- A decision that must be answered before anything else; use a dialog.
- A small hint attached to one control; use a popover or tooltip.

## Install

```sh
npx shadcn@latest add @merino-ui/drawer
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/drawer.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
import { Button } from "@/components/merino-ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/merino-ui/drawer";

export function FilterDrawer() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button />}>Filters</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Filters</DrawerTitle>
        <DrawerDescription>Narrow the list by status, owner and date.</DrawerDescription>
        <DrawerFooter>
          <DrawerClose render={<Button variant="ghost" />}>Reset</DrawerClose>
          <DrawerClose render={<Button variant="primary" />}>Apply filters</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
```

## Examples

### Left, non-modal

A navigation panel from the left that leaves the page behind it usable.

```tsx
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/merino-ui/drawer";

const button =
  "inline-flex h-(--merino-control-h-md) cursor-pointer items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)";

const link = "flex items-center pointer-coarse:min-h-(--merino-hit-min)";

export function Example() {
  return (
    <Drawer side="left" modal={false}>
      <DrawerTrigger className={button}>Open navigation</DrawerTrigger>
      <DrawerContent size="sm">
        <DrawerTitle>Navigation</DrawerTitle>
        <DrawerDescription>Jump to a section of the workspace.</DrawerDescription>
        <nav aria-label="Workspace" className="grid gap-1 text-ui-base text-fg">
          <a href="#projects" className={link}>
            Projects
          </a>
          <a href="#members" className={link}>
            Members
          </a>
          <a href="#billing" className={link}>
            Billing
          </a>
        </nav>
        <DrawerFooter>
          <DrawerClose className={button}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
```

### Bottom sheet

Slides up from the bottom without a corner button; the footer copies a sample link or closes it.

```tsx
"use client";

import { useState } from "react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/merino-ui/drawer";

const button =
  "inline-flex h-(--merino-control-h-md) cursor-pointer items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)";

const LINK = "https://example.com/reports/q1";

export function Example() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(LINK);
      setStatus("copied");
      setOpen(false);
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div className="grid justify-items-start gap-3">
      <Drawer side="bottom" open={open} onOpenChange={setOpen}>
        <DrawerTrigger className={button} onClick={() => setStatus("idle")}>
          Share link
        </DrawerTrigger>
        <DrawerContent showClose={false}>
          <DrawerTitle>Share this report</DrawerTitle>
          <DrawerDescription>
            Anyone with the link can read the Q1 report. Copy link puts {LINK} on your clipboard and
            closes the sheet.
          </DrawerDescription>
          {status === "failed" ? (
            <p className="text-ui-sm text-danger-text" role="alert">
              Could not copy. Select the address above and copy it by hand.
            </p>
          ) : null}
          <DrawerFooter>
            <button type="button" className={button} onClick={() => void copy()}>
              Copy link
            </button>
            <DrawerClose className={button}>Done</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      {status === "copied" ? (
        <p className="text-ui-sm text-fg-muted" role="status">
          Link copied.
        </p>
      ) : null}
    </div>
  );
}
```

### Controlled

Open state lives in your component, so any control can open the large drawer.

```tsx
"use client";

import { useState } from "react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
} from "@/components/merino-ui/drawer";

const button =
  "inline-flex h-(--merino-control-h-md) cursor-pointer items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)";

export function Example() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" className={button} onClick={() => setOpen(true)}>
        Order details
      </button>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent size="lg">
          <DrawerTitle>Order #4821</DrawerTitle>
          <DrawerDescription>Two items, delivered on 3 March to Rue Haute 12.</DrawerDescription>
          <DrawerFooter>
            <DrawerClose className={button}>Close</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <span className="text-ui-sm text-fg-muted" aria-live="polite">
        {open ? "Drawer open" : "Drawer closed"}
      </span>
    </div>
  );
}
```

### Snap points

A bottom sheet that rests at part height and opens to full height by dragging or by a button, with the snap point held in your state.

```tsx
"use client";

import { useState } from "react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
  type DrawerSnapPoint,
} from "@/components/merino-ui/drawer";

const button =
  "inline-flex h-(--merino-control-h-md) cursor-pointer items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)";

const PART = "20rem";
const SNAP_POINTS: DrawerSnapPoint[] = [PART, 1];

const orders = [
  { id: "ORD-2041", customer: "Harbour Bakery", total: "€ 412,00" },
  { id: "ORD-2042", customer: "Lindqvist Studio", total: "€ 1.280,50" },
  { id: "ORD-2043", customer: "Northgate Clinic", total: "€ 96,00" },
  { id: "ORD-2044", customer: "Atlas Print", total: "€ 2.115,00" },
  { id: "ORD-2045", customer: "Pelham Books", total: "€ 58,25" },
  { id: "ORD-2046", customer: "Kestrel Cycles", total: "€ 734,90" },
];

export function Example() {
  const [snap, setSnap] = useState<DrawerSnapPoint | null>(PART);
  const expanded = snap === 1;
  return (
    <Drawer side="bottom" snapPoints={SNAP_POINTS} snapPoint={snap} onSnapPointChange={setSnap}>
      <DrawerTrigger className={button}>Open orders</DrawerTrigger>
      <DrawerContent showClose={false}>
        <DrawerTitle>Today's orders</DrawerTitle>
        <DrawerDescription>
          Drag the sheet up for the full list, or use the button for the same step.
        </DrawerDescription>
        <ul className="grid gap-2 text-ui-base text-fg">
          {orders.map((order) => (
            <li
              key={order.id}
              className="flex justify-between rounded-control border border-(--merino-control-edge) bg-fill px-3 py-2"
            >
              <span>
                {order.id} <span className="ms-3">{order.customer}</span>
              </span>
              <span className="tabular-nums">{order.total}</span>
            </li>
          ))}
        </ul>
        <DrawerFooter>
          <button type="button" className={button} onClick={() => setSnap(expanded ? PART : 1)}>
            {expanded ? "Show less" : "Show all"}
          </button>
          <DrawerClose className={button}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `open` | `boolean` |  | Drawer: controlled state. Pair with onOpenChange. |
| `defaultOpen` | `boolean` |  | Drawer: initial state when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` |  | Drawer: called when it should open or close. |
| `modal` | `boolean` | `true` | Drawer: defaults to true. False leaves the page interactive. |
| `side` | `"right" \| "left" \| "bottom" \| "top"` | `"right"` | Drawer: edge it slides from, and the direction a swipe dismisses it. Defaults to right. On a right-to-left page right and left swap. |
| `snapPoints` | `(number \| string)[]` |  | Drawer: heights a bottom sheet rests at, such as ["20rem", 1] for part and full height. A number up to 1 is a share of the viewport height, a larger number is pixels, a string is px or rem. Only a bottom drawer takes them; without them the sheet is as tall as its content. |
| `snapPoint` | `number \| string \| null` |  | Drawer: controlled snap point. Pair with onSnapPointChange. |
| `defaultSnapPoint` | `number \| string \| null` | `snapPoints[0]` | Drawer: initial snap point when uncontrolled. Defaults to the first of snapPoints. |
| `onSnapPointChange` | `(snapPoint: number \| string \| null) => void` |  | Drawer: called when a drag or your own state moves the sheet to another snap point. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | DrawerContent: width of a side drawer or maximum height of a top or bottom one. Defaults to md. |
| `showClose` | `boolean` | `true` | DrawerContent: corner close button. Defaults to true. |
| `closeLabel` | `string` | `"Close"` | Name of the close button in the corner. |
| `container` | `HTMLElement \| ref` |  | DrawerContent: mount point. Use it to inherit a themed subtree. |
| `initialFocus` | `boolean \| ref \| function` |  | DrawerContent: element to focus on open. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | DrawerTrigger and DrawerClose: render your own button or link. |
| `className` | `string` |  | Every part: merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Every part: applied to its element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop on every part; DrawerContent's points at the drawer element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Escape | Closes the drawer and returns focus to the trigger. |
| Tab, Shift+Tab | Cycles focus inside the drawer; it never leaves while modal. |
| Enter, Space | Opens from the trigger; presses the focused button. |

## Accessibility

- Popup has role=dialog and aria-modal, named by DrawerTitle and described by DrawerDescription.
- Focus moves into the drawer on open and returns to the trigger on close.
- The page behind is inert while the drawer is modal.
- Swiping towards the edge dismisses it, as a convenience; Escape and the close button always work.
- With snap points, dragging is a pointer convenience: give people a button that sets snapPoint so the keyboard reaches full height too.
- Always include a DrawerTitle.

## Motion

The scrim fades in and the panel slides in from its edge on --merino-spring-enter; it leaves faster along --merino-dur-slow. A swipe moves the panel with the finger without a transition; let go too early to dismiss it, the panel eases back on --merino-spring-layout. With snap points the sheet moves between heights on the same spring. With reduced motion the panel does not move: it only fades over a short duration, and a panel let go early or a snapped sheet jumps straight to its place.

## Responsive

A side drawer is a fixed width capped at the viewport width; top and bottom drawers span the full width and scroll when taller than their size cap. A bottom sheet with snap points scrolls only at full height, so below it a finger drag up opens the sheet instead of scrolling it. Footer buttons stack on narrow screens.

## Notes for AI

- Compose Drawer, DrawerTrigger, DrawerContent, DrawerTitle, DrawerDescription and DrawerFooter; the title is required for accessibility.
- Set side on Drawer, not on DrawerContent: the swipe direction follows it.
- Use render={<Button />} on DrawerTrigger and DrawerClose to reuse the button item.
- Pass container when the drawer must follow a themed subtree: portalled content is outside it otherwise.
- Control it with open and onOpenChange, or leave both off and let the trigger drive it.
- Snap points apply to side="bottom" only. Pass snapPoints={["20rem", 1]} for part and full height, and add a button that sets snapPoint, since dragging is not available from a keyboard.

## Related

Links to read next; none of them is installed with this item.

- [Dialog](https://merino-ui.com/dialog/markdown) (`dialog`)
- [Popover](https://merino-ui.com/popover/markdown) (`popover`)
- `app-sidebar`

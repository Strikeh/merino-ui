# Tooltip

> A short label that appears when a control is hovered or focused, positioned beside it and never taking focus.

Item `tooltip`, kind component, category `overlays`, free (MIT).

## When to use

- Naming an icon-only button.
- Adding a short hint or a keyboard shortcut to a control whose purpose is already clear.

## When not to use

- Anything a person must read to continue; put it in the page, a field description or an alert.
- Interactive content such as links or buttons; use a popover.
- Touch-only flows: tooltips do not open on touch, so never hide essential information in one.

## Install

```sh
npx shadcn@latest add @merino-ui/tooltip
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/tooltip.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `kbd`. npm packages: `@base-ui/react`.

## Usage

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
import { Button } from "@/components/merino-ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipShortcut,
  TooltipTrigger,
} from "@/components/merino-ui/tooltip";

export function SaveHint() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger render={<Button />}>Save</TooltipTrigger>
        <TooltipContent>
          Save changes <TooltipShortcut keys="Mod S" />
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
```

## Examples

### Icon buttons

Tooltips name icon-only triggers; the trigger keeps its own aria-label.

```tsx
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/merino-ui/tooltip";

export function Example() {
  return (
    <TooltipProvider delay={200}>
      <div className="flex min-h-24 items-end gap-3 px-6 pt-10">
        {["Edit", "Duplicate"].map((action) => (
          <Tooltip key={action}>
            <TooltipTrigger
              aria-label={action}
              className="inline-flex size-9 items-center justify-center rounded-button border border-(--merino-control-edge) bg-piece shadow-ui-lift text-fg pointer-coarse:size-(--merino-hit-min)"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <circle cx="8" cy="8" r="5" />
              </svg>
            </TooltipTrigger>
            <TooltipContent>{action}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
```

### Controlled open state

open and onOpenChange let the parent read or drive the tooltip.

```tsx
"use client";

import { useState } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/merino-ui/tooltip";

export function Example() {
  const [open, setOpen] = useState(false);
  return (
    <TooltipProvider>
      <div className="flex min-h-24 items-end gap-4 px-6 pt-10">
        <Tooltip open={open} onOpenChange={setOpen}>
          <TooltipTrigger className="rounded-button border border-(--merino-control-edge) bg-piece shadow-ui-lift px-3 py-2 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)">
            Export report
          </TooltipTrigger>
          <TooltipContent side="bottom" arrow>
            Downloads a CSV of this month
          </TooltipContent>
        </Tooltip>
        <p className="text-ui-sm text-fg-muted" aria-live="polite">
          Tooltip is {open ? "open" : "closed"}.
        </p>
      </div>
    </TooltipProvider>
  );
}
```

### Truncated names

A cut file name shows in full on hover and focus.

```tsx
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/merino-ui/tooltip";

const files = [
  "Annual report 2026, final version for the board.pdf",
  "Supplier agreement Harbour and Co, signed copy.pdf",
];

export function Example() {
  return (
    <TooltipProvider>
      <ul className="w-64 max-w-full divide-y divide-hairline rounded-card border border-hairline bg-surface text-ui-base text-fg">
        {files.map((file) => (
          <li key={file} className="flex">
            <Tooltip>
              {/* The full name stays in the link, so screen readers never get the cut one. */}
              <TooltipTrigger
                render={<a href="#file" />}
                className="block min-w-0 flex-1 truncate px-3 py-2.5 hover:bg-surface-hover pointer-coarse:py-3"
              >
                {file}
              </TooltipTrigger>
              <TooltipContent>{file}</TooltipContent>
            </Tooltip>
          </li>
        ))}
      </ul>
    </TooltipProvider>
  );
}
```

### Why a button is disabled

The disabled button stays focusable, so its tooltip can give the reason.

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
import { Button } from "@/components/merino-ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/merino-ui/tooltip";

export function Example() {
  return (
    <TooltipProvider>
      <div className="flex min-h-24 flex-col items-center justify-end gap-3">
        <Tooltip>
          {/* focusableWhenDisabled keeps the button reachable, so the reason can be read. */}
          <TooltipTrigger render={<Button variant="primary" disabled focusableWhenDisabled />}>
            Send invoice
          </TooltipTrigger>
          <TooltipContent>Add a client email first</TooltipContent>
        </Tooltip>
        <p className="text-ui-sm text-fg-muted">The client has no email address yet.</p>
      </div>
    </TooltipProvider>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `open` | `boolean` |  | Tooltip: controlled state. Pair with onOpenChange. |
| `defaultOpen` | `boolean` | `false` | Tooltip: initial state when uncontrolled. Defaults to false. |
| `onOpenChange` | `(open: boolean) => void` |  | Tooltip: called when it should open or close. |
| `disabled` | `boolean` | `false` | Tooltip: never opens. |
| `delay` | `number` | `400` | TooltipProvider: milliseconds before the first hover opens a tooltip. Defaults to 400. |
| `closeDelay` | `number` | `0` | TooltipProvider: milliseconds before a tooltip closes. Defaults to 0. |
| `timeout` | `number` | `400` | TooltipProvider: window in which the next tooltip opens instantly. Defaults to 400. |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | `"top"` | TooltipContent: preferred side; flips when there is no room. Defaults to top. |
| `align` | `"start" \| "center" \| "end"` | `"center"` | TooltipContent: alignment along the trigger. Defaults to center. |
| `sideOffset` | `number` | `8` | TooltipContent: gap in px from the trigger. Defaults to 8. |
| `arrow` | `boolean` | `false` | TooltipContent: shows an arrow pointing at the trigger. Defaults to false. |
| `container` | `HTMLElement \| ref` |  | TooltipContent: mount point. Use it to inherit a themed subtree. |
| `anchor` | `Element \| ref \| null` |  | TooltipContent: points at this element instead of a trigger, for one tooltip shared by many small elements, such as the squares of a chart. Control it with open; the pointer passes through it to what lies under it. Each element still needs its own accessible name. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | TooltipTrigger: render your own button or link. |
| `className` | `string` |  | Every part: merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | TooltipContent and TooltipTrigger: applied to the element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop on every part; TooltipContent's points at the tooltip element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Focusing the trigger opens the tooltip; moving focus away closes it. |
| Escape | Closes the open tooltip without moving focus. |

## Accessibility

- The popup has role=tooltip and the trigger points to it with aria-describedby while it is open.
- The tooltip never takes focus and is not a tab stop.
- It opens on keyboard focus as well as hover, and Escape dismisses it.
- A tooltip describes; it does not name. An icon-only trigger still needs its own aria-label.
- Never put essential information only in a tooltip: touch devices do not show it.

## Motion

Fades over --merino-enter-fade and scales from --merino-enter-scale with --merino-spring-enter, leaving faster. With reduced motion there is no scale, only a short fade.

## Responsive

Width follows its text up to 16 rem and wraps beyond that. It flips to the opposite side when the chosen side has no room and stays inside the viewport.

## Notes for AI

- Wrap a region once in TooltipProvider so neighbouring tooltips share their delay, then compose Tooltip, TooltipTrigger and TooltipContent.
- Use render={<Button />} on TooltipTrigger to reuse the button item; give icon-only triggers an aria-label.
- Keep content to a few words. Use TooltipShortcut inside TooltipContent for a key hint.
- Pass container when the tooltip must follow a themed subtree: portalled content is outside it otherwise.

## Related

Links to read next; none of them is installed with this item.

- [Popover](https://merino-ui.com/popover/markdown) (`popover`)
- [Dropdown menu](https://merino-ui.com/dropdown-menu/markdown) (`dropdown-menu`)

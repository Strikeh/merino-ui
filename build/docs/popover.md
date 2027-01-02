# Popover

> A floating panel anchored to a trigger, with collision-aware placement, Escape and outside-click dismissal and focus return, built from small parts you compose.

Item `popover`, kind component, category `overlays`, free (MIT).

## When to use

- Extra content or a small form that belongs to one control and should stay next to it.
- A short explanation with an action, which a tooltip cannot hold.

## When not to use

- A list of commands; use the dropdown menu.
- A label that only names a control; use a tooltip.
- A task that needs the person's full attention; use a dialog.

## Install

```sh
npx shadcn@latest add @merino-ui/popover
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/popover.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
import { Button } from "@/components/merino-ui/button";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/merino-ui/popover";

export function ShareLink() {
  return (
    <Popover>
      <PopoverTrigger render={<Button />}>Share</PopoverTrigger>
      <PopoverContent align="start">
        <PopoverTitle>Share this report</PopoverTitle>
        <PopoverDescription>Anyone on your team with the link can view it.</PopoverDescription>
        <PopoverClose render={<Button size="sm" />}>Done</PopoverClose>
      </PopoverContent>
    </Popover>
  );
}
```

## Examples

### Controlled rename form

open and onOpenChange let a form inside the popover close it after saving.

```tsx
"use client";

import { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/merino-ui/popover";

export function Example() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Quarterly revenue");
  return (
    <div className="flex items-center gap-3">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)">
          Rename report
        </PopoverTrigger>
        <PopoverContent align="start">
          <PopoverTitle>Rename report</PopoverTitle>
          <PopoverDescription>The new name appears in every shared link.</PopoverDescription>
          <form
            className="grid gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              setOpen(false);
            }}
          >
            <label htmlFor="report-name" className="text-ui-sm text-fg-muted">
              Report name
            </label>
            <input
              id="report-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="h-9 rounded-button border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-3 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
            />
            <button
              type="submit"
              className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
            >
              Save name
            </button>
          </form>
        </PopoverContent>
      </Popover>
      <p className="text-ui-base text-fg">{name}</p>
    </div>
  );
}
```

### Modal confirmation

modal traps focus and blocks the page while a destructive choice is pending.

```tsx
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/merino-ui/popover";

export function Example() {
  return (
    <Popover modal>
      <PopoverTrigger className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)">
        Discard draft
      </PopoverTrigger>
      <PopoverContent size="sm" align="start">
        <PopoverTitle>Discard this draft?</PopoverTitle>
        <PopoverDescription>
          Your 3 unsaved edits to the Q3 plan will be lost. Focus stays inside until you choose.
        </PopoverDescription>
        <div className="flex justify-end gap-2">
          <PopoverClose className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)">
            Keep editing
          </PopoverClose>
          <PopoverClose className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)">
            Discard
          </PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  );
}
```

### Hint with an arrow

A large popover opening above its trigger with an arrow, used for short help text.

```tsx
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/merino-ui/popover";

export function Example() {
  return (
    <div className="flex min-h-32 items-end">
      <Popover>
        <PopoverTrigger
          aria-label="About the billing cycle"
          className="inline-flex h-9 items-center justify-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:size-(--merino-hit-min)"
        >
          ?
        </PopoverTrigger>
        <PopoverContent size="lg" side="top" sideOffset={12} arrow>
          <PopoverTitle>Billing cycle</PopoverTitle>
          <PopoverDescription>
            Invoices are issued on the first of each month and cover the previous 30 days of usage.
          </PopoverDescription>
        </PopoverContent>
      </Popover>
    </div>
  );
}
```

### Info tip

A small info icon beside a field label opens short help on hover or press.

```tsx
import { Popover, PopoverContent, PopoverDescription, PopoverTrigger } from "@/components/merino-ui/popover";

export function Example() {
  return (
    <div className="grid max-w-sm gap-1.5">
      <div className="flex items-center gap-1.5">
        <label htmlFor="billing-email" className="text-ui-base font-medium text-fg">
          Billing email
        </label>
        <Popover>
          <PopoverTrigger
            openOnHover
            delay={200}
            aria-label="About the billing email"
            className="inline-flex size-5 cursor-pointer items-center justify-center rounded-full text-fg-muted hover:bg-surface-hover hover:text-fg pointer-coarse:size-(--merino-hit-min)"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <circle cx="8" cy="8" r="6.25" />
              <path d="M8 7.5v3.5M8 5v.01" />
            </svg>
          </PopoverTrigger>
          <PopoverContent size="sm" side="top" arrow>
            <PopoverDescription>
              Invoices and receipts go to this address. It can differ from your sign-in email.
            </PopoverDescription>
          </PopoverContent>
        </Popover>
      </div>
      <input
        id="billing-email"
        type="email"
        defaultValue="accounts@acme.example"
        className="h-9 rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-3 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
      />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `open` | `boolean` |  | Popover: controlled state. Pair with onOpenChange. |
| `defaultOpen` | `boolean` |  | Popover: initial state when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` |  | Popover: called when it should open or close. |
| `modal` | `boolean` | `false` | Popover: true traps focus and blocks the page behind. Defaults to false. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | PopoverContent: width. Defaults to md. |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | `"bottom"` | PopoverContent: preferred side; flips when there is no room. Defaults to bottom. |
| `align` | `"start" \| "center" \| "end"` | `"center"` | PopoverContent: alignment along the trigger. Defaults to center. |
| `sideOffset` | `number` | `8` | PopoverContent: gap to the trigger in px. Defaults to 8. |
| `arrow` | `boolean` | `false` | PopoverContent: shows an arrow pointing at the trigger. Defaults to false. |
| `container` | `HTMLElement \| ref` |  | PopoverContent: mount point. Use it to inherit a themed subtree. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | PopoverTrigger and PopoverClose: render your own button or link. |
| `className` | `string` |  | Every part: merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Every part: applied to its element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop on every part; PopoverContent's points at the popup element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Enter, Space | Opens from the trigger; presses the focused button. |
| Tab, Shift+Tab | Moves through the popover's controls, then on to the page. |
| Escape | Closes the popover and returns focus to the trigger. |

## Accessibility

- The trigger carries aria-expanded and aria-controls; the popup is named by PopoverTitle and described by PopoverDescription.
- Focus moves into the popover on open and returns to the trigger on close.
- A click outside closes it unless the parent keeps it open.
- Always include a PopoverTitle, or give the popup an aria-label.

## Motion

The popup fades over --merino-enter-fade and scales from --merino-enter-scale around the trigger with --merino-spring-enter, and leaves faster. With reduced motion there is no scale, only a short fade.

## Responsive

Width is capped to the viewport minus 0.5 rem; placement flips and shifts to stay on screen, so it works at 360 px.

## Notes for AI

- Compose Popover, PopoverTrigger, PopoverContent, PopoverTitle, PopoverDescription and PopoverClose.
- Use render={<Button />} on PopoverTrigger and PopoverClose to reuse the button item.
- Pass container when the popover must follow a themed subtree: portalled content is outside it otherwise.
- Control it with open and onOpenChange, or leave both off and let the trigger drive it.

## Related

Links to read next; none of them is installed with this item.

- [Dropdown menu](https://merino-ui.com/dropdown-menu/markdown) (`dropdown-menu`)
- [Tooltip](https://merino-ui.com/tooltip/markdown) (`tooltip`)
- [Dialog](https://merino-ui.com/dialog/markdown) (`dialog`)

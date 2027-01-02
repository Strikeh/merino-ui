# Icon button

> A square button for one icon: the label names it and fills a tooltip, with an optional key hint.

Item `icon-button`, kind component, category `actions`, free (MIT).

## When to use

- An action shown as an icon alone, such as edit, share or delete in a row or a toolbar.
- When the action needs a tooltip and a spoken name from one label.

## When not to use

- When there is room for a text label; use the button.
- To switch a state on or off; use a toggle.

## Install

```sh
npx shadcn@latest add @merino-ui/icon-button
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/icon-button.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `button`, `tooltip`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { IconButton } from "@/components/merino-ui/icon-button";

export function RowActions() {
  return (
    <IconButton label="Edit page" shortcut="E" onClick={() => console.log("edit")}>
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="currentColor">
        <path d="m10.5 2.5 3 3L5 14H2v-3l8.5-8.5Z" />
      </svg>
    </IconButton>
  );
}
```

## Examples

### Row actions

Icon buttons with a label each, one with a key hint in its tooltip.

```tsx
import { IconButton } from "@/components/merino-ui/icon-button";

export function Example() {
  return (
    <div className="flex items-center gap-1">
      <IconButton label="Edit page" shortcut="E">
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          <path d="m10.5 2.5 3 3L5 14H2v-3l8.5-8.5Z" />
        </svg>
      </IconButton>
      <IconButton label="Duplicate page">
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
          <path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" />
        </svg>
      </IconButton>
    </div>
  );
}
```

### Without a tooltip

tooltip={false} hides only the tooltip; the label still names the button.

```tsx
import { IconButton } from "@/components/merino-ui/icon-button";

export function Example() {
  return (
    <IconButton label="Add item" variant="secondary" tooltip={false}>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      >
        <path d="M8 3v10M3 8h10" />
      </svg>
    </IconButton>
  );
}
```

### Pressed favourite

A Base UI toggle keeps the star on or off under the same name.

```tsx
"use client";

import { useState } from "react";
import { Toggle } from "@base-ui/react/toggle";
import { IconButton } from "@/components/merino-ui/icon-button";

export function Example() {
  const [favourite, setFavourite] = useState(true);
  return (
    <div className="w-full flex max-w-xs items-center justify-between gap-3 rounded-card border border-hairline bg-surface py-2 ps-4 pe-2 text-ui-base text-fg">
      <span>Atlas redesign</span>
      <IconButton
        label="Favourite"
        render={<Toggle pressed={favourite} onPressedChange={setFavourite} />}
        className="data-pressed:text-accent-text"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4"
          fill={favourite ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          <path d="m8 2 1.8 3.7 4.1.6-3 2.9.7 4.1L8 11.4l-3.6 1.9.7-4.1-3-2.9 4.1-.6L8 2Z" />
        </svg>
      </IconButton>
    </div>
  );
}
```

### With a count

An Indicator pins the unread count to the button and describes it.

Also needs `indicator`: `npx shadcn@latest add @merino-ui/indicator`.

```tsx
"use client";

import { useState } from "react";
import { Indicator } from "@/components/merino-ui/indicator";
import { IconButton } from "@/components/merino-ui/icon-button";

export function Example() {
  const [unread, setUnread] = useState(3);
  return (
    <div className="flex items-center gap-3">
      <Indicator count={unread} label={`${unread} unread`} tone="danger">
        <IconButton label="Notifications" variant="secondary" onClick={() => setUnread(0)}>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 7a4 4 0 0 1 8 0c0 3 1 4 1.5 4.5h-11C3 11 4 10 4 7ZM6.5 13.5a1.6 1.6 0 0 0 3 0" />
          </svg>
        </IconButton>
      </Indicator>
      <span className="text-ui-sm text-fg-muted">
        {unread > 0 ? "Press the bell to mark them read." : "All read."}
      </span>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `string` |  | Required. The accessible name and the tooltip text. |
| `children` | `ReactNode` |  | The icon. It is decorative, so the label names the button. |
| `shortcut` | `string` |  | A key hint in the tooltip, such as "E" or "Mod K", which is ⌘K on a Mac and Ctrl K elsewhere. Sets aria-keyshortcuts; it binds no key. |
| `tooltip` | `boolean` | `true` | Set false to hide only the tooltip. |
| `tooltipSide` | `"top" \| "right" \| "bottom" \| "left"` | `"top"` | Side of the tooltip. |
| `variant` | `"primary" \| "secondary" \| "ghost" \| "destructive" \| "soft" \| "link"` | `"ghost"` | Same looks as the button. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Same sizes as the button. |
| `disabled` | `boolean` | `false` | Blocks presses and removes the button from the tab order. |
| `container` | `HTMLElement \| ref` |  | Mount point of the tooltip, to inherit a themed subtree. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders another element, such as a link, with the button's props. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Enter, Space | Presses the button. |
| Tab | Moves focus to the button; the tooltip opens on focus and closes with Escape. |

## Accessibility

- The label is the accessible name, so the icon needs no text of its own.
- The tooltip repeats the name for sighted pointer and keyboard users and is not announced a second time.
- A shortcut is exposed through aria-keyshortcuts.
- Touch devices get a 44 px minimum hit area.

## Motion

Press scales to --merino-button-press-scale like the button; the tooltip uses the foundation's enter and exit tokens. With reduced motion the scale is 1 and the tooltip only fades.

## Responsive

A square of the size's control height, growing to the 44 px hit target on touch devices.

## Notes for AI

- Always pass label; there is no icon-only button without a name.
- Use the ghost look for a row of actions and secondary when each action needs a frame.
- The shortcut is a hint only: bind the key yourself.
- Put several in a toolbar when they act on one object.

## Related

Links to read next; none of them is installed with this item.

- [Button](https://merino-ui.com/button/markdown) (`button`)
- [Tooltip](https://merino-ui.com/tooltip/markdown) (`tooltip`)
- [Toolbar](https://merino-ui.com/toolbar/markdown) (`toolbar`)

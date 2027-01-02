# Dropdown menu

> A menu of commands opened from a button, with arrow-key navigation, typeahead, checkbox and radio items, nested menus and focus return, built from small parts you compose.

Item `dropdown-menu`, kind component, category `overlays`, free (MIT).

## When to use

- A list of commands or settings that belong to one button, such as row actions or a view menu.
- Toggles and one-of-many choices that apply at once, using checkbox and radio items.

## When not to use

- Choosing a value for a form field; use the select.
- Arbitrary content, such as a form; use a popover.
- Navigation between pages that should stay visible; use links or tabs.

## Install

```sh
npx shadcn@latest add @merino-ui/dropdown-menu
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/dropdown-menu.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `kbd`. npm packages: `@base-ui/react`.

## Usage

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
"use client";

import { Button } from "@/components/merino-ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/merino-ui/dropdown-menu";

export function ProjectActions() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button />}>Project actions</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={() => undefined}>Rename</DropdownMenuItem>
        <DropdownMenuItem shortcut="Mod D">Duplicate</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem tone="danger">Delete project</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

## Examples

### Column toggles

Checkbox items keep the menu open so several columns can be switched in one visit.

```tsx
"use client";

import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/merino-ui/dropdown-menu";

export function Example() {
  const [columns, setColumns] = useState({ owner: true, amount: true, due: false });
  return (
    <div className="flex items-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)">
          Columns
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>Show columns</DropdownMenuLabel>
          <DropdownMenuCheckboxItem
            checked={columns.owner}
            onCheckedChange={(owner) => setColumns((c) => ({ ...c, owner }))}
          >
            Owner
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={columns.amount}
            onCheckedChange={(amount) => setColumns((c) => ({ ...c, amount }))}
          >
            Amount
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={columns.due}
            onCheckedChange={(due) => setColumns((c) => ({ ...c, due }))}
          >
            Due date
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <p className="text-ui-sm text-fg-muted">
        {Object.values(columns).filter(Boolean).length} of 3 columns shown
      </p>
    </div>
  );
}
```

### Sort order

A radio group inside the menu picks one value and the trigger label reflects it.

```tsx
"use client";

import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/merino-ui/dropdown-menu";

const labels: Record<string, string> = {
  newest: "Newest first",
  amount: "Highest amount",
  customer: "Customer name",
};

export function Example() {
  const [sort, setSort] = useState("newest");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)">
        Sort: {labels[sort]}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          <DropdownMenuRadioItem value="newest">Newest first</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="amount">Highest amount</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="customer">Customer name</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

### Danger and disabled items

A danger tone marks a destructive command and a disabled item stays announced but inert.

```tsx
"use client";

import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/merino-ui/dropdown-menu";

export function Example() {
  const [last, setLast] = useState("Nothing yet");
  return (
    <div className="flex items-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)">
          Invoice 2041
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem shortcut="Mod E" onClick={() => setLast("Edited")}>
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem disabled>Send reminder</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem tone="danger" onClick={() => setLast("Voided")}>
            Void invoice
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <p className="text-ui-sm text-fg-muted">Last action: {last}</p>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `open` | `boolean` |  | DropdownMenu and DropdownMenuSub: controlled state. Pair with onOpenChange. |
| `defaultOpen` | `boolean` |  | DropdownMenu and DropdownMenuSub: initial state when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` |  | DropdownMenu and DropdownMenuSub: called when it should open or close. |
| `modal` | `boolean` | `true` | DropdownMenu: true blocks the page behind while open. Defaults to true. |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | `"bottom"` | DropdownMenuContent: preferred side; flips when there is no room. Defaults to bottom. |
| `align` | `"start" \| "center" \| "end"` | `"start"` | DropdownMenuContent: alignment along the trigger. Defaults to start. |
| `sideOffset` | `number` | `4` | DropdownMenuContent: gap to the trigger in px. Defaults to 4. |
| `DropdownMenuSubContent: side` | `"top" \| "right" \| "bottom" \| "left"` | `"right"` | Preferred side of its trigger row. Defaults to right, and to left in right-to-left pages. |
| `DropdownMenuSubContent: sideOffset` | `number` | `2` | Gap to the trigger row in px. Defaults to 2. |
| `container` | `HTMLElement \| ref` |  | DropdownMenuContent: mount point. Use it to inherit a themed subtree. |
| `tone` | `"default" \| "danger"` | `"default"` | DropdownMenuItem: danger marks a destructive command. Defaults to default. |
| `icon` | `ReactNode` |  | DropdownMenuItem and DropdownMenuSubTrigger: decorative icon before the label. |
| `shortcut` | `string` |  | DropdownMenuItem: shortcut hint at the end, such as "Mod D": ⌘D on a Mac and Ctrl D elsewhere. It documents a shortcut; it does not bind one. |
| `disabled` | `boolean` |  | Items: not selectable; stays focusable so it is announced, but cannot be activated. |
| `checked` | `boolean` |  | DropdownMenuCheckboxItem: controlled state. Pair with onCheckedChange; defaultChecked is the uncontrolled form. |
| `value` | `string` |  | DropdownMenuRadioGroup: controlled value, with onValueChange and defaultValue; DropdownMenuRadioItem: its own value (required). |
| `closeOnClick` | `boolean` |  | Items: set false to keep the menu open after a press. Checkbox and radio items default to staying open. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | DropdownMenuTrigger and DropdownMenuItem: render your own button or link. |
| `className` | `string` |  | Every part: merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Every part: applied to its element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop on every part; DropdownMenuContent's points at the menu element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Enter, Space, ArrowDown | Opens from the trigger and focuses the first item. |
| ArrowUp, ArrowDown | Moves between items, wrapping at the ends. |
| Home, End | Moves to the first or last item. |
| Type a letter | Typeahead: moves to the next item whose label starts with it. |
| Enter, Space | Activates the focused item; checkbox and radio items toggle. |
| ArrowRight, ArrowLeft | Opens a nested menu from its trigger; ArrowLeft closes it and returns to the trigger. The two swap in right-to-left pages, where it opens to the left. |
| Escape | Closes the menu and returns focus to the trigger. |

## Accessibility

- The panel has role=menu and takes its name from the trigger; items are menuitem, menuitemcheckbox or menuitemradio.
- Focus is managed with roving highlight: one item at a time, and Tab leaves the menu.
- Focus returns to the trigger on close.
- Disabled items stay focusable so they are announced, but cannot be activated.
- Give an icon-only trigger an aria-label.

## Motion

The panel fades over --merino-enter-fade and scales from --merino-enter-scale around the trigger with --merino-spring-enter, and leaves faster. Item highlight fades over --merino-dur-fast. With reduced motion there is no scale, only a short fade.

## Responsive

The panel is at least 11 rem wide, capped to the viewport minus 0.5 rem, and flips and shifts to stay on screen, so it works at 360 px. Items reach 44 px on coarse pointers.

## Notes for AI

- Compose DropdownMenu, DropdownMenuTrigger, DropdownMenuContent and DropdownMenuItem; add DropdownMenuGroup with DropdownMenuLabel to name a section and DropdownMenuSeparator between sections.
- Use render={<Button />} on DropdownMenuTrigger to reuse the button item.
- Use tone="danger" only for destructive commands, and place them last, after a separator.
- Nest with DropdownMenuSub, DropdownMenuSubTrigger and DropdownMenuSubContent; keep to one level.
- Pass container when the menu must follow a themed subtree: portalled content is outside it otherwise.

## Related

Links to read next; none of them is installed with this item.

- [Popover](https://merino-ui.com/popover/markdown) (`popover`)
- [Select](https://merino-ui.com/select/markdown) (`select`)
- `command-menu`

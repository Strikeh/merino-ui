# Split button

> A main action beside a menu of related actions, as two Tab stops, built on the dropdown menu.

Item `split-button`, kind component, category `actions`, free (MIT).

## When to use

- One action is the usual choice and a few nearby alternatives sit one step away, such as Publish and Schedule.
- When the alternatives are variations of the main action.

## When not to use

- Unrelated commands; use a dropdown menu.
- Choosing a value; use a select.

## Install

```sh
npx shadcn@latest add @merino-ui/split-button
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/split-button.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `button`, `dropdown-menu`.

## Usage

```tsx
import * as Menu from "@/components/merino-ui/dropdown-menu";
import { SplitButton } from "@/components/merino-ui/split-button";

export function PublishButton({ onPublish }: { onPublish: () => void }) {
  return (
    <SplitButton
      variant="primary"
      onClick={onPublish}
      menu={
        <>
          <Menu.DropdownMenuItem>Publish and notify</Menu.DropdownMenuItem>
          <Menu.DropdownMenuItem>Schedule</Menu.DropdownMenuItem>
        </>
      }
    >
      Publish
    </SplitButton>
  );
}
```

## Examples

### Publish

A primary split button whose menu holds variations and a danger item.

```tsx
"use client";

import * as Menu from "@/components/merino-ui/dropdown-menu";
import { SplitButton } from "@/components/merino-ui/split-button";

export function Example() {
  return (
    <SplitButton
      variant="primary"
      onClick={() => console.log("publish")}
      menu={
        <>
          <Menu.DropdownMenuItem>Publish and notify</Menu.DropdownMenuItem>
          <Menu.DropdownMenuItem>Schedule</Menu.DropdownMenuItem>
          <Menu.DropdownMenuSeparator />
          <Menu.DropdownMenuItem tone="danger">Delete draft</Menu.DropdownMenuItem>
        </>
      }
    >
      Publish
    </SplitButton>
  );
}
```

### Copy formats

A secondary split button with a renamed menu trigger.

```tsx
"use client";

import * as Menu from "@/components/merino-ui/dropdown-menu";
import { SplitButton } from "@/components/merino-ui/split-button";

export function Example() {
  return (
    <SplitButton
      menuLabel="Other formats"
      onClick={() => void navigator.clipboard.writeText("# Release notes")}
      menu={
        <>
          <Menu.DropdownMenuItem>Copy as HTML</Menu.DropdownMenuItem>
          <Menu.DropdownMenuItem>Copy as plain text</Menu.DropdownMenuItem>
        </>
      }
    >
      Copy as Markdown
    </SplitButton>
  );
}
```

### Remembers the choice

The menu picks how to merge, and the main button takes that name.

```tsx
"use client";

import { useState } from "react";
import * as Menu from "@/components/merino-ui/dropdown-menu";
import { SplitButton } from "@/components/merino-ui/split-button";

const ways: Record<string, string> = {
  merge: "Merge",
  squash: "Squash and merge",
  rebase: "Rebase and merge",
};

export function Example() {
  const [way, setWay] = useState("merge");
  const [done, setDone] = useState("");
  return (
    <div className="grid justify-items-start gap-3">
      <SplitButton
        variant="primary"
        menuLabel="Choose how to merge"
        onClick={() => setDone(`${ways[way]}: done.`)}
        menu={
          <Menu.DropdownMenuRadioGroup value={way} onValueChange={setWay}>
            {Object.entries(ways).map(([value, label]) => (
              <Menu.DropdownMenuRadioItem key={value} value={value}>
                {label}
              </Menu.DropdownMenuRadioItem>
            ))}
          </Menu.DropdownMenuRadioGroup>
        }
      >
        {ways[way]}
      </SplitButton>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {done || "The button does what you picked last."}
      </p>
    </div>
  );
}
```

### Full width on a phone

The main action fills a narrow screen and the menu keeps its square.

```tsx
"use client";

import * as Menu from "@/components/merino-ui/dropdown-menu";
import { SplitButton } from "@/components/merino-ui/split-button";

export function Example() {
  return (
    <div className="w-full max-w-sm">
      <SplitButton
        variant="primary"
        size="lg"
        menuLabel="Other ways to pay"
        className="flex w-full *:data-[slot=split-button-main]:flex-1 sm:inline-flex sm:w-auto"
        onClick={() => undefined}
        menu={
          <>
            <Menu.DropdownMenuItem>Pay by invoice</Menu.DropdownMenuItem>
            <Menu.DropdownMenuItem>Pay in three parts</Menu.DropdownMenuItem>
          </>
        }
      >
        Pay €48.00
      </SplitButton>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | The main action's label. |
| `menu` | `ReactNode` |  | The menu's items, such as DropdownMenuItem. Keep the main action out of it. |
| `menuLabel` | `string` | `"More options"` | Names the menu trigger for assistive technology. |
| `variant` | `"primary" \| "secondary"` | `"secondary"` | Visual weight of both parts. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Height from the control height tokens. |
| `menuSide` | `"top" \| "right" \| "bottom" \| "left"` | `"bottom"` | Side of the trigger where the menu opens. |
| `menuAlign` | `"start" \| "center" \| "end"` | `"end"` | Alignment of the menu to the trigger. |
| `menuOpen` | `boolean` |  | Controlled menu state. Pair with onMenuOpenChange. |
| `defaultMenuOpen` | `boolean` | `false` | Initial menu state when uncontrolled. |
| `onMenuOpenChange` | `(open: boolean) => void` |  | Called when the menu opens or closes. |
| `container` | `HTMLElement \| ref` |  | Mount point of the menu, to inherit a themed subtree. |
| `disabled` | `boolean` | `false` | Disables both parts. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves focus to the main action, then to the menu trigger. |
| Enter, Space, ArrowDown | On the trigger: opens the menu. |
| ArrowUp, ArrowDown | Moves through the menu. |
| Escape | Closes the menu and returns focus to the trigger. |

## Accessibility

- The main action and the trigger are two Tab stops, so each is reachable and named on its own.
- The trigger is named by menuLabel and carries aria-haspopup and aria-expanded from the menu.
- The divider is hidden from assistive technology.

## Motion

A pressed part shrinks to --merino-button-press-scale inside a frame and divider that stay still. The chevron turns 180 degrees on the toggle spring while the menu is open; the menu uses the dropdown menu's enter and exit. With reduced motion the scale is 1 and the chevron jumps.

## Responsive

As wide as the label plus one square; the menu aligns to the trigger's end and flips when there is no room.

## Notes for AI

- The menu must never repeat the main action.
- Pass the menu's items through menu, built from DropdownMenuItem.
- Use the primary look for the one main action of a view, secondary elsewhere.
- Rename the trigger with menuLabel when More options is too vague.

## Related

Links to read next; none of them is installed with this item.

- [Button](https://merino-ui.com/button/markdown) (`button`)
- [Dropdown menu](https://merino-ui.com/dropdown-menu/markdown) (`dropdown-menu`)
- [Button group](https://merino-ui.com/button-group/markdown) (`button-group`)

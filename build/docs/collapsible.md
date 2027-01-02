# Collapsible

> One trigger that folds a single region open and closed, using the fold-open motion recipe.

Item `collapsible`, kind component, category `disclosure`, free (MIT).

## When to use

- One optional region, such as advanced options or extra filters, that most people can leave closed.
- A section whose state the page needs to read or set, through open and onOpenChange.
- A long description or review that starts at a few lines with Show more under it, through clampLines.

## When not to use

- Several related headings where one opens at a time; use accordion.
- Peer views of the same thing; use tabs.
- Content every person needs to read; show it in the page.

## Install

```sh
npx shadcn@latest add @merino-ui/collapsible
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/collapsible.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/merino-ui/collapsible";

export function AdvancedOptions() {
  return (
    <Collapsible>
      <CollapsibleTrigger>Advanced options</CollapsibleTrigger>
      <CollapsiblePanel>Retry failed uploads up to three times before giving up.</CollapsiblePanel>
    </Collapsible>
  );
}
```

## Examples

### Extra filters

A trigger reveals two more checkboxes under a filter bar.

```tsx
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/merino-ui/collapsible";

export function Example() {
  return (
    <Collapsible className="max-w-sm gap-1">
      <CollapsibleTrigger>More filters</CollapsibleTrigger>
      <CollapsiblePanel>
        <fieldset className="grid gap-2 pt-2 text-ui-sm">
          <legend className="sr-only">Extra filters</legend>
          <label className="flex items-center gap-2 pointer-coarse:min-h-(--merino-hit-min)">
            <input type="checkbox" /> Only unpaid invoices
          </label>
          <label className="flex items-center gap-2 pointer-coarse:min-h-(--merino-hit-min)">
            <input type="checkbox" /> Only invoices above 500 euros
          </label>
        </fieldset>
      </CollapsiblePanel>
    </Collapsible>
  );
}
```

### Show more text

clampLines keeps three lines in view; a link-look Button unfolds the rest and folds it back.

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/merino-ui/button";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/merino-ui/collapsible";

export function Example() {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="max-w-md gap-1">
      <CollapsiblePanel clampLines={3}>
        <p>
          You spend the morning at the bench and the afternoon at the oven. We start with flour,
          water and salt, mix and fold a sourdough by hand, then shape a loaf each while the first
          dough rises. After lunch you bake your own bread in a wood-fired oven and make flatbreads
          over the embers. Everything is included, from aprons to tea, and you take home a warm
          loaf, a jar of starter and the recipes. No experience needed; groups stay under eight
          people.
        </p>
      </CollapsiblePanel>
      <CollapsibleTrigger render={<Button variant="link" size="sm" />}>
        {open ? "Show less" : "Show more"}
      </CollapsibleTrigger>
    </Collapsible>
  );
}
```

### Controlled

Keeps the open state in the page and reads it back.

```tsx
"use client";

import { useState } from "react";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/merino-ui/collapsible";

export function Example() {
  const [open, setOpen] = useState(true);
  return (
    <div className="grid max-w-sm gap-3">
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger>Shipping details</CollapsibleTrigger>
        <CollapsiblePanel>
          <p className="pt-2">Parcels leave the Antwerp warehouse before noon.</p>
        </CollapsiblePanel>
      </Collapsible>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {open ? "Details are showing." : "Details are hidden."}
      </p>
    </div>
  );
}
```

### Found by page search

hiddenUntilFound lets the browser's find-in-page open the closed panel.

```tsx
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/merino-ui/collapsible";

export function Example() {
  return (
    <Collapsible className="max-w-sm gap-1">
      <CollapsibleTrigger>Release notes</CollapsibleTrigger>
      <CollapsiblePanel hiddenUntilFound>
        <p className="pt-2">Version 2.4 adds CSV export and fixes the date picker on Safari.</p>
      </CollapsiblePanel>
    </Collapsible>
  );
}
```

### Swap

swapGroup and data-handover let one part close as the other opens, so what is below stays where it is.

```tsx
"use client";

import { useState } from "react";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/merino-ui/collapsible";

const parts = [
  { id: "delivery", title: "Delivery", text: "Orders placed before noon leave the same day." },
  { id: "returns", title: "Returns", text: "Send anything back within thirty days, unused." },
];

export function Example() {
  const [open, setOpen] = useState<string | null>("delivery");
  // Read while rendering, so the part that closes is marked in the change that opens the other one.
  const [turn, setTurn] = useState({ now: open, before: open });
  if (turn.now !== open) setTurn({ now: open, before: turn.now });
  return (
    <div data-swap-group="" className="flex w-full max-w-md flex-col [--merino-fold-handover:1]">
      {parts.map((part) => (
        <Collapsible
          key={part.id}
          open={open === part.id}
          onOpenChange={(next) => setOpen(next ? part.id : null)}
        >
          <CollapsibleTrigger>{part.title}</CollapsibleTrigger>
          <CollapsiblePanel
            swapGroup="[data-swap-group]"
            data-handover={
              open !== null && open !== part.id && turn.before === part.id ? "" : undefined
            }
          >
            <p className="pb-3">{part.text}</p>
          </CollapsiblePanel>
        </Collapsible>
      ))}
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `open` | `boolean` |  | Collapsible: controlled open state. Pair with onOpenChange. |
| `defaultOpen` | `boolean` | `false` | Collapsible: open state when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` |  | Collapsible: called with the new open state. |
| `disabled` | `boolean` | `false` | Collapsible: ignores interaction. |
| `hiddenUntilFound` | `boolean` | `false` | CollapsiblePanel: let the browser's page search open a closed panel. Has no effect with clampLines, whose text is already in the page. |
| `clampLines` | `number` |  | CollapsiblePanel: lines of text that stay in view while closed; the last one ends in an ellipsis. Without it a closed panel folds away whole. |
| `swapGroup` | `string` |  | CollapsiblePanel: a selector for an element above panels that open in each other's place. Give the one that closes for another data-handover, and it goes on the time and height of the one that opens. The Swap example shows two. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | CollapsibleTrigger: your own control, such as <Button variant="link" />. It brings its own look, so the chevron is left out. |
| `className` | `string` |  | Every part: merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Every part: applied to its element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop on every part; Collapsible's points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Enter, Space | Opens or closes the region. |
| Tab, Shift+Tab | Moves to the trigger; a disabled trigger is skipped. |

## Accessibility

- The trigger is a button with aria-expanded and aria-controls pointing at the panel.
- A closed panel stays in the page but is inert, so its controls cannot be focused.
- With clampLines only the picture is cut: a screen reader reads the whole text while the panel is closed.
- Trigger text is the accessible name; keep it short and specific.

## Motion

The panel opens over the opening time, longer for a tall one, while its content fades in and moves down into place, and the chevron turns with it; it closes faster, and a press halfway turns back from there. With reduced motion (system setting or data-motion="reduced") the content fades in with the height already there, and the panel closes at once. With clampLines the height folds from the last visible line and nothing fades; reduced motion jumps.

## Responsive

Fills the width of its container; the panel's height follows its content at any width.

## Notes for AI

- Compose Collapsible, CollapsibleTrigger and CollapsiblePanel; one panel per Collapsible.
- Put padding inside the panel's child, not on CollapsiblePanel, so the folded panel collapses to zero height.
- For Show more text, set clampLines on the panel, put the trigger after it and swap its label with the open state. Show it only for text longer than those lines.
- Set the text size on CollapsiblePanel, not on its child: the lines are counted at the panel's own line height. Keep links and controls out of the text it cuts.
- Use accordion when several headings share a list.

## Related

Links to read next; none of them is installed with this item.

- [Accordion](https://merino-ui.com/accordion/markdown) (`accordion`)
- [Tabs](https://merino-ui.com/tabs/markdown) (`tabs`)
- [Card](https://merino-ui.com/card/markdown) (`card`)

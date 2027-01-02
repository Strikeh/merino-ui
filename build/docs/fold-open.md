# Fold open

> A region unfolds to its natural height and folds back, pushing what is below it.

Item `fold-open`, kind motion, category `motion`, free (MIT).

## When to use

- A disclosure, accordion row or details panel that reveals content in the flow of the page.
- A form section that expands when an option is chosen.

## When not to use

- A floating surface that overlays the page; use grow-from-trigger.
- A list where rows are added and removed; use list-enter-leave.

## Install

```sh
npx shadcn@latest add @merino-ui/fold-open
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/fold-open.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`.

Import components/merino-ui/motion/fold-open.css in your global stylesheet, after merino-ui.css.

## Usage

```tsx
"use client";

import { useId, useState } from "react";
import "@/components/merino-ui/motion/fold-open.css";

export function Disclosure() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
      >
        More
      </button>
      <div id={panelId} data-merino-fold data-state={open ? "open" : "closed"} inert={!open}>
        <div data-merino-fold-content>
          <div>Extra details.</div>
        </div>
      </div>
    </>
  );
}
```

## Examples

### FAQ rows

Two questions each fold open on their own.

```tsx
"use client";

import { useId, useState } from "react";
import "@/components/merino-ui/motion/fold-open.css";

function Row({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        className="h-8 text-ui-sm font-medium pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setOpen((value) => !value)}
      >
        {question}
      </button>
      <div id={id} data-merino-fold data-state={open ? "open" : "closed"} inert={!open}>
        <div data-merino-fold-content>
          <p className="text-ui-sm text-fg-muted">{answer}</p>
        </div>
      </div>
    </div>
  );
}

export function Example() {
  return (
    <div className="flex max-w-sm flex-col gap-1">
      <Row question="Can I cancel" answer="Yes, at any time from your account." />
      <Row question="Is there a trial" answer="Every plan starts with fourteen days free." />
    </div>
  );
}
```

### Option reveals a field

Choosing the checkbox unfolds an extra field under it.

```tsx
"use client";

import { useState } from "react";
import "@/components/merino-ui/motion/fold-open.css";

export function Example() {
  const [gift, setGift] = useState(false);
  return (
    <div className="flex max-w-sm flex-col gap-2 text-ui-sm">
      <label className="flex items-center gap-2 pointer-coarse:min-h-(--merino-hit-min)">
        <input type="checkbox" checked={gift} onChange={(event) => setGift(event.target.checked)} />
        This is a gift
      </label>
      <div data-merino-fold data-state={gift ? "open" : "closed"} inert={!gift}>
        <div data-merino-fold-content>
          <label className="flex flex-col gap-1">
            Message
            <input className="h-8 rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-2 pointer-coarse:min-h-(--merino-hit-min)" />
          </label>
        </div>
      </div>
    </div>
  );
}
```

## API

| Name | Type | Notes |
| --- | --- | --- |
| `data-merino-fold` | `attribute` | Put it on the wrapper. Its single child with data-merino-fold-content clips; the content goes in an element inside that one. |
| `data-merino-fold-content` | `attribute` | Put it on the one child that clips. It stays where it is; what it holds moves, so plain text goes in an element of its own. |
| `data-state` | `"open" \| "closed"` | Drives the transition. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Set inert on the wrapper while it is closed so hidden controls are not focusable.
- Connect the trigger with aria-expanded and aria-controls.

## Motion

The region opens over --merino-open-fold-time (the grid row going from 0fr to 1fr) while its content fades in over the first part of that time and moves down into place, and closes faster over --merino-close-fold-time. A press halfway turns back from where it is, and nothing moves on first render. This is one of two recipes that animate height. With reduced motion (system setting or data-motion="reduced") the content fades in with the height already there, and the region closes at once.

## Responsive

Natural height follows the content at any width, with no fixed pixel value.

## Notes for AI

- Wrap the content in a child with data-merino-fold-content and put an element, not bare text, inside it; the wrapper needs no height.
- Toggle data-state and add inert when closed. The height animates by design here; do not copy it to other recipes.

## Related

Links to read next; none of them is installed with this item.

- [List enter and leave](https://merino-ui.com/list-enter-leave/markdown) (`list-enter-leave`)
- [Grow from trigger](https://merino-ui.com/grow-from-trigger/markdown) (`grow-from-trigger`)
- [Slide from edge](https://merino-ui.com/slide-from-edge/markdown) (`slide-from-edge`)

## Used by

Items whose own motion follows this recipe. A link only: the recipe is not part of their install.

- [Accordion](https://merino-ui.com/accordion/markdown) (`accordion`)
- [Collapsible](https://merino-ui.com/collapsible/markdown) (`collapsible`)
- [Tree view](https://merino-ui.com/tree-view/markdown) (`tree-view`)
- `onboarding-checklist`

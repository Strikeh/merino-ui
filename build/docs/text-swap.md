# Text swap

> Changing text fades and blurs out while the new text fades in over it, in the same spot.

Item `text-swap`, kind motion, category `motion`, free (MIT).

## When to use

- A status or label that changes with state, such as Save and Saved.
- A short headline that updates in place.

## When not to use

- Long paragraphs; the overlap is only readable for a short line.
- A number that changes; use number-tick.

## Install

```sh
npx shadcn@latest add @merino-ui/text-swap
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/text-swap.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`.

Import components/merino-ui/motion/text-swap.css in your global stylesheet, after merino-ui.css.

## Usage

```tsx
import { TextSwap } from "@/components/merino-ui/motion/text-swap";
import "@/components/merino-ui/motion/text-swap.css";

export function SaveStatus({ saved }: { saved: boolean }) {
  return (
    <p aria-live="polite">
      <TextSwap text={saved ? "Saved" : "Unsaved"} />
    </p>
  );
}
```

## Examples

### Status line

A status line announces each change politely while the text swaps.

```tsx
"use client";

import { useState } from "react";
import { TextSwap } from "@/components/merino-ui/motion/text-swap";
import "@/components/merino-ui/motion/text-swap.css";

export function Example() {
  const [step, setStep] = useState(0);
  const labels = ["Uploading", "Processing", "Done"];
  return (
    <div className="flex items-center gap-3 text-ui-sm">
      <button
        type="button"
        className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setStep((n) => (n + 1) % labels.length)}
      >
        Next status
      </button>
      <span aria-live="polite">
        <TextSwap text={labels[step] ?? ""} />
      </span>
    </div>
  );
}
```

### Heading that follows a tab

A heading swaps its words when another option is chosen.

```tsx
"use client";

import { useState } from "react";
import { TextSwap } from "@/components/merino-ui/motion/text-swap";
import "@/components/merino-ui/motion/text-swap.css";

export function Example() {
  const [plan, setPlan] = useState("Monthly");
  return (
    <div className="flex flex-col gap-2 text-ui-sm">
      <div className="flex gap-2">
        {["Monthly", "Yearly"].map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={plan === name}
            className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
            onClick={() => setPlan(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <h3 className="text-lg font-semibold">
        <TextSwap text={plan + " billing"} />
      </h3>
    </div>
  );
}
```

## API

| Name | Type | Notes |
| --- | --- | --- |
| `text` | `string` | TextSwap: the text to show. When it changes, the old text leaves and the new one enters. |
| `className` | `string` | TextSwap: merged onto the wrapper. |
| `data-initial` | `attribute` | Set by TextSwap on the first text so nothing animates on load. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Only the current text is exposed to assistive technology; the leaving copy is aria-hidden.
- Add aria-live to a parent if the change should be announced.

## Motion

The old text fades and blurs out and the new text fades and blurs in over --merino-dur-base with --merino-ease-standard, with a small lift from the enter distance. With reduced motion (system setting or data-motion="reduced") the texts only cross-fade.

## Responsive

The wrapper is as wide as the wider of the two texts during the swap, so keep both short.

## Notes for AI

- Use TextSwap with a string; it keeps the leaving text until its animation ends.
- Import text-swap.css: without it the outgoing text is removed straight away and nothing animates.

## Related

Links to read next; none of them is installed with this item.

- [Icon swap](https://merino-ui.com/icon-swap/markdown) (`icon-swap`)
- [Number tick](https://merino-ui.com/number-tick/markdown) (`number-tick`)
- [Error nudge](https://merino-ui.com/error-nudge/markdown) (`error-nudge`)

## Used by

Items whose own motion follows this recipe. A link only: the recipe is not part of their install.

- [Async button](https://merino-ui.com/async-button/markdown) (`async-button`)
- [Copy button](https://merino-ui.com/copy-button/markdown) (`copy-button`)
- [Password field](https://merino-ui.com/password-field/markdown) (`password-field`)
- [Latch button](https://merino-ui.com/latch-button/markdown) (`latch-button`)

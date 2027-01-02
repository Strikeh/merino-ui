# Check draw

> A check mark draws itself in two strokes when something is confirmed.

Item `check-draw`, kind motion, category `motion`, free (MIT).

## When to use

- A checkmark that confirms a finished action, beside text that says the same.
- A completed step in a list.

## When not to use

- A form control's own checked state; Merino UI's checkbox and switch handle that.
- A status that can flip often; the draw would repeat too much.

## Install

```sh
npx shadcn@latest add @merino-ui/check-draw
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/check-draw.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`.

Import components/merino-ui/motion/check-draw.css in your global stylesheet, after merino-ui.css.

## Usage

```tsx
import "@/components/merino-ui/motion/check-draw.css";

export function Saved({ saved }: { saved: boolean }) {
  return (
    <p>
      <span data-merino-check data-state={saved ? "on" : "off"} aria-hidden="true">
        <span data-part="short" />
        <span data-part="long" />
      </span>
      {saved ? "Saved" : "Not saved"}
    </p>
  );
}
```

## Examples

### Completed step

A step in a checklist draws its check once it is done.

```tsx
import "@/components/merino-ui/motion/check-draw.css";

export function Example() {
  return (
    <p className="flex items-center gap-2 text-ui-sm">
      <span data-merino-check data-state="on" aria-hidden="true">
        <span data-part="short" />
        <span data-part="long" />
      </span>
      Account created
    </p>
  );
}
```

### Toggle with text

Pressing the button draws or clears the check beside the status text.

```tsx
"use client";

import { useState } from "react";
import "@/components/merino-ui/motion/check-draw.css";

export function Example() {
  const [done, setDone] = useState(false);
  return (
    <div className="flex items-center gap-3 text-ui-sm">
      <button
        type="button"
        aria-pressed={done}
        className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setDone((value) => !value)}
      >
        Mark done
      </button>
      <span data-merino-check data-state={done ? "on" : "off"} aria-hidden="true">
        <span data-part="short" />
        <span data-part="long" />
      </span>
      {done ? "Done" : "Open"}
    </div>
  );
}
```

## API

| Name | Type | Notes |
| --- | --- | --- |
| `data-merino-check` | `attribute` | Put it on the mark's wrapper. It takes the text colour. |
| `data-state` | `"on" \| "off"` | "on" draws the check; "off" hides it. |
| `data-part` | `"short" \| "long"` | The two strokes inside the wrapper, short first. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- The mark is decoration. Put aria-hidden on it and say the result in visible text, such as Saved.
- Never rely on the mark's colour or motion alone.

## Motion

The short stroke grows over --merino-dur-fast, then the long stroke grows over --merino-dur-base, both with --merino-ease-enter, using scale. With reduced motion (system setting or data-motion="reduced") both strokes are drawn at once and only fade in.

## Responsive

Sized in em, so it follows the text size around it.

## Notes for AI

- Markup: a span with data-merino-check and aria-hidden, holding two spans with data-part="short" and data-part="long".
- Use it beside text such as Saved; do not use it as the only indicator.

## Related

Links to read next; none of them is installed with this item.

- [Icon swap](https://merino-ui.com/icon-swap/markdown) (`icon-swap`)
- [Busy button](https://merino-ui.com/busy-button/markdown) (`busy-button`)
- [Error nudge](https://merino-ui.com/error-nudge/markdown) (`error-nudge`)

## Used by

Items whose own motion follows this recipe. A link only: the recipe is not part of their install.

- [Password field](https://merino-ui.com/password-field/markdown) (`password-field`)
- `file-dropzone`
- `onboarding-checklist`
- `agent-steps`
- [Latch button](https://merino-ui.com/latch-button/markdown) (`latch-button`)

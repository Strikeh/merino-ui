# Busy button

> A submit control swaps its label for three pulsing dots while work runs, without changing its width.

Item `busy-button`, kind motion, category `motion`, free (MIT).

## When to use

- A submit control for a request that takes a moment.
- Any action whose result arrives after the person pressed.

## When not to use

- Work whose progress is known; use a progress bar.
- Page loads; use skeleton-reveal.

## Install

```sh
npx shadcn@latest add @merino-ui/busy-button
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/busy-button.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`.

Import components/merino-ui/motion/busy-button.css in your global stylesheet, after merino-ui.css.

## Usage

```tsx
"use client";

import "@/components/merino-ui/motion/busy-button.css";

export function SaveButton({ saving }: { saving: boolean }) {
  return (
    <button
      type="submit"
      data-merino-busy
      aria-busy={saving}
      aria-disabled={saving}
      onClick={(event) => {
        // aria-disabled alone does not stop a click, so a repeat press would submit twice.
        if (saving) event.preventDefault();
      }}
    >
      <span data-part="label">Save</span>
      <span data-part="dots" aria-hidden="true">
        <span data-part="dot" />
        <span data-part="dot" />
        <span data-part="dot" />
      </span>
    </button>
  );
}
```

## Examples

### Submit that waits

The form button turns busy for the length of the request.

```tsx
"use client";

import { useState } from "react";
import "@/components/merino-ui/motion/busy-button.css";

export function Example() {
  const [busy, setBusy] = useState(false);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setBusy(true);
      }}
    >
      <button
        type="submit"
        data-merino-busy
        aria-busy={busy}
        aria-disabled={busy}
        onClick={(event) => {
          // aria-disabled alone does not stop a click, so a repeat press would submit twice.
          if (busy) event.preventDefault();
        }}
        className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm pointer-coarse:min-h-(--merino-hit-min)"
      >
        <span data-part="label">Send invite</span>
        <span data-part="dots" aria-hidden="true">
          <span data-part="dot" />
          <span data-part="dot" />
          <span data-part="dot" />
        </span>
      </button>
    </form>
  );
}
```

### Idle button

Without aria-busy the button shows its label and the dots stay hidden.

```tsx
import "@/components/merino-ui/motion/busy-button.css";

export function Example() {
  return (
    <button
      type="button"
      data-merino-busy
      className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm pointer-coarse:min-h-(--merino-hit-min)"
    >
      <span data-part="label">Publish</span>
      <span data-part="dots" aria-hidden="true">
        <span data-part="dot" />
        <span data-part="dot" />
        <span data-part="dot" />
      </span>
    </button>
  );
}
```

## API

| Name | Type | Notes |
| --- | --- | --- |
| `data-merino-busy` | `attribute` | Put it on the button. |
| `aria-busy` | `"true"` | Set it while work runs. It drives the swap, and the dots pulse only while it is set. |
| `data-part` | `"label" \| "dots" \| "dot"` | The label, the dots wrapper and each of three dots. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Keep the label in the DOM; it is the accessible name. Set aria-busy and also disabled or aria-disabled so a second press does nothing.
- Announce the result of the work yourself, in a live region.

## Motion

The label fades and lifts out over --merino-dur-base while the dots fade in; the dots pulse in opacity while busy only, never on load. With reduced motion (system setting or data-motion="reduced") the label and dots only cross-fade, and the dots stay still.

## Responsive

The label keeps its space, so the button never changes width. The dots sit centred over it.

## Notes for AI

- Markup: a button with data-merino-busy holding a span data-part="label" and a span data-part="dots" with three data-part="dot" children, all dots aria-hidden.
- Toggle aria-busy and disabled together. Do not start the pulse until the work begins.

## Related

Links to read next; none of them is installed with this item.

- [Check draw](https://merino-ui.com/check-draw/markdown) (`check-draw`)
- [Press](https://merino-ui.com/press/markdown) (`press`)
- [Error nudge](https://merino-ui.com/error-nudge/markdown) (`error-nudge`)

## Used by

Items whose own motion follows this recipe. A link only: the recipe is not part of their install.

- [Async button](https://merino-ui.com/async-button/markdown) (`async-button`)
- `confirm-button`
- `agent-steps`
- `logbook`

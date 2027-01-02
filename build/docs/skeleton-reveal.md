# Skeleton reveal

> Placeholders fade out while the real content fades in over them, in the same space.

Item `skeleton-reveal`, kind motion, category `motion`, free (MIT).

## When to use

- A card, profile or table that loads data after the page is shown.
- Any region whose layout is known before its content is.

## When not to use

- A short action in progress; use busy-button.
- Content with unknown layout; show a plain loading message.

## Install

```sh
npx shadcn@latest add @merino-ui/skeleton-reveal
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/skeleton-reveal.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`.

Import components/merino-ui/motion/skeleton-reveal.css in your global stylesheet, after merino-ui.css.

## Usage

```tsx
import "@/components/merino-ui/motion/skeleton-reveal.css";

export function Profile({ name, loading }: { name?: string; loading: boolean }) {
  return (
    <section aria-busy={loading} data-merino-reveal data-state={loading ? "loading" : "ready"}>
      <div data-part="placeholder" aria-hidden="true">
        Loading
      </div>
      <div data-part="content" inert={loading}>
        {name}
      </div>
    </section>
  );
}
```

## Examples

### Card that loads

A card shows two placeholder lines and reveals its text once the data is ready.

```tsx
"use client";

import { useState } from "react";
import "@/components/merino-ui/motion/skeleton-reveal.css";

export function Example() {
  const [ready, setReady] = useState(false);
  return (
    <div className="flex max-w-xs flex-col gap-2 text-ui-sm">
      <button
        type="button"
        className="h-8 w-fit rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setReady(true)}
      >
        Load
      </button>
      <section
        aria-label="Order"
        aria-busy={!ready}
        data-merino-reveal
        data-state={ready ? "ready" : "loading"}
      >
        <div
          data-part="placeholder"
          aria-hidden="true"
          className="h-10 rounded-card bg-surface-active"
        />
        <p data-part="content" inert={!ready}>
          Order 1042 ships tomorrow.
        </p>
      </section>
    </div>
  );
}
```

### Already loaded

A region that is ready on first render shows its content with the placeholder hidden.

```tsx
import "@/components/merino-ui/motion/skeleton-reveal.css";

export function Example() {
  return (
    <section aria-label="Summary" data-merino-reveal data-state="ready" className="text-ui-sm">
      <div
        data-part="placeholder"
        aria-hidden="true"
        className="h-10 rounded-card bg-surface-active"
      />
      <p data-part="content">Everything is up to date.</p>
    </section>
  );
}
```

## API

| Name | Type | Notes |
| --- | --- | --- |
| `data-merino-reveal` | `attribute` | Put it on the region. It stacks the placeholder and the content in one grid cell. |
| `data-state` | `"loading" \| "ready"` | "ready" reveals the content. |
| `data-part` | `"placeholder" \| "content"` | The two layers inside the region. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Set aria-busy on the region while it is loading and remove it when ready; the placeholder layer is aria-hidden.
- The content layer is inert while loading, so its controls cannot be focused before they are visible.

## Motion

The placeholder fades and blurs out and the content fades, blurs and rises in over --merino-dur-slow with --merino-ease-standard. Nothing loops: the recipe never pulses on its own. With reduced motion (system setting or data-motion="reduced") the layers only cross-fade.

## Responsive

Both layers share one grid cell, so the region is as tall as the taller layer and does not jump when it reveals.

## Notes for AI

- Render both layers at once and switch data-state when data arrives. Use the skeleton item for the placeholder shapes.
- Set aria-busy while loading and inert on the content layer.

## Related

Links to read next; none of them is installed with this item.

- [Skeleton](https://merino-ui.com/skeleton/markdown) (`skeleton`)
- [Rise in](https://merino-ui.com/rise-in/markdown) (`rise-in`)
- [Busy button](https://merino-ui.com/busy-button/markdown) (`busy-button`)

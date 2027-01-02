# Skeleton

> A quiet placeholder block, text lines or circle that holds the shape of content while it loads.

Item `skeleton`, kind component, category `feedback`, free (MIT).

## When to use

- Content that takes a moment to load and whose layout you already know, so the page does not jump.
- A list, card or profile that fills in once data arrives.

## When not to use

- A short action in progress, such as saving; use a loading button or progress.
- Content whose layout is unknown; show a plain loading message instead.

## Install

```sh
npx shadcn@latest add @merino-ui/skeleton
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/skeleton.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`.

## Usage

```tsx
import { Skeleton, SkeletonText } from "@/components/merino-ui/skeleton";

export function ProfileLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading profile"
      className="flex items-center gap-3"
    >
      <Skeleton shape="circle" />
      <SkeletonText lines={2} className="w-48" />
    </div>
  );
}
```

## Examples

### Swap on load

A busy status region shows placeholders, then the real profile once loading ends.

```tsx
"use client";

import { useState } from "react";
import { Skeleton, SkeletonText } from "@/components/merino-ui/skeleton";

export function Example() {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="grid max-w-md gap-4">
      <div
        role="status"
        aria-busy={!loaded}
        aria-label={loaded ? "Profile loaded" : "Loading profile"}
        className="flex items-center gap-3"
      >
        {loaded ? (
          <>
            <div className="flex size-10 items-center justify-center rounded-full bg-surface-active text-ui-sm text-fg">
              AO
            </div>
            <div>
              <p className="text-ui-base font-medium text-fg">Amara Okafor</p>
              <p className="text-ui-sm text-fg-muted">Product designer, Lagos</p>
            </div>
          </>
        ) : (
          <>
            <Skeleton shape="circle" />
            <SkeletonText lines={2} className="w-48" />
          </>
        )}
      </div>
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setLoaded((value) => !value)}
      >
        {loaded ? "Show placeholder" : "Finish loading"}
      </button>
    </div>
  );
}
```

### Table rows

Text-shaped skeletons of different widths stand in for the cells of a list.

```tsx
import { Skeleton } from "@/components/merino-ui/skeleton";

const rows = ["row-1", "row-2", "row-3", "row-4"];

export function Example() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading invoices"
      className="grid max-w-lg gap-3"
    >
      {rows.map((row) => (
        <div key={row} className="flex items-center gap-4">
          <Skeleton shape="text" className="w-32" />
          <Skeleton shape="text" className="flex-1" />
          <Skeleton shape="text" className="w-16" />
        </div>
      ))}
    </div>
  );
}
```

### Static card

animated={false} keeps the placeholders still, for pages with many blocks.

```tsx
import { Skeleton, SkeletonText } from "@/components/merino-ui/skeleton";

export function Example() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading article"
      className="grid max-w-sm gap-3 rounded-card border border-hairline p-4"
    >
      <Skeleton animated={false} className="h-40" />
      <Skeleton shape="text" animated={false} className="w-2/3" />
      <SkeletonText lines={2} animated={false} />
    </div>
  );
}
```

### A loading card

A circle, a box and lines of text stand where the content will be.

```tsx
import { Skeleton, SkeletonText } from "@/components/merino-ui/skeleton";

export function Example() {
  return (
    <div className="grid w-full max-w-md gap-6" aria-busy="true">
      <div className="flex items-center gap-3">
        <Skeleton shape="circle" />
        <SkeletonText lines={2} className="flex-1" />
      </div>
      <Skeleton className="h-32" />
      <SkeletonText lines={4} />
      <p className="text-ui-sm text-fg-muted">Loading your project</p>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `shape` | `"text" \| "rect" \| "circle"` | `"rect"` | Skeleton: line of text, block or round block. Defaults to rect. |
| `animated` | `boolean` | `true` | Skeleton, SkeletonText: pulses while true. Defaults to true; reduced motion shows it static. |
| `lines` | `number` | `3` | SkeletonText: number of lines. The last is shorter. Defaults to 3. |
| `className` | `string` |  | Merged last, so a Tailwind utility such as h-32 or w-1/2 overrides the default size. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- The placeholder is aria-hidden: it carries no information.
- Mark the loading region role="status" and aria-busy="true" and give it an aria-label such as "Loading profile"; remove aria-busy once the content has rendered.

## Motion

A slow opacity pulse whose period comes from --merino-dur-slow. With reduced motion, or data-motion="reduced" on the root element, the pulse is removed and the block stays static.

## Responsive

Blocks and text lines fill the width of their container; give a fixed size with className.

## Notes for AI

- Match the skeleton's layout to the real content so nothing shifts when it loads.
- Put aria-busy on the container, not on each Skeleton.
- Use SkeletonText for paragraphs and Skeleton shape="circle" for avatars.

## Related

Links to read next; none of them is installed with this item.

- [Progress](https://merino-ui.com/progress/markdown) (`progress`)
- [Empty state](https://merino-ui.com/empty-state/markdown) (`empty-state`)
- [Card](https://merino-ui.com/card/markdown) (`card`)

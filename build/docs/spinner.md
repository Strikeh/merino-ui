# Spinner

> A turning arc for work of unknown length, named for screen readers and still under reduced motion.

Item `spinner`, kind component, category `feedback`, free (MIT).

## When to use

- A short wait of unknown length inside a panel, list or button, such as loading invoices.
- Beside a label that says what is loading.

## When not to use

- Content of a known shape is loading; use a skeleton.
- The length of the work is known; use a progress bar or ring.
- A button that runs one task; use the async button, which already shows this spinner.

## Install

```sh
npx shadcn@latest add @merino-ui/spinner
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/spinner.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`.

## Usage

```tsx
import { Spinner } from "@/components/merino-ui/spinner";

export function InvoicesLoading() {
  return <Spinner label="Loading invoices" showLabel delay={300} />;
}
```

## Examples

### Named for screen readers

A visible label beside the spinner, read once by a polite status region.

```tsx
import { Spinner } from "@/components/merino-ui/spinner";

export function Example() {
  return (
    <div className="flex items-center justify-center rounded-card border border-hairline bg-surface p-6">
      <Spinner label="Loading invoices" showLabel />
    </div>
  );
}
```

### Delayed for quick work

delay keeps the spinner hidden for 300 ms, so a fast answer never flashes it.

```tsx
"use client";

import { useState } from "react";
import { Spinner } from "@/components/merino-ui/spinner";

export function Example() {
  const [refreshing, setRefreshing] = useState(false);
  return (
    <div className="grid gap-3">
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => {
          setRefreshing(true);
          setTimeout(() => setRefreshing(false), 1500);
        }}
      >
        Refresh clients
      </button>
      <div className="flex min-h-6 items-center text-ui-sm text-fg-muted">
        {refreshing ? <Spinner label="Refreshing clients" showLabel delay={300} /> : "12 clients"}
      </div>
    </div>
  );
}
```

### In place of an icon

An icon button swaps its icon for the spinner in the same box, so nothing shifts.

```tsx
"use client";

import { useState } from "react";
import { Spinner } from "@/components/merino-ui/spinner";

export function Example() {
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-3 rounded-card border border-hairline bg-surface py-2 ps-4 pe-2 text-ui-base text-fg">
      <span>Exchange rates</span>
      <button
        type="button"
        aria-label="Update exchange rates"
        aria-busy={busy}
        className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-button border border-(--merino-control-edge) bg-fill text-fg hover:bg-fill-hover pointer-coarse:size-(--merino-hit-min)"
        onClick={() => {
          setBusy(true);
          setTimeout(() => setBusy(false), 1800);
        }}
      >
        {/* The icon and the spinner share a 16 px box, so the button never changes size. */}
        <span className="flex size-4 items-center justify-center">
          {busy ? (
            <Spinner />
          ) : (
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
              <path d="M13 8a5 5 0 1 1-1.5-3.6M13 2.5V5h-2.5" />
            </svg>
          )}
        </span>
      </button>
      <span role="status" className="sr-only">
        {busy ? "Updating exchange rates" : ""}
      </span>
    </div>
  );
}
```

### Over a panel

A cover with the spinner hides the old totals while new ones load, at the same height.

```tsx
"use client";

import { useState } from "react";
import { Spinner } from "@/components/merino-ui/spinner";

const rows = [
  ["Open invoices", "12"],
  ["Overdue", "3"],
  ["Paid this month", "€18,420"],
];

export function Example() {
  const [busy, setBusy] = useState(true);
  return (
    <div className="grid w-full max-w-sm gap-3">
      <div
        aria-busy={busy}
        className="relative overflow-hidden rounded-card border border-hairline bg-surface"
      >
        <dl
          // The old numbers stay mounted under the cover, so the panel keeps its height.
          className="grid gap-3 p-4 text-ui-base text-fg"
          inert={busy}
        >
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt>{label}</dt>
              <dd className="tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        {busy ? (
          <div
            data-cover=""
            className="absolute inset-0 flex items-center justify-center bg-surface"
          >
            <Spinner label="Updating totals" showLabel />
          </div>
        ) : null}
      </div>
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setBusy((value) => !value)}
      >
        {busy ? "Finish updating" : "Update totals"}
      </button>
    </div>
  );
}
```

### Sizes

Three sizes, the largest for a whole panel.

```tsx
import { Spinner } from "@/components/merino-ui/spinner";

export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Spinner size="sm" label="Loading, small" />
      <Spinner label="Loading, medium" />
      <Spinner size="lg" label="Loading, large" />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `string` |  | What is loading. With it the spinner is a status region; without it, decoration hidden from assistive technology. |
| `showLabel` | `boolean` | `false` | Shows the label beside the arc instead of only to screen readers. |
| `delay` | `number` | `0` | Milliseconds before the arc and label appear. 300 suits most requests. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Diameter: 12, 16 or 24 px. |
| `className` | `string` |  | Merged last on the root. The arc takes the text colour, accent by default; text-current inherits it. |
| `style` | `CSSProperties` |  | Applied to the root. |
| `ref` | `Ref<HTMLSpanElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- With a label the root has role=status, so the label is announced politely once it appears.
- The status region is in the page from the first render, also while a delay runs, so screen readers pick up the label.
- Without a label the spinner is aria-hidden; name the busy region yourself, for example with aria-busy on its container.

## Motion

The arc turns on a loop timed by --merino-dur-slow, only while the spinner is shown. With reduced motion (system setting or data-motion="reduced") the arc stands still.

## Responsive

Inline and fixed in size; the label wraps with the text around it.

## Notes for AI

- Always pass label unless the spinner sits inside a control that already says it is busy, such as a button with aria-busy.
- Unmount the spinner when the work ends and show the result; do not leave it turning.
- Use delay={300} for requests that are often fast.

## Related

Links to read next; none of them is installed with this item.

- [Async button](https://merino-ui.com/async-button/markdown) (`async-button`)
- [Progress](https://merino-ui.com/progress/markdown) (`progress`)
- [Skeleton](https://merino-ui.com/skeleton/markdown) (`skeleton`)

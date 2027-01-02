# Progress

> Progress for work with a known or unknown length, as a horizontal bar or a ring, with an optional label and value.

Item `progress`, kind component, category `feedback`, free (MIT).

## When to use

- Showing how far an upload, import or multi-step task has got.
- Showing that work is running when its length is unknown: pass value={null}.

## When not to use

- A value inside a known range that is not task progress, such as disk usage; use a meter.
- Loading content of a known shape; use a skeleton.

## Install

```sh
npx shadcn@latest add @merino-ui/progress
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/progress.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Progress } from "@/components/merino-ui/progress";

export function UploadProgress({ percent }: { percent: number }) {
  return <Progress label="Uploading report" value={percent} showValue />;
}
```

## Examples

### Custom range and format

max and format show a value as gigabytes or euros instead of a percentage.

```tsx
import { Progress } from "@/components/merino-ui/progress";

export function Example() {
  return (
    <div className="grid max-w-md gap-6">
      <Progress
        label="Storage used"
        value={11.4}
        max={15}
        showValue
        format={{ style: "unit", unit: "gigabyte", maximumFractionDigits: 1 }}
      />
      <Progress
        label="Fundraising goal"
        value={18500}
        max={25000}
        tone="success"
        showValue
        format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
      />
    </div>
  );
}
```

### Tone from a threshold

The tone switches from accent to warning to danger as a quota fills up.

```tsx
"use client";

import { useState } from "react";
import { Progress, type ProgressTone } from "@/components/merino-ui/progress";

function toneFor(percent: number): ProgressTone {
  if (percent >= 90) return "danger";
  if (percent >= 70) return "warning";
  return "accent";
}

export function Example() {
  const [percent, setPercent] = useState(55);
  return (
    <div className="grid max-w-md gap-3">
      <Progress label="API quota" value={percent} tone={toneFor(percent)} showValue />
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setPercent((p) => (p >= 100 ? 55 : Math.min(100, p + 15)))}
      >
        Simulate 15% more usage
      </button>
    </div>
  );
}
```

### Indeterminate to done

A null value shows unknown length, then a number and a success tone once the work finishes.

```tsx
"use client";

import { useEffect, useState } from "react";
import { Progress } from "@/components/merino-ui/progress";

export function Example() {
  const [step, setStep] = useState<"waiting" | "running" | "done">("waiting");
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    if (step === "waiting") {
      const id = setTimeout(() => setStep("running"), 800);
      return () => clearTimeout(id);
    }
    if (step === "running") {
      const id = setInterval(() => {
        setPercent((p) => {
          if (p >= 100) {
            setStep("done");
            return 100;
          }
          return p + 20;
        });
      }, 400);
      return () => clearInterval(id);
    }
  }, [step]);

  return (
    <div className="max-w-md">
      <Progress
        label={
          step === "waiting"
            ? "Contacting the server"
            : step === "done"
              ? "Backup complete"
              : "Backing up photos"
        }
        value={step === "waiting" ? null : percent}
        tone={step === "done" ? "success" : "accent"}
        showValue
      />
    </div>
  );
}
```

### Ring

shape="ring" draws the same progress as a circle with the percentage inside, for a card or a file row.

```tsx
import { Progress } from "@/components/merino-ui/progress";

export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Progress shape="ring" size="lg" value={64} showValue label="Uploading 3 files" />
      <Progress shape="ring" size="sm" value={null} label="Preparing export" />
    </div>
  );
}
```

### Tones and sizes

The tone says how the work goes; bars and rings come in three sizes.

```tsx
import { Progress } from "@/components/merino-ui/progress";

export function Example() {
  return (
    <div className="grid w-full max-w-md gap-6">
      <Progress label="Uploading report" value={64} showValue />
      <Progress label="Import finished" value={100} tone="success" showValue />
      <Progress label="Storage almost full" value={92} tone="warning" showValue />
      <Progress label="Sync failed" value={38} tone="danger" showValue />
      <div className="grid gap-3">
        <Progress aria-label="Small bar" size="sm" value={40} />
        <Progress aria-label="Medium bar" size="md" value={40} />
        <Progress aria-label="Large bar" size="lg" value={40} />
      </div>
      <div className="flex items-center gap-6">
        <Progress shape="ring" size="sm" aria-label="Small ring" value={40} />
        <Progress shape="ring" aria-label="Medium ring" value={40} showValue tone="success" />
        <Progress shape="ring" size="lg" aria-label="Large ring" value={40} showValue />
      </div>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `value` | `number \| null` |  | Required. Current value; null is indeterminate. |
| `min` | `number` | `0` | Defaults to 0. |
| `max` | `number` | `100` | Defaults to 100. |
| `shape` | `"bar" \| "ring"` | `"bar"` | A horizontal bar, or a ring with the value inside and the label beside it. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Bar height, or ring diameter (32, 48 or 64 px). Defaults to md. |
| `tone` | `"accent" \| "success" \| "warning" \| "danger"` | `"accent"` | Colour of the filled part. Defaults to accent. |
| `label` | `ReactNode` |  | Visible name above the bar; also the accessible name. |
| `showValue` | `boolean` | `false` | Shows the formatted value beside the label, or inside a md or lg ring. Hidden while indeterminate. |
| `format` | `Intl.NumberFormatOptions` |  | How the value is formatted for display and for assistive technology. |
| `className` | `string` |  | Merged last on the root, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- The root has role=progressbar with aria-valuenow, aria-valuemin and aria-valuemax; indeterminate omits aria-valuenow.
- It needs an accessible name: pass label, aria-label or aria-labelledby.
- Colour is not the only signal: show the value or a label for anything important.

## Motion

The fill eases over --merino-dur-base: the bar's width, the ring's arc. Indeterminate slides a bar across the track, or turns a quarter arc around the ring, on a loop. With reduced motion the loop stops: the bar is a static, dimmed full track and the ring's arc stands still.

## Responsive

The bar fills the width of its container; the header wraps no further than one line of label and value. The ring keeps its size and its label sits beside it.

## Notes for AI

- Always give it a name with label or aria-label.
- Pass value={null} when the length is unknown, a number from min to max otherwise.
- Use tone="success" once complete or tone="danger" after a failure; the bar itself does not change tone.

## Related

Links to read next; none of them is installed with this item.

- [Skeleton](https://merino-ui.com/skeleton/markdown) (`skeleton`)
- [Status dot](https://merino-ui.com/status-dot/markdown) (`status-dot`)
- [Toast](https://merino-ui.com/toast/markdown) (`toast`)

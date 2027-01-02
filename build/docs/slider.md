# Slider

> A precise slider for one value or a range, with a value readout, three sizes, vertical orientation and full keyboard control.

Item `slider`, kind component, category `forms`, free (MIT).

## When to use

- Picking a number from a bounded range where the rough position matters more than the exact digit, such as volume or brightness.
- Choosing a minimum and a maximum together, such as a price filter, with an array value.

## When not to use

- An exact number that people type or know; use a text field.
- A choice among a few named options; use a radio group or select.
- Progress that people only read; use a progress bar.

## Install

```sh
npx shadcn@latest add @merino-ui/slider
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/slider.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
"use client";

import { Slider } from "@/components/merino-ui/slider";

export function Volume() {
  return (
    <Slider
      label="Volume"
      showValue
      defaultValue={40}
      onValueChange={(value) => console.log(value)}
    />
  );
}

export function PriceRange() {
  return (
    <Slider
      label="Price"
      showValue
      thumbLabels={["Minimum price", "Maximum price"]}
      defaultValue={[20, 80]}
      min={0}
      max={200}
      step={5}
    />
  );
}
```

## Examples

### Sizes

The track and the thumb grow together.

```tsx
import { Slider } from "@/components/merino-ui/slider";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-6">
      <Slider label="Small" size="sm" defaultValue={30} />
      <Slider label="Medium" size="md" defaultValue={50} />
      <Slider label="Large" size="lg" defaultValue={65} />
    </div>
  );
}
```

### Controlled with currency format

A stepped slider holds its value in state and shows it as euros through format.

```tsx
"use client";

import { useState } from "react";
import { Slider } from "@/components/merino-ui/slider";

export function Example() {
  const [budget, setBudget] = useState(1500);
  return (
    <div className="grid max-w-md gap-3">
      <Slider
        label="Monthly budget"
        showValue
        min={500}
        max={5000}
        step={100}
        largeStep={500}
        value={budget}
        onValueChange={(next) => setBudget(typeof next === "number" ? next : (next[0] ?? 0))}
        format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
      />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        About {Math.round(budget / 30)} euros per day.
      </p>
    </div>
  );
}
```

### Range committed on release

Two thumbs with a minimum gap; onValueCommitted fires once when a drag ends.

```tsx
"use client";

import { useState } from "react";
import { Slider } from "@/components/merino-ui/slider";

export function Example() {
  const [committed, setCommitted] = useState<readonly number[]>([200, 800]);
  return (
    <div className="grid max-w-md gap-3">
      <Slider
        label="Rent per month"
        showValue
        min={0}
        max={2000}
        step={50}
        minStepsBetweenValues={2}
        defaultValue={[200, 800]}
        thumbLabels={["Minimum rent", "Maximum rent"]}
        onValueCommitted={(next) => setCommitted(Array.isArray(next) ? next : [Number(next)])}
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        Searching apartments from {committed[0]} to {committed[1]} dollars.
      </p>
    </div>
  );
}
```

### Submitting with a form

The name prop adds a hidden input so the value is part of the form data.

```tsx
"use client";

import { useState } from "react";
import { Slider } from "@/components/merino-ui/slider";

export function Example() {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <form
      className="grid max-w-md gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const entry = new FormData(event.currentTarget).get("quality");
        setSent(typeof entry === "string" ? entry : "");
      }}
    >
      <Slider
        label="Export quality"
        name="quality"
        showValue
        size="lg"
        min={10}
        max={100}
        step={10}
        defaultValue={80}
      />
      <button
        type="submit"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
      >
        Export photos
      </button>
      <p className="text-ui-sm text-fg-muted" role="status">
        {sent === null ? "Nothing exported yet" : `Exported at quality ${sent}`}
      </p>
    </form>
  );
}
```

### Vertical and locked

A vertical slider fills the height of its parent; a disabled one only shows its value.

```tsx
import { Slider } from "@/components/merino-ui/slider";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-6">
      <div className="flex h-40 justify-center">
        <Slider orientation="vertical" aria-label="Level" defaultValue={60} />
      </div>
      <Slider label="Storage used" showValue defaultValue={50} disabled />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `value` | `number \| number[]` |  | Controlled value. An array renders one thumb per number. Pair with onValueChange. |
| `defaultValue` | `number \| number[]` |  | Initial value when uncontrolled. Defaults to min. |
| `onValueChange` | `(value: number \| readonly number[]) => void` |  | Called while dragging or pressing keys. Receives a number for a single value and an array for a range. |
| `onValueCommitted` | `(value: number \| readonly number[]) => void` |  | Called once when a drag or key press ends. |
| `min` | `number` | `0` | Lowest value. Defaults to 0. |
| `max` | `number` | `100` | Highest value. Defaults to 100. |
| `step` | `number` | `1` | Increment. Defaults to 1. |
| `largeStep` | `number` | `10` | Increment for Page Up, Page Down and Shift with an arrow. Defaults to 10. |
| `minStepsBetweenValues` | `number` |  | Range: smallest gap between thumbs, in steps. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Track and thumb size. Defaults to md. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Defaults to horizontal. A vertical slider fills the height of its parent. |
| `label` | `ReactNode` |  | Visible label that names the thumbs. Without one, pass aria-label or aria-labelledby. |
| `showValue` | `boolean` | `false` | Shows the current value or range beside the label. |
| `thumbLabels` | `string[]` |  | Range: an accessible name per thumb, such as ["Minimum price", "Maximum price"]. |
| `format` | `Intl.NumberFormatOptions` |  | Formats the readout and the spoken value, such as { style: "currency", currency: "EUR" }. |
| `disabled` | `boolean` |  | Ignores pointer and keyboard. |
| `name` | `string` |  | Name of the hidden input for form submission. |
| `className` | `string` |  | Merged last on the root, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop that points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Arrow Right, Arrow Up | Raises the focused thumb by one step. In right-to-left pages a horizontal slider counts from the right, so Left and Right swap. |
| Arrow Left, Arrow Down | Lowers the focused thumb by one step. Left and Right swap in right-to-left pages, as above. |
| Page Up, Page Down | Moves by the large step. |
| Home, End | Jumps to the minimum or maximum. |
| Tab, Shift+Tab | Moves between the thumbs of a range; a disabled slider is skipped. |

## Accessibility

- Each thumb is a native range input with role slider, aria-valuenow, aria-valuemin and aria-valuemax.
- The label names the thumbs. Give a range thumbLabels so each thumb has its own name.
- Touch targets reach 44 px on coarse pointers. Between two close thumbs of a range they meet halfway, so a finger takes the nearest thumb. Focus shows as a ring on the thumb.
- A value is never shown by colour alone: the readout and aria-valuetext carry it.

## Motion

The thumb grows slightly while dragged and settles with --merino-spring-toggle; focus ring and colours change over --merino-dur-fast. With reduced motion the thumb does not scale and changes are instant.

## Responsive

Fills the width of its container; the touch target grows to 44 px on coarse pointers. A vertical slider fills its parent's height, with at least 10 rem.

## Notes for AI

- Pass an array as value or defaultValue for a range; the number of thumbs follows its length.
- Always give a name: label for a visible one, aria-label otherwise, thumbLabels for each range thumb.
- Use format to show units; showValue then reads the formatted value.
- A vertical slider needs a parent with a height.
- Right-to-left needs only dir="rtl" on the page or on an element around the slider; Base UI's DirectionProvider is not needed for it.

## Related

Links to read next; none of them is installed with this item.

- `number-scrubber`
- [Progress](https://merino-ui.com/progress/markdown) (`progress`)
- [Switch](https://merino-ui.com/switch/markdown) (`switch`)

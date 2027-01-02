# Meter

> A level within a known range, such as storage used, with a label, value text and optional named segments.

Item `meter`, kind component, category `feedback`, free (MIT).

## When to use

- A level that sits within a range and is not task progress: storage used, seats taken, quota spent.
- A total split into named parts, such as storage by type, with segments.

## When not to use

- Work that moves toward done, such as an upload; use a progress bar or ring.
- Comparing many values over time; use a chart.

## Install

```sh
npx shadcn@latest add @merino-ui/meter
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/meter.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Meter } from "@/components/merino-ui/meter";

export function StorageMeter({ usedGb }: { usedGb: number }) {
  return <Meter label="Storage" value={usedGb} max={10} valueText={`${usedGb} of 10 GB`} />;
}
```

## Examples

### Storage by type

Segments split 7.2 of 10 GB into files, photos and backups, with a legend.

```tsx
import { Meter } from "@/components/merino-ui/meter";

export function Example() {
  return (
    <div className="max-w-md">
      <Meter
        label="Storage"
        max={10}
        valueText="7.2 of 10 GB"
        segments={[
          { label: "Files", value: 4.8, valueText: "4.8 GB" },
          { label: "Photos", value: 1.6, valueText: "1.6 GB" },
          { label: "Backups", value: 0.8, valueText: "0.8 GB" },
        ]}
      />
    </div>
  );
}
```

### Tone from a level

The caller turns the tone to warning as seats run out.

```tsx
"use client";

import { useState } from "react";
import { Meter } from "@/components/merino-ui/meter";

export function Example() {
  const [seats, setSeats] = useState(6);
  return (
    <div className="grid max-w-md gap-3">
      <Meter
        label="Seats"
        value={seats}
        max={10}
        valueText={`${seats} of 10 seats`}
        tone={seats >= 9 ? "warning" : "accent"}
      />
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setSeats((n) => (n >= 10 ? 6 : n + 1))}
      >
        Invite a teammate
      </button>
    </div>
  );
}
```

### In a table cell

One small meter per row, named for its team, turning to warning from 8 GB.

Also needs `table`: `npx shadcn@latest add @merino-ui/table`.

```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/merino-ui/table";
import { Meter } from "@/components/merino-ui/meter";

const teams = [
  { name: "Design", used: 8.6 },
  { name: "Sales", used: 3.1 },
  { name: "Finance", used: 1.4 },
];

export function Example() {
  return (
    <Table aria-label="Storage by team" className="max-w-md">
      <TableHeader>
        <TableRow>
          <TableHead>Team</TableHead>
          <TableHead className="w-3/5">Storage used</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {teams.map((team) => (
          <TableRow key={team.name}>
            <TableCell>{team.name}</TableCell>
            <TableCell>
              <Meter
                aria-label={`Storage used by ${team.name}`}
                size="sm"
                value={team.used}
                max={10}
                valueText={`${team.used} of 10 GB`}
                tone={team.used >= 8 ? "warning" : "accent"}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
```

### Money against a budget

format writes the value as euros, and locale keeps it the same everywhere.

```tsx
import { Meter } from "@/components/merino-ui/meter";

export function Example() {
  return (
    <div className="w-full max-w-md">
      <Meter
        label="Travel budget"
        value={3240}
        max={5000}
        showValue
        format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
        locale="en-GB"
      />
      <p className="mt-2 text-ui-sm text-fg-muted">€1,760 left until the end of March.</p>
    </div>
  );
}
```

### Sizes

Small in dense rows, large where the level is the point.

```tsx
import { Meter } from "@/components/merino-ui/meter";

export function Example() {
  return (
    <div className="grid w-full max-w-md gap-4">
      <Meter label="Small" size="sm" value={40} />
      <Meter label="Medium" size="md" value={40} />
      <Meter label="Large" size="lg" value={40} />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `value` | `number` |  | The level between min and max. With segments it defaults to their sum. |
| `min` | `number` | `0` | Bottom of the range. |
| `max` | `number` | `100` | Top of the range. |
| `label` | `ReactNode` |  | Visible name above the bar; also the accessible name. |
| `valueText` | `string` |  | Shown beside the label and used as aria-valuetext, such as "7.2 of 10 GB". |
| `showValue` | `boolean` | `false` | Shows the formatted value (a percentage by default) when there is no valueText. |
| `segments` | `{ label: string; value: number; valueText?: string; tone?: MeterTone }[]` |  | Splits the bar into named parts and adds a legend. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Bar height. |
| `tone` | `"accent" \| "info" \| "success" \| "warning" \| "danger"` | `"accent"` | Colour of the bar without segments. Segments take accent, info, warning, success and danger in order unless they name one. |
| `format` | `Intl.NumberFormatOptions` |  | How the value is formatted when there is no valueText. |
| `className` | `string` |  | Merged last on the root, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- The root has role=meter with aria-valuenow, aria-valuemin, aria-valuemax and, with valueText, that text as aria-valuetext.
- It needs an accessible name: pass label, aria-label or aria-labelledby.
- Segment colours are never the only signal: the legend names each part and its amount in text.

## Motion

None: the meter shows a level and does not move. Reduced motion changes nothing.

## Responsive

Fills the width of its container; the legend wraps onto more lines on narrow screens.

## Notes for AI

- Use a meter for a level and a progress bar for work that finishes.
- Give valueText in the person's units, such as "7.2 of 10 GB", rather than a bare percentage.
- Segment values share the unit of max; their sum is the meter's value unless value is passed.

## Related

Links to read next; none of them is installed with this item.

- [Progress](https://merino-ui.com/progress/markdown) (`progress`)
- [Status dot](https://merino-ui.com/status-dot/markdown) (`status-dot`)
- [Badge](https://merino-ui.com/badge/markdown) (`badge`)

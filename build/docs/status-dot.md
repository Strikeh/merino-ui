# Status dot

> A small coloured dot with an accessible label that shows a status at a glance.

Item `status-dot`, kind component, category `feedback`, free (MIT).

## When to use

- Next to a name or label to show online, healthy, warning or failed state.

## When not to use

- As the only carrier of an important message; pair it with visible text.

## Install

```sh
npx shadcn@latest add @merino-ui/status-dot
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/status-dot.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`.

## Usage

```tsx
import { StatusDot } from "@/components/merino-ui/status-dot";

export function ServerRow({ online }: { online: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <StatusDot tone={online ? "success" : "danger"} label={online ? "Online" : "Offline"} />
      <span>api-eu-1</span>
    </div>
  );
}
```

## Examples

### Service status list

Each tone paired with a visible state name and last-check time.

```tsx
import { StatusDot, type StatusDotTone } from "@/components/merino-ui/status-dot";

const services: Array<{ name: string; tone: StatusDotTone; state: string; checked: string }> = [
  { name: "Checkout API", tone: "success", state: "Operational", checked: "2 minutes ago" },
  { name: "Image processing", tone: "warning", state: "Degraded", checked: "5 minutes ago" },
  { name: "Email delivery", tone: "danger", state: "Outage", checked: "1 minute ago" },
  { name: "Reporting", tone: "neutral", state: "Paused", checked: "3 hours ago" },
];

export function Example() {
  return (
    <ul className="grid max-w-md gap-3">
      {services.map((service) => (
        <li key={service.name} className="flex items-center gap-3 text-ui-base text-fg">
          <StatusDot tone={service.tone} label={service.state} />
          <span className="flex-1">{service.name}</span>
          <span className="text-ui-sm text-fg-muted">Checked {service.checked}</span>
        </li>
      ))}
    </ul>
  );
}
```

### Custom size

The dot takes a className, so presence indicators can be larger or smaller.

```tsx
import { StatusDot } from "@/components/merino-ui/status-dot";

export function Example() {
  return (
    <div className="flex max-w-md flex-col gap-4 text-ui-base text-fg">
      <p className="flex items-center gap-2">
        <StatusDot tone="success" label="Online" className="size-3" />
        <span>Amélie Dubois is online</span>
      </p>
      <p className="flex items-center gap-2">
        <StatusDot tone="warning" label="Away" className="size-1.5" />
        <span>Tomas Berg is away</span>
      </p>
      <p className="flex items-center gap-2">
        <StatusDot tone="neutral" label="Offline" className="animate-none" />
        <span>Priya Raman was last seen on Friday</span>
      </p>
    </div>
  );
}
```

### In a table row

The word beside the dot says the state, so the dot is hidden from screen readers.

Also needs `table`: `npx shadcn@latest add @merino-ui/table`.

```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/merino-ui/table";
import { StatusDot, type StatusDotTone } from "@/components/merino-ui/status-dot";

const runs: Array<{ job: string; state: string; tone: StatusDotTone; when: string }> = [
  { job: "Nightly backup", state: "Succeeded", tone: "success", when: "03:00" },
  { job: "Bank import", state: "Failed", tone: "danger", when: "06:15" },
  { job: "Reminder emails", state: "Scheduled", tone: "neutral", when: "17:00" },
];

export function Example() {
  return (
    <Table aria-label="Today's jobs" className="max-w-md">
      <TableHeader>
        <TableRow>
          <TableHead>Job</TableHead>
          <TableHead>State</TableHead>
          <TableHead align="end">Time</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {runs.map((run) => (
          <TableRow key={run.job}>
            <TableCell>{run.job}</TableCell>
            <TableCell>
              <span className="flex items-center gap-2">
                {/* The word beside it says the state, so the dot is hidden from screen readers. */}
                <StatusDot tone={run.tone} label={run.state} aria-hidden="true" />
                {run.state}
              </span>
            </TableCell>
            <TableCell numeric>{run.when}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
```

### A state that changes

A live region announces the new connection state as the dot changes colour.

```tsx
"use client";

import { useState } from "react";
import { StatusDot, type StatusDotTone } from "@/components/merino-ui/status-dot";

const states: Array<{ text: string; tone: StatusDotTone }> = [
  { text: "Connected", tone: "success" },
  { text: "Reconnecting", tone: "warning" },
  { text: "Disconnected", tone: "danger" },
];

export function Example() {
  const [step, setStep] = useState(0);
  const state = states[step] ?? states[0]!;
  return (
    <div className="flex w-full max-w-sm flex-wrap items-center justify-between gap-3 rounded-card border border-hairline bg-surface py-2 ps-4 pe-2 text-ui-base text-fg">
      {/* The live region announces each new state; the dot repeats it in colour. */}
      <p role="status" className="flex items-center gap-2">
        <StatusDot tone={state.tone} label={state.text} aria-hidden="true" />
        {state.text}
      </p>
      <button
        type="button"
        className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg hover:bg-fill-hover pointer-coarse:h-(--merino-hit-min)"
        onClick={() => setStep((value) => (value + 1) % states.length)}
      >
        Change connection
      </button>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `tone` | `"neutral" \| "success" \| "warning" \| "danger"` | `"neutral"` | Defaults to neutral. |
| `label` | `string` |  | Required. Becomes the accessible name. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the dot. |
| `ref` | `Ref<HTMLSpanElement>` |  | React 19 ref prop; points at the dot. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Renders role=img with the label as its accessible name.
- Colour is never the only signal: the label is required.

## Motion

None.

## Responsive

Fixed 0.5rem size; scales with the root font size.

## Notes for AI

- Always pass a meaningful label; do not set it to an empty string.

## Related

Links to read next; none of them is installed with this item.

- [Badge](https://merino-ui.com/badge/markdown) (`badge`)
- [Avatar](https://merino-ui.com/avatar/markdown) (`avatar`)

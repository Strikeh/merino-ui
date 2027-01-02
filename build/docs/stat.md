# Stat

> A labelled figure with an optional change that can mark a rise as bad news, a comparison note, a definition tooltip and a loading state; StatGroup lines several up between hairlines.

Item `stat`, kind component, category `data-display`, free (MIT).

## When to use

- A headline figure with its label, such as revenue, sign-ups or seats used.
- A row of key figures at the top of a page or report, with StatGroup.
- A figure whose change needs a colour that says good or bad, such as churn going up.

## When not to use

- Values over time with axes; use a chart.
- Many figures to compare, sort or filter; use Table or Data table.
- A label-value list of details, such as an order summary; write it as text or a table.

## Install

```sh
npx shadcn@latest add @merino-ui/stat
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/stat.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `badge`, `card`, `skeleton`, `tooltip`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { StatGroup, StatItem } from "@/components/merino-ui/stat";

export function MonthlyFigures() {
  return (
    <StatGroup label="This month">
      <StatItem label="Revenue" value="EUR 48,200" change="+12.4%" note="vs last month" />
      <StatItem label="Churn" value="2.1%" change="+0.6%" changeTone="danger" />
      <StatItem label="Active seats" value="312" suffix="of 400" />
    </StatGroup>
  );
}
```

## Examples

### A rise that is bad news

Churn went up 0.6%, so the change is drawn in the danger tone while it still points up.

```tsx
import { StatGroup, StatItem } from "@/components/merino-ui/stat";

export function Example() {
  return (
    <StatGroup label="Retention this month" variant="outline">
      <StatItem
        label="Churn"
        value="2.1%"
        change="+0.6%"
        changeTone="danger"
        note="vs last month"
      />
      <StatItem
        label="Failed payments"
        value="37"
        change="-22%"
        changeTone="success"
        note="vs last month"
      />
    </StatGroup>
  );
}
```

### Loading row

The group keeps every label and holds the figures' places until the data arrives.

```tsx
import { StatGroup, StatItem } from "@/components/merino-ui/stat";

export function Example() {
  return (
    <StatGroup label="This month" loading>
      <StatItem label="Revenue" value="EUR 48,200" />
      <StatItem label="Churn" value="2.1%" />
      <StatItem label="Active seats" value="312" suffix="of 400" />
    </StatGroup>
  );
}
```

### Raised with a definition

A raised stat whose info button explains how the figure is counted.

```tsx
import { StatItem } from "@/components/merino-ui/stat";

export function Example() {
  return (
    <div className="w-full max-w-xs">
      <StatItem
        variant="raised"
        label="Active seats"
        value="312"
        suffix="of 400"
        change="+18"
        note="since 1 March"
        definition="People who signed in at least once in the last 30 days. Invited people who never signed in do not count."
      />
    </div>
  );
}
```

### A count that falls

Closing a ticket rolls the figure down and the change beside it follows. Fewer is better here, so the drop is drawn in the success tone.

```tsx
"use client";

import { useState } from "react";
import { StatItem } from "@/components/merino-ui/stat";

const yesterday = 44;

export function Example() {
  const [open, setOpen] = useState(42);
  return (
    <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
      <StatItem
        variant="outline"
        className="w-64"
        label="Open tickets"
        value={open}
        change={`-${yesterday - open}`}
        changeTone="success"
        note="since yesterday"
      />
      <button
        type="button"
        className="inline-flex h-(--merino-control-h-md) cursor-pointer items-center rounded-button border border-(--merino-control-edge) bg-fill px-(--merino-control-px-md) text-ui-base font-medium text-fg shadow-(--merino-button-shadow) outline-none hover:bg-fill-hover focus-visible:shadow-(--merino-focus-ring) aria-disabled:cursor-not-allowed aria-disabled:text-fg-disabled aria-disabled:hover:bg-fill pointer-coarse:min-h-(--merino-hit-min)"
        aria-disabled={open === 0}
        onClick={() => setOpen((n) => Math.max(0, n - 1))}
      >
        Close a ticket
      </button>
    </div>
  );
}
```

### A row of figures

A group splits one row with hairlines and stacks when narrow.

```tsx
import { StatGroup, StatItem } from "@/components/merino-ui/stat";

export function Example() {
  return (
    <div className="grid w-full max-w-2xl gap-6">
      <StatGroup label="This month">
        <StatItem label="Revenue" value="EUR 48,200" change="+12.4%" note="vs last month" />
        <StatItem label="Churn" value="2.1%" change="+0.6%" changeTone="danger" />
        <StatItem label="Active seats" value="312" suffix="of 400" />
      </StatGroup>
      <StatGroup label="Support this week" variant="outline">
        <StatItem label="Open tickets" value="128" change="-18%" changeTone="success" />
        <StatItem label="First reply" value="1 h 42 min" change="0%" note="vs last week" />
      </StatGroup>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `StatItem: label` | `ReactNode` |  | What the figure measures, such as Revenue. Required. |
| `StatItem: value` | `ReactNode` |  | The figure, formatted by you, such as EUR 48,200. Required. A text or number value rolls its digits when it changes; an element is shown as it is. |
| `StatItem: suffix` | `ReactNode` |  | Smaller muted text after the value, such as of 400. |
| `StatItem: change` | `ReactNode` |  | The change against the comparison period, formatted by you, such as +12.4%. Shown in a small badge with an arrow. |
| `StatItem: direction` | `"up" \| "down" \| "flat"` |  | Direction of the change. Defaults to the sign of a text or number change: a leading + is up, - is down, anything else flat. |
| `StatItem: changeTone` | `"success" \| "danger" \| "warning" \| "neutral"` |  | Colour of the change. Defaults to success when up, danger when down and neutral when flat; set danger on a rise that is bad news. |
| `StatItem: note` | `ReactNode` |  | What the change is measured against, such as vs last month. |
| `StatItem: definition` | `ReactNode` |  | How the figure is defined, shown in a tooltip behind an info button after the label. |
| `StatItem: labels` | `{ up?, down?, flat?, definition?: string }` |  | The words a screen reader says, for another language: up, down and flat before the change, and definition before the label on the definition's button. Left out, a word is English: "Up", "Down", "No change" and "Definition of". |
| `StatItem: loading` | `boolean` |  | Shows placeholders for the value and the change while the label stays. Left out, it follows the group's loading, else false. |
| `StatGroup: loading` | `boolean` | `false` | Shows placeholders in every stat of the group and marks the group busy. |
| `variant` | `"plain" \| "outline" \| "raised"` | `"plain"` | StatItem and StatGroup: plain has no frame, outline draws a hairline card, raised a card with a shadow. Inside a group only the group's variant counts. |
| `StatGroup: label` | `string` |  | Accessible name of the list of stats, such as This month. |
| `StatItem: container` | `HTMLElement \| ref` |  | Mount point of the definition's tooltip, to inherit a themed subtree. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders the root of StatItem or StatGroup as another element, keeping its hooks and classes. |
| `className` | `string` |  | Merged last onto the root, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root of StatItem or StatGroup. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves to the info button of a stat with a definition and opens its tooltip. A stat without one is not a tab stop. |
| Escape | Closes the open definition tooltip. |

## Accessibility

- The change starts with a hidden Up, Down or No change, so the arrow and colour are never the only signal of direction.
- The info button is named Definition of and the stat's label, such as Definition of Revenue, and the tooltip describes it while open.
- StatGroup is a list, named by its label; a loading stat or group sets aria-busy and its placeholders are hidden from assistive technology.
- A rolling figure is read as one piece of text, such as 1,302; its digit columns are hidden from assistive technology.
- Tooltips do not open on touch, so a definition must add to the figure, never carry something a person needs.

## Motion

When a text or number value changes, each changed digit rolls to its new place over --merino-dur-slow with --merino-ease-standard, the number-tick way, turning the way the whole number moved: from 1,289 to 1,290 the last digit rolls on from 9 to 0. Signs, separators and units stay still. The first figure and the figure that arrives after loading do not roll: a stat rendered with its data does not move, and one that was loading fades in over --merino-enter-fade. The info button's colour changes over --merino-dur-fast. With reduced motion the new figure shows at once and the fade stays short.

## Responsive

A stat fills its column and the value wraps at a space rather than overflow. StatGroup is a row of equal columns split by hairlines and stacks them, split by horizontal hairlines, when its own width is under 480 px; its values step up a size from 896 px. The info button gets a 44 px touch target on coarse pointers.

## Notes for AI

- Format value and change yourself (currency, percent, locale); the stat only lays them out.
- A signed change string sets the direction: +12.4% is up, -3% is down. Pass direction when the text has no sign.
- Set changeTone="danger" for a metric where a rise is bad, such as churn, cost or errors, and changeTone="success" for one where a fall is good.
- Pass StatItem elements as direct children of StatGroup; each becomes one list item. Set the variant on the group, not on its stats.
- Use suffix for a total or unit beside the value, as value="312" suffix="of 400".
- Pass a live figure as text or a number so its digits roll when it changes; keep its format stable, as 1,284 then 1,302, so only the digits that differ move.
- Do not give a definition to a stat rendered as a link: the info button would sit inside the link.

## Related

Links to read next; none of them is installed with this item.

- `stats-overview`
- [Badge](https://merino-ui.com/badge/markdown) (`badge`)
- [Card](https://merino-ui.com/card/markdown) (`card`)

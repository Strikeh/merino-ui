# Number tick

> Each digit of a number rolls to its new value, so a changing count reads as a change and not a flicker.

Item `number-tick`, kind motion, category `motion`, free (MIT).

## When to use

- A metric, price or count that changes while the person watches.
- A quantity stepper whose value is the focus.

## When not to use

- A number that changes many times a second; roll only on meaningful changes.
- Text that is not a number; use text-swap.

## Install

```sh
npx shadcn@latest add @merino-ui/number-tick
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/number-tick.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`.

Import components/merino-ui/motion/number-tick.css in your global stylesheet, after merino-ui.css.

## Usage

```tsx
import { NumberTick } from "@/components/merino-ui/motion/number-tick";
import "@/components/merino-ui/motion/number-tick.css";

export function Visitors({ count }: { count: number }) {
  return (
    <p style={{ fontSize: "2rem" }}>
      <NumberTick value={count} /> visitors
    </p>
  );
}
```

## Examples

### Price

A price with a decimal separator keeps its separator still while the digits roll.

```tsx
"use client";

import { useState } from "react";
import { NumberTick } from "@/components/merino-ui/motion/number-tick";
import "@/components/merino-ui/motion/number-tick.css";

export function Example() {
  const [seats, setSeats] = useState(3);
  return (
    <div className="flex items-center gap-3 text-ui-sm">
      <button
        type="button"
        className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setSeats((n) => n + 1)}
      >
        Add seat
      </button>
      <span className="text-xl">
        <NumberTick value={seats * 1249} locale="de-DE" /> per year
      </span>
    </div>
  );
}
```

### Static count

A number that never changes renders as plain digits with no motion.

```tsx
import { NumberTick } from "@/components/merino-ui/motion/number-tick";
import "@/components/merino-ui/motion/number-tick.css";

export function Example() {
  return (
    <p className="text-xl">
      <NumberTick value={2048} /> downloads
    </p>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `value` | `number` |  | NumberTick: the number to show. |
| `locale` | `string` | `"en-US"` | NumberTick: locale for the digit grouping and separators. |
| `className` | `string` |  | NumberTick: merged onto the wrapper. |
| `--merino-digit` | `CSS variable` |  | On each digit strip: which digit, 0 to 9, to show. On each row of a strip: the digit it draws, which moves it to its place. Set by NumberTick. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- The wrapper carries the whole number as its accessible text; the rolling digits are hidden from assistive technology.
- Put the number in a live region only if every change matters.

## Motion

Each digit strip slides over --merino-dur-slow with --merino-ease-standard. With reduced motion (system setting or data-motion="reduced") digits change at once, with no roll.

## Responsive

The digits use tabular numerals and the font size of the parent, so the number never changes width mid-roll.

## Notes for AI

- Use NumberTick with a number value; it formats it and renders one strip per digit.
- Set the font size on the parent. Digits are keyed from the right, so adding a digit keeps the others in place.

## Related

Links to read next; none of them is installed with this item.

- [Text swap](https://merino-ui.com/text-swap/markdown) (`text-swap`)
- [Rise in](https://merino-ui.com/rise-in/markdown) (`rise-in`)
- [Sliding indicator](https://merino-ui.com/sliding-indicator/markdown) (`sliding-indicator`)

## Used by

Items whose own motion follows this recipe. A link only: the recipe is not part of their install.

- [Button](https://merino-ui.com/button/markdown) (`button`)
- [Password field](https://merino-ui.com/password-field/markdown) (`password-field`)
- `selection-bar`
- `line-chart`
- `bar-chart`
- `donut-chart`
- `trend-card`
- [Stat](https://merino-ui.com/stat/markdown) (`stat`)
- `pricing-table`
- `logbook`
- `data-grid`

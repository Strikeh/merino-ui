# Calendar

> A month grid for picking one date, with arrow, Page Up, Page Down, Home and End keys, min, max and disabled days, and month names, digits and week start from the locale.

Item `calendar`, kind component, category `forms`, free (MIT).

## When to use

- Picking one day with the month always in view: an agenda, a booking panel, a delivery day.
- The month grid inside your own popover or panel; Date picker already pairs it with a text field.
- Days that must be limited by a first day, a last day or a rule such as no weekends.

## When not to use

- A date a person knows by heart, such as a birth date; use Date picker, which also accepts typing.
- A start and an end date; use Date range picker.
- Times of day; use Time field.

## Install

```sh
npx shadcn@latest add @merino-ui/calendar
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/calendar.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
"use client";

import { useState } from "react";
import { Calendar } from "@/components/merino-ui/calendar";

export function DeliveryDay() {
  const [day, setDay] = useState<string | null>(null);
  return <Calendar value={day} onValueChange={setDay} aria-label="Delivery day" />;
}
```

## Examples

### Controlled

Holds the chosen day in state and reads it back as an ISO date; null means no choice.

```tsx
"use client";

import { useState } from "react";
import { Calendar } from "@/components/merino-ui/calendar";

export function Example() {
  const [day, setDay] = useState<string | null>("2026-12-24");
  return (
    <div className="grid w-fit gap-3">
      <Calendar today="2026-12-21" value={day} onValueChange={setDay} aria-label="Delivery day" />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {day === null ? "No delivery day chosen." : `Delivery on ${day}`}
      </p>
    </div>
  );
}
```

### Booking days

Two months, a first and last bookable day, and weekends switched off with isDateDisabled.

```tsx
"use client";

import { Calendar } from "@/components/merino-ui/calendar";

function closedOnWeekend(iso: string) {
  return [0, 6].includes(new Date(`${iso}T00:00:00Z`).getUTCDay());
}

export function Example() {
  return (
    <div className="w-fit max-w-full overflow-x-auto">
      <Calendar
        today="2026-05-20"
        months={2}
        min="2026-06-01"
        max="2026-09-30"
        isDateDisabled={closedOnWeekend}
        defaultFocusedDate="2026-06-01"
        aria-label="Arrival day"
      />
    </div>
  );
}
```

### Locale

Month names, digits and the first day of the week follow the locale, here Dutch and Arabic.

```tsx
"use client";

import { Calendar } from "@/components/merino-ui/calendar";

export function Example() {
  return (
    <div className="grid w-fit gap-6 sm:grid-cols-2">
      <Calendar today="2026-12-21" locale="nl-BE" defaultValue="2026-12-24" aria-label="Datum" />
      <Calendar today="2026-12-21" locale="ar-EG" defaultValue="2026-12-24" aria-label="التاريخ" />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `value` | `string \| null` |  | Controlled date as an ISO string, YYYY-MM-DD. Pair with onValueChange. null means none. |
| `defaultValue` | `string \| null` | `null` | Initial date when uncontrolled. |
| `onValueChange` | `(value: string) => void` |  | Called with the ISO date a person chooses. |
| `onDayActivate` | `(iso: string) => void` |  | Called each time a person activates an available day, including the day already chosen, which onValueChange skips. |
| `locale` | `string` | `the runtime's locale` | BCP 47 tag for month names, weekdays, digits and the first day of the week. |
| `weekStartsOn` | `number` | `0` | 0 Sunday to 6 Saturday. Used only where the runtime has no week data for the locale. |
| `min / max` | `string` |  | Earliest and latest ISO date that can be chosen. The arrows stop at their months. |
| `isDateDisabled` | `(iso: string) => boolean` |  | Marks single days as unavailable. |
| `today` | `string` | `the machine's date` | Today as an ISO date. Pass it for server rendering and tests. |
| `months` | `number` | `1` | How many months sit side by side. The arrows sit at the outer edges. |
| `defaultFocusedDate` | `string` | `the chosen date, or today` | The day that holds focus and decides the first month shown while nothing is chosen. |
| `range` | `{ start: string; end: string } \| null` | `null` | Draws a band from one date to another, for a host that chooses ranges. It chooses nothing by itself. |
| `marked` | `Array<string \| null>` |  | Dates drawn as chosen besides the value, for a host that chooses ranges. |
| `onDayPreview` | `(iso: string \| null) => void` |  | Called with the day the pointer or focus is on, and with null when the pointer leaves. |
| `labels` | `Partial<CalendarLabels>` |  | Its own words, for another language: calendar (names the whole when there is no aria-label), previousMonth and nextMonth. Left out, a word is English. Month and day names follow locale. |
| `aria-label` | `string` | `"Calendar"` | Names the group. Name it after what is chosen, such as Delivery day. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders the root as another element. |
| `className` | `string` |  | Merged last onto the root element. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves through the arrows, then into the grid, which is one tab stop on the focused day. |
| Arrow keys | Move the focused day by one day or one week; Left and Right swap in right-to-left pages. |
| Home / End | Jump to the first or last day of the week in the locale. |
| Page Up / Page Down | Move one month; with Shift, one year. |
| Enter / Space | Chooses the focused day. |

## Accessibility

- The root is a group named by aria-label; each month is a grid labelled by its heading.
- The focused day is the only tab stop and every day has a full-date accessible name.
- Each column heading carries the full weekday in abbr, also while it shows a narrow name.
- Today has aria-current=date; the chosen day has aria-selected; unavailable days have aria-disabled and stay focusable so the keys can pass over them.
- The month heading is a polite live region, so changing months is announced.
- Layout uses logical properties and the arrows mirror in right-to-left pages.

## Motion

Days change colour with --merino-dur-fast. Nothing else moves, so reduced motion changes nothing.

## Responsive

One month is about 14 rem wide, and 308 px on a touch screen, where a day is 44 by 44 px. In a narrower column the days narrow with it and stay 44 px tall, so the whole week stays in view. Where the short weekday names of the locale have no room, such as those of Swahili on a phone, the week is written in its narrow names until they do. Pass months={2} only where the container has room for two: those days keep their width.

## Notes for AI

- Dates in and out are ISO strings (YYYY-MM-DD), never Date objects, so no time zone can shift a day.
- Pass aria-label that says what the date is for.
- Use value with onValueChange for controlled use, defaultValue otherwise. onValueChange fires only for a chosen day, never with null.
- Pass today when rendering on a server so the output is deterministic.
- For a field with a typed date and a popover, use Date picker, which is built on this item.
- range, marked and onDayPreview exist so Date range picker can draw a range; do not use them for a single date.

## Related

Links to read next; none of them is installed with this item.

- [Date picker](https://merino-ui.com/date-picker/markdown) (`date-picker`)
- [Popover](https://merino-ui.com/popover/markdown) (`popover`)
- [Time field](https://merino-ui.com/time-field/markdown) (`time-field`)

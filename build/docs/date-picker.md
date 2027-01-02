# Date picker

> A text field that reads a date typed in the locale's order, with a calendar button that opens Calendar in a popover and optional quick chips such as Today and Next Monday.

Item `date-picker`, kind component, category `forms`, free (MIT).

## When to use

- One date in a form: a due date, a delivery day, a birth date.
- People who know the date and want to type it, and people who want to pick it.
- Common dates that deserve a shortcut, passed as quick picks.

## When not to use

- A start and an end date; use Date range picker.
- A month view that stays on the page; use Calendar.
- A time of day; use Time field.

## Install

```sh
npx shadcn@latest add @merino-ui/date-picker
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/date-picker.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `calendar`. npm packages: `@base-ui/react`.

## Usage

```tsx
"use client";

import { useState } from "react";
import { DatePicker } from "@/components/merino-ui/date-picker";

export function DueDate() {
  const [due, setDue] = useState<string | null>(null);
  return <DatePicker label="Due date" value={due} onValueChange={setDue} />;
}
```

## Examples

### Sizes

Small for dense rows and filters, large where the field is the main thing to do.

```tsx
import { DatePicker } from "@/components/merino-ui/date-picker";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <DatePicker
        label="Small"
        size="sm"
        locale="en-GB"
        today="2026-12-21"
        defaultValue="2026-12-01"
      />
      <DatePicker
        label="Medium"
        size="md"
        locale="en-GB"
        today="2026-12-21"
        defaultValue="2026-12-01"
      />
      <DatePicker
        label="Large"
        size="lg"
        locale="en-GB"
        today="2026-12-21"
        defaultValue="2026-12-01"
      />
    </div>
  );
}
```

### Quick picks

Chips for Today, Tomorrow and Next Monday, each a function of today's date.

```tsx
"use client";

import { DatePicker } from "@/components/merino-ui/date-picker";

function nextMonday(today: string) {
  const date = new Date(`${today}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + ((8 - date.getUTCDay()) % 7 || 7));
  return date.toISOString().slice(0, 10);
}

function tomorrow(today: string) {
  const date = new Date(`${today}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

export function Example() {
  return (
    <div className="w-full max-w-sm">
      <DatePicker
        label="Send reminder on"
        today="2026-12-21"
        quickPicks={[
          { label: "Today", date: (today) => today },
          { label: "Tomorrow", date: tomorrow },
          { label: "Next Monday", date: nextMonday },
        ]}
      />
    </div>
  );
}
```

### Locale and limits

Dutch order and month names, a first and last day, and Sundays switched off.

```tsx
"use client";

import { DatePicker } from "@/components/merino-ui/date-picker";

export function Example() {
  return (
    <div className="w-full max-w-sm">
      <DatePicker
        label="Afhaaldatum"
        description="Typ 24/12/2026 of kies een dag. Zondag is gesloten."
        locale="nl-BE"
        today="2026-12-21"
        min="2026-12-21"
        max="2027-01-31"
        isDateDisabled={(iso) => new Date(`${iso}T00:00:00Z`).getUTCDay() === 0}
        defaultValue="2026-12-24"
      />
    </div>
  );
}
```

### Form validation

A name submits the ISO date, and error shows until a date is chosen.

```tsx
"use client";

import { useState, type FormEvent } from "react";
import { DatePicker } from "@/components/merino-ui/date-picker";

export function Example() {
  const [due, setDue] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!data.get("due")) {
      setError("Choose a due date.");
      setMessage(null);
      return;
    }
    setError(null);
    setMessage(`Submitted due=${data.get("due") as string}.`);
  }

  return (
    <form onSubmit={submit} noValidate className="grid max-w-sm gap-3">
      <DatePicker
        label="Due date"
        name="due"
        today="2026-12-21"
        value={due}
        onValueChange={(next) => {
          setDue(next);
          if (next) setError(null);
        }}
        error={error}
      />
      <button
        type="submit"
        className="h-(--merino-control-h-md) w-fit cursor-pointer rounded-button bg-accent px-4 text-ui-base text-accent-fg pointer-coarse:min-h-(--merino-hit-min)"
      >
        Save task
      </button>
      {message ? (
        <p role="status" className="text-ui-sm text-fg-muted">
          {message}
        </p>
      ) : null}
    </form>
  );
}
```

### Locked

A disabled field keeps its date in view and opens no calendar.

```tsx
import { DatePicker } from "@/components/merino-ui/date-picker";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <DatePicker
        label="Locked date"
        locale="en-GB"
        today="2026-12-21"
        defaultValue="2026-11-30"
        disabled
      />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Required. Visible label that names the field. |
| `value` | `string \| null` |  | Controlled date as an ISO string, YYYY-MM-DD. Pair with onValueChange. null means none. |
| `defaultValue` | `string \| null` | `null` | Initial date when uncontrolled. |
| `onValueChange` | `(value: string \| null) => void` |  | Called with the ISO date, or null when the text is cleared or is not a usable date. |
| `open` | `boolean` |  | Controlled state of the popover. Pair with onOpenChange. |
| `defaultOpen` | `boolean` | `false` | Initial state of the popover when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` |  | Called when the popover opens or closes. |
| `locale` | `string` | `the runtime's locale` | BCP 47 tag for the order of day, month and year, month names, weekdays, digits and the first day of the week. |
| `weekStartsOn` | `number` | `0` | 0 Sunday to 6 Saturday. Used only where the runtime has no week data for the locale. |
| `min / max` | `string` |  | Earliest and latest ISO date. A typed date outside them shows an error. |
| `isDateDisabled` | `(iso: string) => boolean` |  | Marks single days as unavailable, in the calendar and for typed text. |
| `quickPicks` | `Array<{ label, date }>` | `none` | Chips above the calendar. date is an ISO date or a function of today. A chip outside min and max is disabled. |
| `today` | `string` | `the machine's date` | Today as an ISO date. Pass it for server rendering and tests. |
| `placeholder` | `string` | `the locale's pattern, such as dd/mm/yyyy` | Shown while the field is empty. |
| `labels` | `Partial<DatePickerLabels>` |  | The words of its own, for another language: openCalendar (name of the button), chooseDate (name of the open panel), quickPicks (name of the chips), notADate(example) and unavailable (the errors for typed text), and calendar, previousMonth and nextMonth of its Calendar. Left out, a word is English, such as "Choose date". Dates follow locale. |
| `name` | `string` |  | Submits the ISO date in a hidden input of this name. |
| `required` | `boolean` |  | Marks the text input required. |
| `description` | `ReactNode` |  | Help text, linked with aria-describedby. |
| `error` | `ReactNode` |  | Error message. Marks the field invalid and is linked with aria-describedby. Typed text that is not a date shows its own message when error is not set. |
| `invalid` | `boolean` |  | Invalid state without a message. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Defaults to md. |
| `disabled` | `boolean` |  | Blocks the input and the calendar button and removes them from the tab order. |
| `container` | `HTMLElement \| RefObject` |  | Where the popover mounts; pass an element inside a themed subtree. |
| `inputRef` | `Ref<HTMLInputElement>` |  | Ref to the text input. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders the root as another element. |
| `className` | `string` |  | Merged last onto the root element. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves to the text input, then the calendar button; a disabled picker is skipped. |
| Type, then Tab or Enter | Reads the text as a date. Enter commits it without submitting the form. |
| Enter / Space on the calendar button | Opens the popover with focus on the chosen day, or today. |
| Arrow keys, Home / End, Page Up / Page Down | Move inside the calendar as Calendar describes. |
| Enter / Space on a day or chip | Chooses it, closes the popover and returns focus to the button. |
| Escape | Closes the popover and returns focus to the calendar button. |

## Accessibility

- The text input is named by the label and linked to its description and error through aria-describedby.
- The calendar button has the accessible name Choose date and opens a named dialog.
- Calendar's grid, live month heading and full-date day names apply inside the popover.
- Quick picks are buttons in a labelled list; the chip that matches the value has aria-pressed.
- Text that is not a date marks the input aria-invalid and shows a message with an example in the locale.

## Motion

The popover fades and scales in with --merino-enter-fade and --merino-spring-enter. With reduced motion the popover appears and disappears with no scale.

## Responsive

The field fills its container. The popover is as wide as one month; on a screen too narrow for that the days narrow, long weekday names give way to one-letter ones, and without room for its height it scrolls.

## Notes for AI

- Dates in and out are ISO strings (YYYY-MM-DD), never Date objects, so no time zone can shift a day.
- Always pass label. Use value with onValueChange for controlled use, defaultValue otherwise.
- Typed text is read in the locale's order; pass locale on non-English pages. Month names are not read from text.
- onValueChange gives null for emptied text and for text that is not a usable date, so a form never keeps a stale date.
- quickPicks take a fixed ISO date or a function of today; pass today when rendering on a server.
- name submits the ISO date, not the text shown. ref points at the root; use inputRef for the input.

## Related

Links to read next; none of them is installed with this item.

- [Calendar](https://merino-ui.com/calendar/markdown) (`calendar`)
- [Time field](https://merino-ui.com/time-field/markdown) (`time-field`)
- [Text field](https://merino-ui.com/text-field/markdown) (`text-field`)

# Time field

> A time of day you can type or pick: 930 becomes 09:30, the list steps by 15 minutes unless you set step, and the clock is 12-hour or 24-hour by locale.

Item `time-field`, kind component, category `forms`, free (MIT).

## When to use

- A time of day in a form: a start time, an appointment, a shift.
- Times that mostly fall on a step, but may need any minute typed in.
- Pages that must follow each person's 12-hour or 24-hour habit.

## When not to use

- A date; use Date picker.
- A duration or a timer; use a number field.
- A time zone; this holds a clock time only.

## Install

```sh
npx shadcn@latest add @merino-ui/time-field
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/time-field.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
"use client";

import { useState } from "react";
import { TimeField } from "@/components/merino-ui/time-field";

export function StartTime() {
  const [start, setStart] = useState<string | null>("09:30");
  return <TimeField label="Start time" value={start} onValueChange={setStart} />;
}
```

## Examples

### Sizes

Small for dense rows and filters, large where the field is the main thing to do.

```tsx
import { TimeField } from "@/components/merino-ui/time-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <TimeField label="Small" size="sm" locale="en-GB" defaultValue="08:00" />
      <TimeField label="Medium" size="md" locale="en-GB" defaultValue="08:00" />
      <TimeField label="Large" size="lg" locale="en-GB" defaultValue="08:00" />
    </div>
  );
}
```

### Controlled

Holds the time in state as 24-hour HH:mm text; null means no choice.

```tsx
"use client";

import { useState } from "react";
import { TimeField } from "@/components/merino-ui/time-field";

export function Example() {
  const [start, setStart] = useState<string | null>("09:30");
  return (
    <div className="grid max-w-sm gap-3">
      <TimeField label="Start time" locale="en-GB" value={start} onValueChange={setStart} />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {start === null ? "No time chosen." : `Stored as ${start}`}
      </p>
    </div>
  );
}
```

### Half hours

step 30 and a 12-hour clock; any typed minute is still accepted.

```tsx
"use client";

import { TimeField } from "@/components/merino-ui/time-field";

export function Example() {
  return (
    <div className="grid max-w-sm gap-4">
      <TimeField
        label="Appointment"
        description="Slots every 30 minutes; type any time to use another."
        step={30}
        hourCycle={12}
        locale="en-US"
        defaultValue="14:30"
      />
    </div>
  );
}
```

### Form validation

A name submits the HH:mm value, and error shows until a time is chosen.

```tsx
"use client";

import { useState, type FormEvent } from "react";
import { TimeField } from "@/components/merino-ui/time-field";

export function Example() {
  const [start, setStart] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!start) {
      setError("Choose a start time.");
      setMessage(null);
      return;
    }
    setError(null);
    setMessage(`Submitted start=${start}.`);
  }

  return (
    <form onSubmit={submit} noValidate className="grid max-w-sm gap-3">
      <TimeField
        label="Start time"
        name="start"
        locale="en-GB"
        value={start}
        onValueChange={(next) => {
          setStart(next);
          if (next) setError(null);
        }}
        error={error}
      />
      <button
        type="submit"
        className="h-(--merino-control-h-md) w-fit cursor-pointer rounded-button bg-accent px-4 text-ui-base text-accent-fg pointer-coarse:min-h-(--merino-hit-min)"
      >
        Save shift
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

A disabled field keeps its time and opens no list.

```tsx
import { TimeField } from "@/components/merino-ui/time-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <TimeField label="Locked time" locale="en-GB" defaultValue="17:00" disabled />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Required. Visible label that names the field. |
| `value` | `string \| null` |  | Controlled time as 24-hour HH:mm text. Pair with onValueChange. null means none. |
| `defaultValue` | `string \| null` | `null` | Initial time when uncontrolled. |
| `onValueChange` | `(value: string \| null) => void` |  | Called with HH:mm text, or null when the text is cleared or is not a time. |
| `step` | `number` | `15` | Minutes between the times in the list. Typed times need not sit on a step. |
| `locale` | `string` | `the runtime's locale` | BCP 47 tag that decides 12-hour or 24-hour writing and the digits. |
| `hourCycle` | `12 \| 24` | `the locale's clock` | Forces a 12-hour or 24-hour clock instead of following the locale. |
| `placeholder` | `string` | `"9:30 AM" or "09:30"` | Text shown while the field is empty. The default follows the clock. |
| `labels` | `Partial<TimeFieldLabels>` |  | The words of its own, for another language: showTimes (name of the button), noMatch (in the empty list) and notATime(example) (the error for typed text). Left out, a word is English, such as "No matching time." Times follow locale. |
| `open` | `boolean` |  | Controlled state of the list. Pair with onOpenChange. |
| `defaultOpen` | `boolean` | `false` | Initial state of the list when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` |  | Called when the list opens or closes. |
| `name` | `string` |  | Submits the HH:mm value. |
| `required` | `boolean` |  | Marks the field required. |
| `description` | `ReactNode` |  | Help text, linked with aria-describedby. |
| `error` | `ReactNode` |  | Error message. Marks the field invalid and is linked with aria-describedby. Typed text that is not a time shows its own message when error is not set. |
| `invalid` | `boolean` |  | Invalid state without a message. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Defaults to md. |
| `disabled` | `boolean` |  | Blocks the field and removes it from the tab order. |
| `container` | `HTMLElement \| RefObject` |  | Where the list mounts; pass an element inside a themed subtree. |
| `inputRef` | `Ref<HTMLInputElement>` |  | Ref to the text input. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders the root as another element. |
| `className` | `string` |  | Merged last onto the root element. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves focus into the input; a disabled field is skipped. |
| Type | Filters the list by the digits typed and opens it. 930 finds 09:30. |
| Tab or Enter after typing | Reads the text as a time and writes it in full, such as 09:30. Enter does not submit the form. |
| Home / End | Moves the caret to the start or the end of the text and scrolls it into view. |
| Arrow Down / Arrow Up | Open the list and move the highlight. |
| Enter | Chooses the highlighted time. |
| Escape | Closes the list. |

## Accessibility

- Built on a Base UI combobox: the input has role=combobox with aria-expanded and aria-activedescendant; the list is a listbox.
- Focus stays in the input while the highlight moves through the times.
- The label, description and error are linked to the input through aria-describedby.
- Text that is not a time marks the input aria-invalid and shows a message with an example.
- The show-times button has an accessible name and is a 44 px target on coarse pointers.

## Motion

The list fades and scales in with --merino-enter-fade and --merino-spring-enter. With reduced motion the list appears and disappears with no scale.

## Responsive

The field fills its container; the list is as wide as the field and limited to the space available, then scrolls.

## Notes for AI

- The value is 24-hour HH:mm text whatever the clock shown, so it is safe to store and compare as text.
- Always pass label. Use value with onValueChange for controlled use, defaultValue otherwise.
- Typed text such as 930, 9.30, 9h30 or 9:30 pm is read on blur or Enter; times off the step are kept.
- onValueChange gives null for emptied text and for text that is not a time.
- Pass locale on non-English pages, or hourCycle to force a clock.
- ref points at the root; use inputRef for the input.

## Related

Links to read next; none of them is installed with this item.

- [Date picker](https://merino-ui.com/date-picker/markdown) (`date-picker`)
- [Combobox](https://merino-ui.com/combobox/markdown) (`combobox`)
- [Select](https://merino-ui.com/select/markdown) (`select`)

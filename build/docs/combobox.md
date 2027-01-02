# Combobox

> A text input that filters a list of options as you type and lets you pick one, with label, empty state, help text and error message.

Item `combobox`, kind component, category `forms`, free (MIT).

## When to use

- Choosing one option from a long list where typing is faster than scrolling.
- Pickers for countries, users, tags or timezones.

## When not to use

- A short list; use a select or radio group.
- Free text that may match nothing; use a text field.
- A search that fetches results from a server; compose Base UI's combobox directly.

## Install

```sh
npx shadcn@latest add @merino-ui/combobox
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/combobox.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Combobox } from "@/components/merino-ui/combobox";

const countries = [
  { value: "be", label: "Belgium" },
  { value: "fr", label: "France" },
];

export function CountryField() {
  return <Combobox label="Country" options={countries} placeholder="Search countries" />;
}
```

## Examples

### Sizes

Small for dense rows and filters, large where the field is the main thing to do.

```tsx
import { Combobox } from "@/components/merino-ui/combobox";

const countries = [
  { value: "be", label: "Belgium" },
  { value: "fr", label: "France" },
  { value: "nl", label: "Netherlands" },
];

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <Combobox label="Small" size="sm" options={countries} defaultValue="fr" />
      <Combobox label="Medium" size="md" options={countries} defaultValue="fr" />
      <Combobox label="Large" size="lg" options={countries} defaultValue="fr" />
    </div>
  );
}
```

### Controlled

Holds the chosen value in state and reads it back; null means no choice.

```tsx
"use client";

import { useState } from "react";
import { Combobox } from "@/components/merino-ui/combobox";

const cities = [
  { value: "lis", label: "Lisbon" },
  { value: "ams", label: "Amsterdam" },
  { value: "bru", label: "Brussels" },
  { value: "vie", label: "Vienna" },
];

export function Example() {
  const [city, setCity] = useState<string | null>("ams");
  return (
    <div className="grid max-w-sm gap-3">
      <Combobox label="Destination" options={cities} value={city} onValueChange={setCity} />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {city === null ? "No destination chosen." : `Chosen code: ${city}`}
      </p>
    </div>
  );
}
```

### Validation message

An error string marks the field invalid and links the message to the input.

```tsx
"use client";

import { useState } from "react";
import { Combobox } from "@/components/merino-ui/combobox";

const roles = [
  { value: "owner", label: "Owner" },
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" },
];

export function Example() {
  const [role, setRole] = useState<string | null>(null);
  return (
    <Combobox
      label="Role"
      options={roles}
      value={role}
      onValueChange={setRole}
      placeholder="Search roles"
      description="Owners can change billing."
      error={role === null ? "Choose a role to continue." : undefined}
      emptyMessage="No role matches your search."
      className="max-w-sm"
    />
  );
}
```

### Field in a form

A named, required, large field with a disabled option that cannot be chosen.

```tsx
"use client";

import { Combobox } from "@/components/merino-ui/combobox";

const timezones = [
  { value: "europe-lisbon", label: "Lisbon (UTC+0)" },
  { value: "europe-paris", label: "Paris (UTC+1)" },
  { value: "europe-athens", label: "Athens (UTC+2)", disabled: true },
  { value: "asia-tokyo", label: "Tokyo (UTC+9)" },
];

export function Example() {
  return (
    <form className="grid max-w-sm gap-4" onSubmit={(event) => event.preventDefault()}>
      <Combobox
        label="Time zone"
        name="timezone"
        options={timezones}
        defaultValue="europe-paris"
        size="lg"
        required
      />
    </form>
  );
}
```

### Locked

A disabled combobox keeps its value in view.

```tsx
import { Combobox } from "@/components/merino-ui/combobox";

const countries = [
  { value: "be", label: "Belgium" },
  { value: "fr", label: "France" },
  { value: "nl", label: "Netherlands" },
];

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <Combobox label="Country" options={countries} defaultValue="nl" disabled />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Required. Visible label that names the control. |
| `options` | `Array<{ value, label, disabled? }>` |  | The choices. Typing filters them by label. |
| `emptyMessage` | `string` | `"No results found."` | Shown when nothing matches; defaults to "No results found." |
| `showOptionsLabel` | `string` | `"Show options"` | Name of the button that opens the list. |
| `placeholder` | `string` |  | Shown in the input while empty. |
| `description` | `ReactNode` |  | Help text, linked with aria-describedby. |
| `error` | `ReactNode` |  | Error message. Marks the field invalid and is linked with aria-describedby. |
| `invalid` | `boolean` |  | Invalid state without a message. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Defaults to md. |
| `value` | `string \| null` |  | Controlled value. Pair with onValueChange. |
| `defaultValue` | `string \| null` |  | Initial value when uncontrolled. |
| `onValueChange` | `(value: string \| null) => void` |  | Called with the chosen value. |
| `open` | `boolean` |  | Controlled state of the list. Pair with onOpenChange. |
| `defaultOpen` | `boolean` | `false` | Initial state of the list when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` |  | Called when the list opens or closes. |
| `disabled` | `boolean` |  | Blocks input and removes the control from the tab order. |
| `name` | `string` |  | Submits the chosen value with a form. |
| `container` | `HTMLElement \| RefObject` |  | Where the list mounts; pass an element inside a themed subtree. |
| `inputRef` | `Ref<HTMLInputElement>` |  | Ref to the text input. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders the root as another element. |
| `className` | `string` |  | Merged last onto the root element. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves focus into the input; a disabled combobox is skipped. |
| Type | Filters the options by label and opens the list. |
| Home / End | Moves the caret to the start or the end of the text and scrolls it into view. |
| Arrow Down / Arrow Up | Opens the list, then moves the highlight; disabled options are skipped. |
| Enter | Chooses the highlighted option. |
| Escape | Closes the list; focus stays in the input. |

## Accessibility

- The input has role=combobox with aria-expanded, aria-autocomplete=list and aria-activedescendant; the list is a listbox.
- Focus stays in the input while the highlight moves, as in the WAI-ARIA combobox pattern.
- The chevron button is named Show options and is outside the tab order; the input is the one tab stop.
- Description and error are linked with aria-describedby; options reach 44 px on touch devices.

## Motion

The list fades and scales in with --merino-enter-fade and --merino-spring-enter. With reduced motion the list appears and disappears with no scale.

## Responsive

The control fills its container; the list is as wide as the control and limited to the space available, then scrolls.

## Notes for AI

- Always pass label and options; each option needs a unique string value.
- The form value is the option's value, not the text shown in the input.
- Use value with onValueChange for controlled use, defaultValue otherwise.
- Use Select instead when the list has fewer than about eight options.
- ref points at the root; use inputRef to focus the input.

## Related

Links to read next; none of them is installed with this item.

- [Select](https://merino-ui.com/select/markdown) (`select`)
- `multi-select`
- `command-menu`

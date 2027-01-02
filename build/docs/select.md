# Select

> A dropdown for choosing one option from a list, with label, groups, placeholder, help text and error message.

Item `select`, kind component, category `forms`, free (MIT).

## When to use

- Choosing one option from a list of five to about twenty.
- A form field where space is tight and options need not all be visible.

## When not to use

- Two to five options; use a radio group.
- Long lists that need searching; use a combobox.
- A menu of actions; use a dropdown menu.

## Install

```sh
npx shadcn@latest add @merino-ui/select
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/select.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Select } from "@/components/merino-ui/select";

const roles = [
  { value: "owner", label: "Owner" },
  { value: "editor", label: "Editor" },
];

export function RoleSelect() {
  return <Select label="Role" options={roles} defaultValue="editor" />;
}
```

## Examples

### Controlled with clear

value and onValueChange keep the choice in state, and setting null empties the field.

```tsx
"use client";

import { useState } from "react";
import { Select } from "@/components/merino-ui/select";

const currencies = [
  { value: "eur", label: "Euro (EUR)" },
  { value: "usd", label: "US dollar (USD)" },
  { value: "gbp", label: "Pound sterling (GBP)" },
];

export function Example() {
  const [currency, setCurrency] = useState<string | null>("eur");
  return (
    <div className="grid max-w-sm gap-3">
      <Select
        label="Invoice currency"
        options={currencies}
        value={currency}
        onValueChange={setCurrency}
      />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        Selected: {currencies.find((c) => c.value === currency)?.label ?? "none"}
      </p>
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-piece px-3 shadow-ui-lift text-ui-base text-fg hover:bg-[color-mix(in_oklab,var(--merino-piece),var(--merino-fg)_4%)] pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setCurrency(null)}
      >
        Clear selection
      </button>
    </div>
  );
}
```

### Required field validation

The error prop marks the select invalid after a submit with nothing chosen.

```tsx
"use client";

import { useState } from "react";
import { Select } from "@/components/merino-ui/select";

const countries = [
  { value: "be", label: "Belgium" },
  { value: "pt", label: "Portugal" },
  { value: "ca", label: "Canada" },
];

export function Example() {
  const [country, setCountry] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  return (
    <form
      className="grid max-w-sm gap-3"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
      }}
    >
      <Select
        label="Shipping country"
        placeholder="Choose a country"
        options={countries}
        value={country}
        onValueChange={setCountry}
        description="Taxes are calculated from this."
        error={submitted && country === null ? "Choose a country to continue." : undefined}
      />
      <button
        type="submit"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-piece px-3 shadow-ui-lift text-ui-base text-fg hover:bg-[color-mix(in_oklab,var(--merino-piece),var(--merino-fg)_4%)] pointer-coarse:min-h-(--merino-hit-min)"
      >
        Continue
      </button>
    </form>
  );
}
```

### Grouped options in a form

Option groups with headings and a name so the value submits with a form.

```tsx
"use client";

import { useState, type FormEvent } from "react";
import { Select } from "@/components/merino-ui/select";

const timezones = [
  {
    label: "Europe",
    options: [
      { value: "Europe/Brussels", label: "Brussels (UTC+1)" },
      { value: "Europe/Lisbon", label: "Lisbon (UTC+0)" },
    ],
  },
  {
    label: "Asia",
    options: [
      { value: "Asia/Tokyo", label: "Tokyo (UTC+9)" },
      { value: "Asia/Kolkata", label: "Kolkata (UTC+5:30)" },
    ],
  },
];

export function Example() {
  const [submitted, setSubmitted] = useState<string | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const zone = new FormData(event.currentTarget).get("timezone");
    setSubmitted(typeof zone === "string" ? zone : "none");
  }

  return (
    <form className="grid max-w-sm gap-3" onSubmit={onSubmit}>
      <Select
        label="Report time zone"
        name="timezone"
        size="lg"
        options={timezones}
        defaultValue="Europe/Lisbon"
      />
      <button
        type="submit"
        className="h-(--merino-control-h-md) w-fit cursor-pointer rounded-control bg-accent px-4 text-ui-base text-accent-fg outline-none focus-visible:shadow-(--merino-focus-ring) pointer-coarse:min-h-(--merino-hit-min)"
      >
        Save time zone
      </button>
      {submitted ? (
        <p className="text-ui-sm text-fg-muted" role="status">
          Submitted timezone={submitted}.
        </p>
      ) : null}
    </form>
  );
}
```

### Unavailable options

A disabled option stays in the list so people see what a higher plan adds; the arrow keys skip it.

```tsx
import { Select } from "@/components/merino-ui/select";

const schedules = [
  { value: "daily", label: "Every day at 02:00" },
  { value: "weekly", label: "Every Sunday at 02:00" },
  { value: "hourly", label: "Every hour (Business plan)", disabled: true },
];

export function Example() {
  return (
    <Select
      label="Backup schedule"
      options={schedules}
      defaultValue="daily"
      description="Hourly backups come with the Business plan."
      className="max-w-sm"
    />
  );
}
```

### Filters above a list

Three small selects sit in a row above a table and stack when their container is narrower than 32rem, each with a visible label.

```tsx
import { Select } from "@/components/merino-ui/select";

const statuses = [
  { value: "all", label: "All statuses" },
  { value: "open", label: "Open" },
  { value: "in-review", label: "In review" },
  { value: "done", label: "Done" },
];

const owners = [
  { value: "anyone", label: "Anyone" },
  { value: "me", label: "Assigned to me" },
  { value: "unassigned", label: "Unassigned" },
];

const sorts = [
  { value: "updated", label: "Last updated" },
  { value: "created", label: "Newest first" },
  { value: "due", label: "Due date" },
];

export function Example() {
  return (
    <div className="@container w-full max-w-2xl">
      <div className="grid gap-3 @lg:grid-cols-3">
        <Select label="Status" size="sm" options={statuses} defaultValue="all" />
        <Select label="Owner" size="sm" options={owners} defaultValue="anyone" />
        <Select label="Sort by" size="sm" options={sorts} defaultValue="updated" />
      </div>
    </div>
  );
}
```

### Locked with a reason

A disabled select keeps its value in view, and the description says who can change it.

```tsx
import { Select } from "@/components/merino-ui/select";

const regions = [
  { value: "eu-west", label: "Europe (Frankfurt)" },
  { value: "us-east", label: "United States (Virginia)" },
  { value: "ap-south", label: "Asia Pacific (Singapore)" },
];

export function Example() {
  return (
    <Select
      label="Data region"
      options={regions}
      defaultValue="eu-west"
      disabled
      description="Only the workspace owner can move your data to another region."
      className="max-w-sm"
    />
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Required. Visible label that names the control. |
| `options` | `Array<{ value, label, disabled? } \| { label, options }>` |  | The choices, flat or in groups with a heading. |
| `placeholder` | `string` | `"Select an option"` | Shown while nothing is chosen. |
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
| `disabled` | `boolean` |  | Blocks opening and removes the trigger from the tab order. |
| `name` | `string` |  | Submits the chosen value with a form. |
| `container` | `HTMLElement \| RefObject` |  | Where the list mounts; pass an element inside a themed subtree. |
| `triggerRef` | `Ref<HTMLButtonElement>` |  | Ref to the trigger button. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders the root as another element. |
| `className` | `string` |  | Merged last onto the root element. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves focus to the trigger; a disabled select is skipped. |
| Enter / Space / Arrow Down | Opens the list. |
| Arrow Up / Arrow Down | Moves the highlight; disabled options are skipped. |
| Enter | Chooses the highlighted option and returns focus to the trigger. |
| Escape | Closes the list without changing the value. |
| Type a letter | Jumps to the next option starting with it. |

## Accessibility

- The trigger has role=combobox with aria-expanded and the list is a listbox with option roles.
- The label names the trigger; description and error are linked with aria-describedby.
- The list mounts in the body; pass container to keep it inside a themed subtree.
- Options and the trigger reach 44 px on touch devices.

## Motion

The list fades and scales in with --merino-enter-fade and --merino-spring-enter. With reduced motion the list appears and disappears with no scale.

## Responsive

The trigger fills its container; the list is as wide as the trigger and limited to the space available, then scrolls.

## Notes for AI

- Always pass label and options; each option needs a unique string value.
- Use value with onValueChange for controlled use, defaultValue otherwise.
- Use groups for long lists; use Combobox when the list needs searching.
- ref points at the root; use triggerRef to focus the trigger.

## Related

Links to read next; none of them is installed with this item.

- [Combobox](https://merino-ui.com/combobox/markdown) (`combobox`)
- [Radio group](https://merino-ui.com/radio-group/markdown) (`radio-group`)
- `multi-select`

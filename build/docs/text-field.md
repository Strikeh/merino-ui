# Text field

> A single-line text input with label, help text, error message, adornments and three sizes, wired for assistive technology.

Item `text-field`, kind component, category `forms`, free (MIT).

## When to use

- A single line of free text: names, email, search, codes.
- Any input that needs a visible label, help text or an error message.

## When not to use

- Long text; use a text area.
- A choice from a fixed list; use a select, radio group or switch.

## Install

```sh
npx shadcn@latest add @merino-ui/text-field
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/text-field.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { TextField } from "@/components/merino-ui/text-field";

export function EmailField({ invalid }: { invalid: boolean }) {
  return (
    <TextField
      label="Email"
      description="We only use it to sign you in."
      type="email"
      error={invalid ? "Enter a valid email address." : undefined}
    />
  );
}
```

## Examples

### Sizes

Small for dense rows and filters, large where the field is the main thing to do.

```tsx
import { TextField } from "@/components/merino-ui/text-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <TextField label="Small" size="sm" defaultValue="Value" />
      <TextField label="Medium" size="md" defaultValue="Value" />
      <TextField label="Large" size="lg" defaultValue="Value" />
    </div>
  );
}
```

### Live validation

A controlled value drives the error message as the person types.

```tsx
"use client";

import { useState } from "react";
import { TextField } from "@/components/merino-ui/text-field";

export function Example() {
  const [email, setEmail] = useState("amelie.dubois@");
  const valid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  return (
    <div className="max-w-md">
      <TextField
        label="Work email"
        type="email"
        value={email}
        onValueChange={setEmail}
        description="Invoices are sent to this address."
        error={valid ? undefined : "Enter an address like name@company.com."}
      />
    </div>
  );
}
```

### Prefix and suffix

leading and trailing hold units or domains inside the field border.

```tsx
import { TextField } from "@/components/merino-ui/text-field";

export function Example() {
  return (
    <div className="grid max-w-md gap-5">
      <TextField
        label="Price"
        type="number"
        defaultValue="49"
        leading={<span aria-hidden="true">€</span>}
        trailing={<span aria-hidden="true">per month</span>}
      />
      <TextField
        label="Workspace address"
        defaultValue="northwind"
        trailing={<span aria-hidden="true">.example.com</span>}
        invalid
        description="This address is already taken."
      />
    </div>
  );
}
```

### Read only with copy

A link to hand on, with a Copy button beside it.

Also needs `copy-button`: `npx shadcn@latest add @merino-ui/copy-button`.

```tsx
"use client";

import { CopyButton } from "@/components/merino-ui/copy-button";
import { TextField } from "@/components/merino-ui/text-field";

const link = "https://example.com/invite/7Qm2";

export function Example() {
  return (
    <div className="w-full flex max-w-md items-end gap-2">
      <TextField label="Invite link" value={link} readOnly className="min-w-0 flex-1" />
      <CopyButton value={link} copyLabel="Copy link" variant="secondary" iconOnly />
    </div>
  );
}
```

### Checked by the server

A submit asks whether the name is free; a taken one nudges the field.

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/merino-ui/button";
import { TextField } from "@/components/merino-ui/text-field";

export function Example() {
  const [name, setName] = useState("admin");
  const [error, setError] = useState<string>();
  const [taken, setTaken] = useState("");
  const [checking, setChecking] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setChecking(true);
    setTaken("");
    await new Promise((resolve) => setTimeout(resolve, 900));
    setChecking(false);
    const free = name !== "admin";
    setError(free ? undefined : "That name is taken. Try another.");
    if (free) setTaken(`${name} is yours.`);
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="grid w-full max-w-sm gap-3">
      <TextField
        label="Username"
        value={name}
        onValueChange={(next) => {
          setName(next);
          setError(undefined);
          setTaken("");
        }}
        error={error}
        required
      />
      <Button type="submit" variant="primary" loading={checking} className="justify-self-start">
        Claim name
      </Button>
      <p className="text-ui-sm text-success-text" aria-live="polite">
        {taken}
      </p>
    </form>
  );
}
```

### Locked

A disabled field keeps its value, and the description says who can change it.

```tsx
import { TextField } from "@/components/merino-ui/text-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <TextField
        label="Account id"
        defaultValue="A-1042"
        description="Contact support to change it."
        disabled
      />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Required. Visible label that names the input. |
| `description` | `ReactNode` |  | Help text, linked with aria-describedby. |
| `error` | `ReactNode` |  | Error message. Marks the field invalid and is announced. |
| `invalid` | `boolean` |  | Invalid state without a message. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Defaults to md. |
| `value` | `string` |  | Controlled value. Pair with onValueChange. |
| `defaultValue` | `string` |  | Initial value when uncontrolled. |
| `onValueChange` | `(value: string) => void` |  | Called with the new value on every change. |
| `leading` | `ReactNode` |  | Decorative icon or text before the value. |
| `trailing` | `ReactNode` |  | Decorative icon or text after the value. |
| `inputRef` | `Ref<HTMLInputElement>` |  | Ref to the input element. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders the root as another element. |
| `className` | `string` |  | Merged last onto the root element. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element, not the input. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves focus into and out of the input; a disabled field is skipped. |
| Click on the label | Moves focus to the input. |

## Accessibility

- The label is a real label element tied to the input.
- Description and error are linked with aria-describedby; an invalid field sets aria-invalid.
- Adornments are decorative and hidden from assistive technology.
- Touch devices get a 44 px minimum hit area.

## Motion

Border and shadow change over --merino-dur-fast; the error fades in over --merino-enter-fade. With reduced motion durations are short and linear and nothing else moves. When a field that was fine is found wrong after the first render, the control nudges once, as the error-nudge recipe does; never while typing, and with reduced motion only the message appears.

## Responsive

Fills the width of its container; place it in a grid or flex item to size it.

## Notes for AI

- Always pass label; never use placeholder as the label.
- Pass error as a string to show a message and mark the field invalid.
- Use value with onValueChange for controlled use, defaultValue otherwise.
- ref points at the root; use inputRef to focus the input.

## Related

Links to read next; none of them is installed with this item.

- [Textarea](https://merino-ui.com/textarea/markdown) (`textarea`)
- [Select](https://merino-ui.com/select/markdown) (`select`)
- [Combobox](https://merino-ui.com/combobox/markdown) (`combobox`)

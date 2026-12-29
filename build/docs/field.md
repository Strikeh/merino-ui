# Field

> Gives any control or group of controls a label, a hint and an error, built on Base UI Field and Fieldset.

Item `field` · component · category `forms` · free (MIT)

## When to use

- A custom control or a set of checkboxes or radios that needs a label, a hint and an error.
- A native input, date input or slider that none of the ready-made fields covers.

## When not to use

- A plain text input; the text field already has all three.
- A control that brings its own label, such as a switch row.

## Install

```sh
npx shadcn@latest add @merino-ui/field
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/field.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

Also needs `checkbox`: `npx shadcn@latest add @merino-ui/checkbox`.

```tsx
import { Field } from "@/components/merino-ui/field";
import { CheckboxGroup, Checkbox } from "@/components/merino-ui/checkbox";

export function NotifyChannels({ error }: { error?: string }) {
  return (
    <Field group label="Notify me by" description="You can change this later." error={error}>
      <CheckboxGroup>
        <Checkbox value="email" label="Email" />
        <Checkbox value="sms" label="Text message" />
      </CheckboxGroup>
    </Field>
  );
}
```

## Examples

### Group with an error

A set of checkboxes under one legend; the error asks for at least one.

Also needs `checkbox`: `npx shadcn@latest add @merino-ui/checkbox`.

```tsx
"use client";

import { useState } from "react";
import { Checkbox, CheckboxGroup } from "@/components/merino-ui/checkbox";
import { Field } from "@/components/merino-ui/field";

export function Example() {
  const [value, setValue] = useState<string[]>([]);
  return (
    <Field
      group
      label="Notify me about"
      description="Choose where updates reach you."
      error={value.length === 0 ? "Pick at least one." : undefined}
    >
      <CheckboxGroup value={value} onValueChange={setValue}>
        <Checkbox value="shipping" label="Shipping updates" />
        <Checkbox value="offers" label="Offers and news" />
        <Checkbox value="receipts" label="Receipts" />
      </CheckboxGroup>
    </Field>
  );
}
```

### Custom control

FieldControl joins a native date input to the label, hint and error.

```tsx
import { Field, FieldControl } from "@/components/merino-ui/field";

export function Example() {
  return (
    <div className="grid max-w-md gap-5">
      <Field
        label="Delivery date"
        description="We deliver on weekdays."
        error="Pick a date after today."
      >
        <FieldControl
          render={<input type="date" defaultValue="2026-12-01" />}
          className="h-(--merino-control-h-md) rounded-control border border-(--merino-control-edge) bg-(--merino-field-bg) px-(--merino-control-px-md) text-fg shadow-(--merino-field-shadow) data-invalid:border-danger data-invalid:[--merino-field-shadow:none] pointer-coarse:min-h-(--merino-hit-min)"
        />
      </Field>
    </div>
  );
}
```

### Character count

The hint counts as you type and the error says how much to remove.

```tsx
"use client";

import { useState } from "react";
import { Field, FieldControl } from "@/components/merino-ui/field";

const limit = 40;

export function Example() {
  const [headline, setHeadline] = useState("Small team, careful work");
  const over = headline.length - limit;
  return (
    <div className="w-full max-w-md">
      <Field
        label="Profile headline"
        description={
          <span className="tabular-nums">
            {headline.length} of {limit} characters
          </span>
        }
        error={over > 0 ? `Remove ${over} ${over === 1 ? "character" : "characters"}.` : undefined}
      >
        <FieldControl
          value={headline}
          onValueChange={setHeadline}
          className="h-(--merino-control-h-md) w-full rounded-control border border-(--merino-control-edge) bg-(--merino-field-bg) px-(--merino-control-px-md) text-fg shadow-(--merino-field-shadow) data-invalid:border-danger data-invalid:[--merino-field-shadow:none] pointer-coarse:min-h-(--merino-hit-min)"
        />
      </Field>
    </div>
  );
}
```

### Optional mark

Mark the field people may skip in its label, beside a required one.

```tsx
import { Field, FieldControl } from "@/components/merino-ui/field";

const input =
  "h-(--merino-control-h-md) w-full rounded-control border border-(--merino-control-edge) bg-(--merino-field-bg) px-(--merino-control-px-md) text-fg shadow-(--merino-field-shadow) data-invalid:border-danger data-invalid:[--merino-field-shadow:none] pointer-coarse:min-h-(--merino-hit-min)";

export function Example() {
  return (
    <div className="w-full grid max-w-md gap-5">
      <Field label="Full name">
        <FieldControl required autoComplete="name" className={input} />
      </Field>
      <Field
        label={
          <>
            Company <span className="font-normal text-fg-muted">(optional)</span>
          </>
        }
        description="Printed on your invoices."
      >
        <FieldControl autoComplete="organization" className={input} />
      </Field>
    </div>
  );
}
```

### Locked

disabled on the field reaches the control inside, and the hint says why.

```tsx
import { Field, FieldControl } from "@/components/merino-ui/field";

export function Example() {
  return (
    <Field
      label="Workspace id"
      description="Contact support to change it."
      disabled
      className="w-full max-w-xs"
    >
      <FieldControl
        render={<input defaultValue="W-2048" />}
        className="h-(--merino-control-h-md) rounded-control border border-border bg-surface-sunken px-(--merino-control-px-md) text-fg-disabled pointer-coarse:min-h-(--merino-hit-min)"
      />
    </Field>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Required. The label of one control, or the legend of a group. |
| `description` | `ReactNode` |  | Hint under the control, linked with aria-describedby. |
| `error` | `ReactNode` |  | Error message, such as "Pick at least one.". Marks the field invalid and links the message. |
| `invalid` | `boolean` |  | Invalid state without a message. |
| `required` | `boolean` | `false` | Draws a required mark after the label; set required on the control itself too. |
| `disabled` | `boolean` | `false` | Disables the controls inside. |
| `group` | `boolean` | `false` | Renders a fieldset with the label as its legend, for checkboxes, radios and other sets. |
| `name` | `string` |  | Form name of a single control; a group's controls carry their own names. |
| `children` | `ReactNode` |  | The control or the controls of a group. |
| `render` | `ReactElement` |  | Renders the root as another element, keeping its hooks. |
| `className` | `string` |  | Merged last onto the root element. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; the root div, or the fieldset with group. |

## Keyboard

| Keys | Action |
| --- | --- |
| Click on the label | Moves focus to the single control it names. |
| Tab | Follows the controls inside; the field adds no tab stop. |

## Accessibility

- A single control is named by a real label element; a group is a fieldset named by its legend.
- The hint and the error are linked to the control, or to the fieldset, with aria-describedby.
- The required mark is hidden from assistive technology; the control's own required state carries the meaning.
- A disabled field disables a fieldset's controls natively.

## Motion

The error fades in over the enter-fade token for a single control; a group's error appears with no motion. With reduced motion the fade is short and nothing moves.

## Responsive

Fills the width of its container.

## Notes for AI

- Use the text field for text inputs; reach for Field only when the control has no label of its own.
- Set group on a set of checkboxes or radios so the label becomes a legend.
- Wrap a custom element in FieldControl through render so it takes the label, hint and error.

## Related

Links to read next; none of them is installed with this item.

- [Text field](https://merino-ui.com/text-field/markdown) (`text-field`)
- [Checkbox](https://merino-ui.com/checkbox/markdown) (`checkbox`)
- [Radio group](https://merino-ui.com/radio-group/markdown) (`radio-group`)

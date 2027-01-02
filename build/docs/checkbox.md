# Checkbox

> A box that is checked, unchecked or mixed, with optional label and description, plus a group that collects a list of values.

Item `checkbox`, kind component, category `forms`, free (MIT).

## When to use

- A yes or no choice that applies when the form is submitted.
- Choosing several options from a short list, with CheckboxGroup.
- A select-all control, using indeterminate.

## When not to use

- A setting that takes effect at once; use a switch.
- Choosing one option out of several; use a radio group.

## Install

```sh
npx shadcn@latest add @merino-ui/checkbox
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/checkbox.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Checkbox, CheckboxGroup } from "@/components/merino-ui/checkbox";

export function NotifyBy() {
  return (
    <CheckboxGroup legend="Notify me by" defaultValue={["email"]}>
      <Checkbox label="Email" value="email" />
      <Checkbox label="Text message" value="sms" />
    </CheckboxGroup>
  );
}
```

## Examples

### Select all

A parent checkbox shows the indeterminate state while only some files are selected.

```tsx
"use client";

import { useState } from "react";
import { Checkbox, CheckboxGroup } from "@/components/merino-ui/checkbox";

const files = ["invoice-march.pdf", "contract.pdf", "photos.zip"];

export function Example() {
  const [selected, setSelected] = useState<string[]>(["contract.pdf"]);
  const all = selected.length === files.length;
  return (
    <div className="grid gap-3">
      <Checkbox
        label="Select all files"
        checked={all}
        indeterminate={selected.length > 0 && !all}
        onCheckedChange={(next) => setSelected(next ? files : [])}
      />
      <CheckboxGroup legend="Files" value={selected} onValueChange={setSelected} className="ps-6">
        {files.map((file) => (
          <Checkbox key={file} label={file} value={file} />
        ))}
      </CheckboxGroup>
    </div>
  );
}
```

### Required consent

invalid marks the box until the terms are accepted, with a description that changes.

```tsx
"use client";

import { useState } from "react";
import { Checkbox } from "@/components/merino-ui/checkbox";

export function Example() {
  const [accepted, setAccepted] = useState(false);
  return (
    <div className="grid max-w-md gap-2">
      <Checkbox
        label="I accept the terms of service"
        description={accepted ? "Thank you." : "You must accept to create the account."}
        invalid={!accepted}
        checked={accepted}
        onCheckedChange={setAccepted}
      />
    </div>
  );
}
```

### Group in a form

Checkboxes sharing a name submit their values; a disabled option stays visible.

```tsx
"use client";

import { useState, type FormEvent } from "react";
import { Checkbox, CheckboxGroup } from "@/components/merino-ui/checkbox";

export function Example() {
  const [submitted, setSubmitted] = useState<string | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const topics = new FormData(event.currentTarget)
      .getAll("topics")
      .filter((topic) => typeof topic === "string");
    setSubmitted(topics.length > 0 ? topics.join(", ") : "no topics");
  }

  return (
    <form className="grid max-w-md gap-4" onSubmit={onSubmit}>
      <CheckboxGroup legend="Weekly digest topics" defaultValue={["releases"]}>
        <Checkbox
          name="topics"
          label="Releases"
          description="New versions and migration notes."
          value="releases"
        />
        <Checkbox
          name="topics"
          label="Tutorials"
          description="One worked example each week."
          value="tutorials"
        />
        <Checkbox name="topics" label="Events" value="events" disabled />
      </CheckboxGroup>
      <button
        type="submit"
        className="h-(--merino-control-h-md) w-fit cursor-pointer rounded-control bg-accent px-4 text-ui-base text-accent-fg outline-none focus-visible:shadow-(--merino-focus-ring) pointer-coarse:min-h-(--merino-hit-min)"
      >
        Save topics
      </button>
      {submitted ? (
        <p className="text-ui-sm text-fg-muted" role="status">
          Submitted: {submitted}.
        </p>
      ) : null}
    </form>
  );
}
```

## API

| Name | Type | Notes |
| --- | --- | --- |
| `label` | `ReactNode` | Visible label. Without one, pass aria-label. |
| `description` | `ReactNode` | Help text linked with aria-describedby. |
| `checked` | `boolean` | Controlled state. Pair with onCheckedChange. |
| `defaultChecked` | `boolean` | Initial state when uncontrolled. |
| `onCheckedChange` | `(checked: boolean) => void` | Called with the new state. |
| `indeterminate` | `boolean` | Shows the mixed state; aria-checked becomes mixed. |
| `invalid` | `boolean` | Marks the checkbox invalid. |
| `disabled` | `boolean` | Blocks changes and removes the checkbox from the tab order. |
| `name` | `string` | Submits the value with a form when checked. |
| `value` | `string` | The value submitted, and the key inside a CheckboxGroup. |
| `render` | `ReactElement \| (props, state) => ReactElement` | Renders the control as another element. |
| `className` | `string` | Merged last onto the checkbox control. |
| `style` | `CSSProperties` | Applied to the checkbox control. |
| `ref` | `Ref<HTMLElement>` | React 19 ref prop; points at the checkbox control. |
| `CheckboxGroup legend` | `ReactNode` | Visible name of the group. |
| `CheckboxGroup value / defaultValue / onValueChange` | `string[] / (value: string[]) => void` | The checked values of a group, controlled or not. |

## Keyboard

| Keys | Action |
| --- | --- |
| Space | Toggles the checkbox. |
| Tab | Moves focus to the next checkbox; a disabled one is skipped. |

## Accessibility

- Exposes role=checkbox with aria-checked true, false or mixed.
- Needs a visible label or an aria-label; the label text also toggles it.
- A group is named by its legend through aria-labelledby.
- On touch devices the hit area grows to at least 44 px without changing the layout.

## Motion

The check scales in with --merino-spring-toggle and colours fade over --merino-dur-fast; a press scales to --merino-press-scale. With reduced motion the check appears with no spring and the press does not scale.

## Responsive

Fixed 18 px box; the label wraps beside it.

## Notes for AI

- Use checked with onCheckedChange for controlled use, defaultChecked otherwise.
- Always give the checkbox a name: label or aria-label.
- Wrap related checkboxes in CheckboxGroup and give each a value.
- Use indeterminate for a parent of partly selected children, never as a third saved state.

## Related

Links to read next; none of them is installed with this item.

- [Switch](https://merino-ui.com/switch/markdown) (`switch`)
- [Radio group](https://merino-ui.com/radio-group/markdown) (`radio-group`)
- `multi-select`

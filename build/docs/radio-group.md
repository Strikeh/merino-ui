# Radio group

> A set of mutually exclusive options with a legend, optional descriptions, vertical or horizontal layout and arrow key navigation.

Item `radio-group`, kind component, category `forms`, free (MIT).

## When to use

- Choosing exactly one option out of two to five, all visible at once.
- Options that need a description each, such as plans.

## When not to use

- Many options; use a select or combobox.
- Several choices at once; use checkboxes.
- A setting that takes effect at once; use a switch.

## Install

```sh
npx shadcn@latest add @merino-ui/radio-group
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/radio-group.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
"use client";

import { Radio, RadioGroup } from "@/components/merino-ui/radio-group";

export function PlanPicker() {
  return (
    <RadioGroup legend="Plan" defaultValue="team" onValueChange={(plan) => console.log(plan)}>
      <Radio value="free" label="Free" description="For a single project." />
      <Radio value="team" label="Team" description="Up to ten people." />
    </RadioGroup>
  );
}
```

## Examples

### Controlled choice

value and onValueChange drive a price summary that follows the selected option.

```tsx
"use client";

import { useState } from "react";
import { Radio, RadioGroup } from "@/components/merino-ui/radio-group";

const prices: Record<string, string> = { monthly: "$12.00 per month", yearly: "$120.00 per year" };

export function Example() {
  const [billing, setBilling] = useState("monthly");
  return (
    <div className="grid max-w-md gap-3">
      <RadioGroup
        legend="Billing period"
        description="Yearly billing saves two months."
        value={billing}
        onValueChange={setBilling}
      >
        <Radio value="monthly" label="Monthly" description="Cancel at any time." />
        <Radio value="yearly" label="Yearly" description="Paid once, renews each year." />
      </RadioGroup>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        You will pay {prices[billing]}.
      </p>
    </div>
  );
}
```

### Native form submit

The name prop submits the chosen value with the form in a horizontal group.

```tsx
"use client";

import { useState } from "react";
import { Radio, RadioGroup } from "@/components/merino-ui/radio-group";

export function Example() {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <form
      className="grid max-w-md gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const entry = new FormData(event.currentTarget).get("delivery");
        setSent(typeof entry === "string" ? entry : "");
      }}
    >
      <RadioGroup
        legend="Delivery speed"
        name="delivery"
        defaultValue="standard"
        orientation="horizontal"
      >
        <Radio value="standard" label="Standard" />
        <Radio value="express" label="Express" />
        <Radio value="pickup" label="Pickup" />
      </RadioGroup>
      <button
        type="submit"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
      >
        Place order
      </button>
      <p className="text-ui-sm text-fg-muted" role="status">
        {sent === null ? "Nothing submitted yet" : `Submitted delivery=${sent}`}
      </p>
    </form>
  );
}
```

### Required choice

The group turns invalid and explains why when nothing was picked before submitting.

```tsx
"use client";

import { useState } from "react";
import { Radio, RadioGroup } from "@/components/merino-ui/radio-group";

export function Example() {
  const [role, setRole] = useState("");
  const [checked, setChecked] = useState(false);
  const invalid = checked && role === "";
  return (
    <div className="grid max-w-md gap-3">
      <RadioGroup
        legend="Workspace role"
        description={invalid ? "Choose a role before inviting." : "Admins can manage billing."}
        invalid={invalid}
        value={role}
        onValueChange={setRole}
      >
        <Radio value="viewer" label="Viewer" />
        <Radio value="editor" label="Editor" />
        <Radio value="admin" label="Admin" disabled />
      </RadioGroup>
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setChecked(true)}
      >
        Invite Dana
      </button>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `legend` | `ReactNode` |  | Visible name of the group. Without one, pass aria-label. |
| `description` | `ReactNode` |  | Help text under the legend, linked with aria-describedby. |
| `value` | `string` |  | Controlled value. Pair with onValueChange. |
| `defaultValue` | `string` |  | Initial value when uncontrolled. |
| `onValueChange` | `(value: string) => void` |  | Called with the chosen value. |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Layout of the options; defaults to vertical. |
| `invalid` | `boolean` |  | Marks the group invalid. |
| `disabled` | `boolean` |  | Disables every option. |
| `name` | `string` |  | Submits the chosen value with a form. |
| `Radio value` | `string` |  | Required. The value this option selects and submits. |
| `Radio label / description` | `ReactNode` |  | Visible label and help text of one option. |
| `Radio disabled` | `boolean` |  | Disables one option. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders the root as another element. |
| `className` | `string` |  | Merged last onto the radio group element. |
| `style` | `CSSProperties` |  | Applied to the radio group element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the radio group element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves focus into the group onto the selected option, or the first; the group is one tab stop. |
| Arrow Down / Arrow Right | Moves to the next enabled option and selects it. In right-to-left pages Left and Right swap, as in the browser's own radio buttons. |
| Arrow Up / Arrow Left | Moves to the previous enabled option and selects it. Left and Right swap in right-to-left pages, as above. |
| Space | Selects the focused option. |

## Accessibility

- Exposes role=radiogroup named by its legend, with role=radio and aria-checked on each option.
- The group is one tab stop with a roving tab index, as in the WAI-ARIA radio group pattern.
- Each option's description is linked with aria-describedby.
- On touch devices each option's hit area grows to at least 44 px.

## Motion

The dot scales in with --merino-spring-toggle and colours fade over --merino-dur-fast. With reduced motion the dot appears with no spring and the press does not scale.

## Responsive

Vertical by default; the horizontal layout wraps onto further lines on narrow screens.

## Notes for AI

- Compose RadioGroup with Radio children and give every Radio a value.
- Always give the group a legend or aria-label, and every Radio a label.
- Use value with onValueChange for controlled use, defaultValue otherwise.
- Keep to five options or fewer; use a select beyond that.

## Related

Links to read next; none of them is installed with this item.

- [Checkbox](https://merino-ui.com/checkbox/markdown) (`checkbox`)
- [Select](https://merino-ui.com/select/markdown) (`select`)
- [Switch](https://merino-ui.com/switch/markdown) (`switch`)

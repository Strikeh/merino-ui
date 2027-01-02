# Switch

> An on and off control for a setting that applies at once, with optional label and description.

Item `switch`, kind component, category `forms`, free (MIT).

## When to use

- A setting that takes effect immediately: notifications, dark mode, feature flags.
- A binary choice inside a settings list.

## When not to use

- A choice that only applies after a submit button; use a checkbox.
- More than two options; use a radio group or select.

## Install

```sh
npx shadcn@latest add @merino-ui/switch
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/switch.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
"use client";

import { Switch } from "@/components/merino-ui/switch";

export function Notifications() {
  return (
    <Switch
      label="Email notifications"
      description="Get a summary every morning."
      defaultChecked
      onCheckedChange={(checked) => console.log(checked)}
    />
  );
}
```

## Examples

### Controlled switch

State lives in the parent, which also reads it to update a message.

```tsx
"use client";

import { useState } from "react";
import { Switch } from "@/components/merino-ui/switch";

export function Example() {
  const [autoSave, setAutoSave] = useState(true);
  return (
    <div className="grid max-w-md gap-3">
      <Switch
        label="Auto-save drafts"
        description="Store your work every thirty seconds."
        checked={autoSave}
        onCheckedChange={setAutoSave}
      />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {autoSave
          ? "Drafts are saved automatically."
          : "Drafts are saved only when you press Save."}
      </p>
    </div>
  );
}
```

### Inside a form

A name makes the switch submit as a form value read with FormData.

```tsx
"use client";

import { useState, type FormEvent } from "react";
import { Switch } from "@/components/merino-ui/switch";

export function Example() {
  const [submitted, setSubmitted] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitted(
      ["marketing", "security"].filter((name) => data.get(name) === "on").join(", ") || "nothing",
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-md gap-4">
      <Switch name="marketing" label="Product news" description="Release notes once a month." />
      <Switch
        name="security"
        label="Security alerts"
        description="Sign-ins from a new device."
        defaultChecked
      />
      <button
        type="submit"
        className="w-fit rounded-button border border-(--merino-control-edge) bg-piece shadow-ui-lift px-3 py-2 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
      >
        Save preferences
      </button>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {submitted ? `Subscribed to: ${submitted}` : "Nothing submitted yet."}
      </p>
    </form>
  );
}
```

### Settings list

Rows with the switch at the end, each named by its title and note.

```tsx
import { Switch } from "@/components/merino-ui/switch";

const settings = [
  { id: "mentions", title: "Mentions", note: "When someone names you.", on: true },
  { id: "replies", title: "Replies", note: "Answers in your threads.", on: true },
  { id: "digest", title: "Weekly digest", note: "A summary on Monday.", on: false },
];

export function Example() {
  return (
    <ul className="w-full max-w-md divide-y divide-hairline rounded-card border border-hairline bg-surface">
      {settings.map(({ id, title, note, on }) => (
        <li key={id} className="flex items-center justify-between gap-4 px-4 py-3">
          <span className="grid gap-0.5">
            <span id={`${id}-name`} className="text-ui-base font-medium text-fg">
              {title}
            </span>
            <span id={`${id}-note`} className="text-ui-sm text-fg-muted">
              {note}
            </span>
          </span>
          <Switch
            aria-labelledby={`${id}-name`}
            aria-describedby={`${id}-note`}
            defaultChecked={on}
          />
        </li>
      ))}
    </ul>
  );
}
```

### Waits for the server

The switch moves once the save is accepted, and says why when it is not.

```tsx
"use client";

import { useState } from "react";
import { Switch } from "@/components/merino-ui/switch";

export function Example() {
  const [on, setOn] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function change(next: boolean) {
    setSaving(true);
    setError("");
    await new Promise((resolve) => setTimeout(resolve, 1200));
    // The pretend server lets the page go online and refuses to take it offline.
    if (next) setOn(true);
    else setError("The page has visitors. Try again tonight.");
    setSaving(false);
  }

  return (
    <div className="w-full grid max-w-md gap-2">
      <Switch
        label="Public page"
        description={saving ? "Saving." : on ? "Anyone can see it." : "Only your team sees it."}
        checked={on}
        onCheckedChange={(next) => void change(next)}
        disabled={saving}
      />
      <p className="text-ui-sm text-danger-text" role="alert">
        {error}
      </p>
    </div>
  );
}
```

### Locked

A disabled switch shows whether the setting is off or on.

```tsx
import { Switch } from "@/components/merino-ui/switch";

export function Example() {
  return (
    <div className="grid gap-4">
      <Switch label="Beta features" disabled />
      <Switch label="Billing alerts" disabled defaultChecked />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Visible label. Without one, pass aria-label. |
| `description` | `ReactNode` |  | Help text linked with aria-describedby. |
| `checked` | `boolean` |  | Controlled state. Pair with onCheckedChange. |
| `defaultChecked` | `boolean` |  | Initial state when uncontrolled. |
| `onCheckedChange` | `(checked: boolean) => void` |  | Called with the new state. |
| `disabled` | `boolean` | `false` | Blocks changes and removes the switch from the tab order. |
| `name` | `string` |  | Submits the value with a form when on. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders the control as another element. |
| `className` | `string` |  | Merged last onto the switch control. |
| `style` | `CSSProperties` |  | Applied to the switch control. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the switch control. |

## Keyboard

| Keys | Action |
| --- | --- |
| Space | Toggles the switch. |
| Tab | Moves focus to the switch; a disabled switch is skipped. |

## Accessibility

- Exposes role=switch with aria-checked.
- Needs a visible label or an aria-label; the label text also toggles it.
- Description is linked with aria-describedby.
- On touch devices the hit area grows to at least 44 px without changing the layout.

## Motion

The thumb moves with --merino-spring-toggle, grows from a dot into a full thumb as the switch turns on and widens by --merino-thumb-stretch while pressed; the track colour fades over --merino-dur-fast. With reduced motion the thumb jumps with no spring and does not widen.

## Responsive

Fixed control size from the --merino-switch-w and --merino-switch-h tokens; the label wraps.

## Notes for AI

- Use checked with onCheckedChange for controlled use, defaultChecked otherwise.
- Always give the switch a name: label or aria-label.
- Do not use a switch for choices that need a submit button.

## Related

Links to read next; none of them is installed with this item.

- [Checkbox](https://merino-ui.com/checkbox/markdown) (`checkbox`)
- [Radio group](https://merino-ui.com/radio-group/markdown) (`radio-group`)

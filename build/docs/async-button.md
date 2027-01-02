# Async button

> Runs a task and shows working, done or failed on the button itself, at a fixed width.

Item `async-button`, kind component, category `actions`, free (MIT).

## When to use

- A button that starts one task, such as Save, Send invite or Sync, and the outcome belongs on the button.
- When the layout must not move while the task runs.

## When not to use

- Navigation; use a link.
- A task with progress or several steps; show a progress bar.

## Install

```sh
npx shadcn@latest add @merino-ui/async-button
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/async-button.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `button`, `spinner`.

## Usage

```tsx
import { AsyncButton } from "@/components/merino-ui/async-button";

export function SaveButton({ save }: { save: () => Promise<unknown> }) {
  return (
    <AsyncButton variant="primary" onAction={save} pendingLabel="Saving" successLabel="Saved">
      Save changes
    </AsyncButton>
  );
}
```

## Examples

### Save

A primary button with its own pending and done labels.

```tsx
"use client";

import { AsyncButton } from "@/components/merino-ui/async-button";

export function Example() {
  return (
    <AsyncButton
      variant="primary"
      pendingLabel="Saving"
      successLabel="Saved"
      onAction={() => new Promise((resolve) => setTimeout(resolve, 1200))}
    >
      Save changes
    </AsyncButton>
  );
}
```

### Retry

A failed task shows Try again and keeps focus on the button.

```tsx
"use client";

import { AsyncButton } from "@/components/merino-ui/async-button";

export function Example() {
  return (
    <AsyncButton
      onAction={() =>
        new Promise((_, reject) => setTimeout(() => reject(new Error("Network error")), 800))
      }
    >
      Sync now
    </AsyncButton>
  );
}
```

### In a form

Enter or the button saves a name; an empty one fails and the field says why.

Also needs `text-field`: `npx shadcn@latest add @merino-ui/text-field`.

```tsx
"use client";

import { useState, type FormEvent } from "react";
import { TextField } from "@/components/merino-ui/text-field";
import { AsyncButton } from "@/components/merino-ui/async-button";

export function Example() {
  const [name, setName] = useState("Ada Reyes");
  const [error, setError] = useState<string>();

  async function save() {
    if (name.trim() === "") {
      setError("Enter a display name.");
      throw new Error("empty");
    }
    await new Promise((resolve) => setTimeout(resolve, 900));
  }

  return (
    <form
      className="w-full grid max-w-sm gap-3"
      // The button's press saves, and Enter in the field presses the button.
      onSubmit={(event: FormEvent) => event.preventDefault()}
    >
      <TextField
        label="Display name"
        value={name}
        onValueChange={(next) => {
          setName(next);
          setError(undefined);
        }}
        error={error}
      />
      <AsyncButton
        type="submit"
        variant="primary"
        pendingLabel="Saving"
        successLabel="Saved"
        className="justify-self-start"
        onAction={save}
      >
        Save name
      </AsyncButton>
    </form>
  );
}
```

### Progress in the label

pendingLabel follows the upload, so the button says how far it is.

```tsx
"use client";

import { useState } from "react";
import { AsyncButton } from "@/components/merino-ui/async-button";

const total = 4;

export function Example() {
  const [done, setDone] = useState(0);

  async function upload() {
    for (let photo = 0; photo < total; photo++) {
      setDone(photo);
      await new Promise((done) => setTimeout(done, 700));
    }
  }

  return (
    <AsyncButton
      variant="primary"
      pendingLabel={`Uploading ${done + 1} of ${total}`}
      successLabel="Uploaded"
      onAction={upload}
    >
      Upload {total} photos
    </AsyncButton>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `onAction` | `() => Promise<unknown>` |  | Runs on a press. Resolved is success, rejected is failed. |
| `children` | `ReactNode` |  | The label at rest. |
| `pendingLabel` | `string` | `"Working"` | Label while the task runs. |
| `successLabel` | `string` | `"Done"` | Label for 2000 ms after the task succeeds. |
| `failedLabel` | `string` | `"Try again"` | Label after the task fails, until the next press. |
| `variant` | `"primary" \| "secondary" \| "ghost" \| "destructive" \| "soft" \| "link"` | `"secondary"` | Same looks as the button. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Same sizes as the button. |
| `disabled` | `boolean` | `false` | Blocks presses and removes the button from the tab order. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Enter, Space | Runs the task; ignored while it runs. |
| Tab | Moves focus to the button; focus stays on it through every state. |

## Accessibility

- aria-busy and aria-disabled are set while the task runs, and focus stays on the button.
- A polite live region announces the working, done and failed labels.
- The spinner appears only after 300 ms, so a quick task shows no flash.

## Motion

The labels trade places with the text-swap recipe's rise and fade, and the spinner turns on the busy state as in the busy button, all from motion tokens. The width is fixed to the longest label. With reduced motion only fades remain and the spinner stops.

## Responsive

Width is the longest of the four labels, so it never changes.

## Notes for AI

- onAction must return a promise; wrap a callback in Promise.resolve if needed.
- A success returns to the resting label after 2000 ms; a failure stays until the next press.
- Do not also set disabled while it runs; the button ignores presses itself.
- Keep the four labels short; the button is as wide as the longest.

## Related

Links to read next; none of them is installed with this item.

- [Button](https://merino-ui.com/button/markdown) (`button`)
- [Copy button](https://merino-ui.com/copy-button/markdown) (`copy-button`)
- [Latch button](https://merino-ui.com/latch-button/markdown) (`latch-button`)

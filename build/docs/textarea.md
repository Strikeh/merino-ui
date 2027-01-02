# Textarea

> A multi-line text input with label, help text, error message, optional live character count and automatic growth.

Item `textarea`, kind component, category `forms`, free (MIT).

## When to use

- Free text longer than a line: messages, comments, bios, notes.
- Any multi-line input that needs a label, help text or an error.

## When not to use

- A single line; use a text field.
- Rich text with formatting; use an editor.
- Program code or a settings file; use Code editor.

## Install

```sh
npx shadcn@latest add @merino-ui/textarea
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/textarea.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Textarea } from "@/components/merino-ui/textarea";

export function MessageField() {
  return <Textarea label="Message" description="We reply within one working day." />;
}
```

## Examples

### Sizes

Small for dense rows and filters, large where the field is the main thing to do.

```tsx
import { Textarea } from "@/components/merino-ui/textarea";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <Textarea label="Small" size="sm" rows={2} defaultValue="Value" />
      <Textarea label="Medium" size="md" rows={2} defaultValue="Value" />
      <Textarea label="Large" size="lg" rows={2} defaultValue="Value" />
    </div>
  );
}
```

### Character counter

A controlled textarea with maxLength and a live count.

```tsx
"use client";

import { useState } from "react";
import { Textarea } from "@/components/merino-ui/textarea";

export function Example() {
  const [text, setText] = useState("Thanks for the quick delivery.");
  return (
    <div className="max-w-md">
      <Textarea
        label="Review"
        value={text}
        onValueChange={setText}
        maxLength={120}
        showCount
        rows={4}
        description="Shown next to your name on the product page."
      />
    </div>
  );
}
```

### Auto-resize

The field grows with its content instead of scrolling.

```tsx
import { Textarea } from "@/components/merino-ui/textarea";

export function Example() {
  return (
    <div className="max-w-md">
      <Textarea
        label="Meeting notes"
        autoResize
        rows={2}
        defaultValue={"Agenda\nBudget review\nHiring plan for Q3\nOpen questions from Tomas"}
        invalid
        description="Grows as you type."
      />
    </div>
  );
}
```

### Send with a shortcut

Ctrl or Command with Enter submits the form; Enter alone starts a line.

Also needs `button`, `kbd`: `npx shadcn@latest add @merino-ui/button @merino-ui/kbd`.

```tsx
"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/merino-ui/button";
import { Kbd } from "@/components/merino-ui/kbd";
import { Textarea } from "@/components/merino-ui/textarea";

export function Example() {
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  const [posted, setPosted] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (text.trim() === "") return setError("Write a comment first.");
    setPosted("Comment sent.");
    setText("");
  }

  return (
    <form onSubmit={onSubmit} className="grid w-full max-w-md gap-3">
      <Textarea
        label="Comment"
        value={text}
        onValueChange={(next) => {
          setText(next);
          setError(undefined);
          setPosted("");
        }}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
          event.preventDefault();
          event.currentTarget.form?.requestSubmit();
        }}
        error={error}
        description={
          <>
            <Kbd keys="Mod Enter" /> sends it.
          </>
        }
      />
      <div className="flex items-center gap-3">
        <Button type="submit" variant="primary">
          Send
        </Button>
        <span className="text-ui-sm text-fg-muted" aria-live="polite">
          {posted}
        </span>
      </div>
    </form>
  );
}
```

### Read only

readOnly keeps the text selectable until Edit unlocks it.

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/merino-ui/button";
import { Textarea } from "@/components/merino-ui/textarea";

export function Example() {
  const [unlocked, setUnlocked] = useState(false);
  const [note, setNote] = useState("Leave the parcel with the neighbour at number 12.");
  return (
    <div className="w-full grid max-w-md justify-items-start gap-3">
      <Textarea
        label="Delivery note"
        value={note}
        onValueChange={setNote}
        readOnly={!unlocked}
        description={unlocked ? "Press Done to lock it." : "Read only. You can still select it."}
      />
      <Button onClick={() => setUnlocked(!unlocked)}>{unlocked ? "Done" : "Edit note"}</Button>
    </div>
  );
}
```

### Locked

A disabled textarea keeps its text in view.

```tsx
import { Textarea } from "@/components/merino-ui/textarea";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <Textarea label="Internal note" defaultValue="Only support can edit this." disabled />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Required. Visible label that names the control. |
| `description` | `ReactNode` |  | Help text, linked with aria-describedby. |
| `error` | `ReactNode` |  | Error message. Marks the field invalid and is linked with aria-describedby. |
| `invalid` | `boolean` |  | Invalid state without a message. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Defaults to md. |
| `disabled` | `boolean` |  | Blocks input and removes the control from the tab order. |
| `name` | `string` |  | Submits the value with a form. |
| `value` | `string` |  | Controlled value. Pair with onValueChange. |
| `defaultValue` | `string` | `""` | Initial value when uncontrolled. Defaults to an empty string. |
| `onValueChange` | `(value: string) => void` |  | Called with the new text on every change. |
| `rows` | `number` | `3` | Visible lines; defaults to 3. With autoResize it is the minimum. |
| `autoResize` | `boolean` |  | Grows with its content instead of scrolling; drops the resize handle. |
| `maxLength` | `number` |  | Limits the text; with showCount it is the count's total. |
| `showCount` | `boolean` |  | Shows a live "n / maxLength" count. Needs maxLength. |
| `textareaRef` | `Ref<HTMLTextAreaElement>` |  | Ref to the textarea element. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders the root as another element. |
| `className` | `string` |  | Merged last onto the root element. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves focus into and out of the textarea; a disabled field is skipped. |
| Enter | Inserts a line break. |
| Click on the label | Moves focus to the textarea. |

## Accessibility

- The label is a real label element tied to the textarea.
- Description and error are linked with aria-describedby; an invalid field sets aria-invalid.
- The character count is visual; maxLength stops input at the limit.
- Touch devices keep a comfortable minimum height.

## Motion

Border and shadow change over --merino-dur-fast; the error fades in over --merino-enter-fade. With reduced motion durations are short and linear and nothing else moves. When a field that was fine is found wrong after the first render, the control nudges once, as the error-nudge recipe does; never while typing, and with reduced motion only the message appears.

## Responsive

Fills the width of its container; place it in a grid or flex item to size it. Height follows rows, or the content with autoResize.

## Notes for AI

- Always pass label; never use placeholder as the label.
- Pass error as a string to show a message and mark the field invalid.
- Use value with onValueChange for controlled use, defaultValue otherwise.
- Pair showCount with maxLength.
- ref points at the root; use textareaRef to focus the textarea.

## Related

Links to read next; none of them is installed with this item.

- [Text field](https://merino-ui.com/text-field/markdown) (`text-field`)
- `inline-edit`
- [Code editor](https://merino-ui.com/code-editor/markdown) (`code-editor`)

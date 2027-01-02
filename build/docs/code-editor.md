# Code editor

> A text box that colours code as people type, with places to fill in, Tab that indents without trapping the keyboard, line numbers and Copy.

Item `code-editor`, kind component, category `forms`, free (MIT).

## When to use

- Code a person changes: a snippet to adjust before copying, a settings file, a template to fill in.
- A sample with values of the reader's own, such as an API key, named in places.

## When not to use

- Code that people only read; use Code block.
- Prose or a short message; use Textarea.
- A short code someone receives, such as a sign-in code; use Code field.
- A file of more than 5,000 lines, or suggestions, search and folding; use an editor library.

## Install

```sh
npx shadcn@latest add @merino-ui/code-editor
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/code-editor.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `button`, `copy-button`, `field`, `kbd`, `scroll-area`. npm packages: `@base-ui/react`.

## Usage

```tsx
"use client";

import { useState } from "react";
import { CodeEditor } from "@/components/merino-ui/code-editor";

export function RequestEditor({ source }: { source: string }) {
  const [code, setCode] = useState(source);
  return (
    <CodeEditor
      label="Invoice request"
      fileName="send-invoice.ts"
      language="ts"
      value={code}
      onValueChange={setCode}
      places={[{ name: "API key", text: "YOUR_API_KEY" }]}
    />
  );
}
```

## Examples

### A request to fill in

Two places, each on two lines: filled in once, written on both.

```tsx
import { CodeEditor } from "@/components/merino-ui/code-editor";

const request = `curl https://api.example.com/v1/invoices \\
  --header "Authorization: Bearer YOUR_API_KEY" \\
  --data '{ "customer": "YOUR_CUSTOMER_ID", "days": 30 }'

# The new invoice is listed under the customer:
curl https://api.example.com/v1/customers/YOUR_CUSTOMER_ID/invoices \\
  --header "Authorization: Bearer YOUR_API_KEY"`;

export function Example() {
  return (
    <CodeEditor
      label="Request"
      fileName="create-invoice.sh"
      language="sh"
      defaultValue={request}
      places={[
        { name: "API key", text: "YOUR_API_KEY" },
        { name: "Customer ID", text: "YOUR_CUSTOMER_ID" },
      ]}
    />
  );
}
```

### Settings with your own check

The app checks the text and the editor shows what is wrong.

```tsx
"use client";

import { useState } from "react";
import { CodeEditor } from "@/components/merino-ui/code-editor";

const settings = `{
  "workspace": "North",
  "daysToPay": 30,
  "reminders": [7, 14]
}`;

/** Your own rules go here; the editor shows what they find. */
function check(text: string) {
  try {
    const { daysToPay } = JSON.parse(text) as { daysToPay?: unknown };
    if (typeof daysToPay !== "number") return "Set daysToPay to a number of days.";
    return undefined;
  } catch {
    return "This is not valid JSON.";
  }
}

export function Example() {
  const [value, setValue] = useState(settings);
  return (
    <CodeEditor
      label="Settings"
      fileName="workspace.json"
      language="json"
      value={value}
      onValueChange={setValue}
      error={check(value)}
    />
  );
}
```

### A release note in a form

Wrapped Markdown that the form sends under its name.

```tsx
"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/merino-ui/button";
import { CodeEditor } from "@/components/merino-ui/code-editor";

export function Example() {
  const [status, setStatus] = useState("");

  function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const note = new FormData(event.currentTarget).get("note");
    if (typeof note !== "string") return;
    setStatus(`Saved ${note.split("\n").length} lines`);
  }

  return (
    <form onSubmit={saveNote} className="flex w-full flex-col items-start gap-3">
      <CodeEditor
        label="Release note"
        name="note"
        language="md"
        wrap
        lineNumbers={false}
        placeholder="What changed, in Markdown"
        defaultValue={`## 1.4\n\n- Reports open in about half the time, because **weekly totals** are counted once, when the week closes.\n- The export has a \`due\` column.`}
      />
      <Button type="submit" variant="primary" className="pointer-coarse:h-(--merino-hit-min)">
        Save note
      </Button>
      <p role="status" className="text-ui-sm text-fg-muted">
        {status}
      </p>
    </form>
  );
}
```

### A read-only file

Selectable, eight lines high, and Tab passes it by.

```tsx
import { CodeEditor } from "@/components/merino-ui/code-editor";

const log = Array.from(
  { length: 24 },
  (_, i) => `2026-03-02 09:${String(14 + i).padStart(2, "0")} invoice ${1040 + i} sent`,
).join("\n");

export function Example() {
  return (
    <CodeEditor label="Send log" fileName="send.log" readOnly maxRows={8} defaultValue={log} />
  );
}
```

### Colours for Code block

The reader colours lines that nobody types in.

Also needs `code-block`: `npx shadcn@latest add @merino-ui/code-block`.

```tsx
import { CodeBlock } from "@/components/merino-ui/code-block";
import { codeClass, colorLines } from "@/components/merino-ui/code-reader";

const source = `// Days to pay, counted from the day it was sent
export function dueDate(sent: Date) {
  const due = new Date(sent);
  due.setDate(due.getDate() + 30);
  return due;
}`;

export function Example() {
  const lines = colorLines(source, "ts").map((tokens) =>
    tokens.map(([kind, text], index) => (
      <span key={index} className={codeClass[kind]}>
        {text}
      </span>
    )),
  );
  return <CodeBlock fileName="due-date.ts" code={source} lines={lines} />;
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Required. Names the text box. It shows above the box; with fileName the box shows that instead and the name holds both. |
| `value` | `string` |  | Controlled code, with onValueChange. |
| `defaultValue` | `string` |  | Code an uncontrolled editor starts with. |
| `onValueChange` | `(value: string) => void` |  | Called with the code after each change. |
| `language` | `string` |  | typescript, javascript, json, css, html, yaml, shell, python, sql or markdown, or a short name such as ts or sh. Anything else is plain text. |
| `fileName` | `string` |  | Shown in the header. |
| `name` | `string` |  | The name a form sends the code under. |
| `form` | `string` |  | Id of a form the editor is not inside. |
| `placeholder` | `string` |  | Shown while there is no code. |
| `required` | `boolean` | `false` | A form does not send without code. |
| `readOnly` | `boolean` | `false` | The code can be selected and copied, not changed, and Tab passes. |
| `disabled` | `boolean` | `false` | Turns the text box off. |
| `lineNumbers` | `boolean` | `true` | Shows a number before each line; numbers are never copied or read out. |
| `wrap` | `boolean` | `false` | Breaks long lines; each keeps one number. |
| `tabSize` | `number` | `2` | Spaces one level of indent takes. |
| `copyable` | `boolean` | `true` | Shows the Copy button. |
| `maxRows` | `number` |  | Lines shown before the box scrolls. Without it the box grows with the code. |
| `colors` | `"full" \| "accent" \| "ink"` | `"full"` | Every kind in its colour, the accent alone, or ink alone. The --merino-code-* variables set the colours. |
| `error` | `string \| { message: ReactNode; line?: number }` |  | What your app found wrong. A line marks that line and adds a button that jumps to it. |
| `places` | `{ name: string; text: string }[]` |  | Values to fill in. text is what stands in the code until then; every occurrence belongs to the place. |
| `labels` | `Partial<CodeEditorLabels>` |  | The words the editor writes, for another language. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |
| `textareaRef` | `Ref<HTMLTextAreaElement>` |  | The text box. Other attributes go to it too. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Goes on until you type or click; then indents the line or the selected lines. |
| Shift Tab | Takes one indent away, or goes back a place. |
| Escape, then Tab | Leaves the editor. |
| Tab, with places | Goes to the first empty place, then the next, and leaves after the last. |
| Enter | Keeps the indent, and adds a level after an open bracket. |
| Mod / | Turns the selected lines into comments and back. |
| Mod Z | Undoes, the browser's own way; a filled-in place is one step. |

## Accessibility

- A real textarea holds the code, so selection, undo, spelling off and screen readers work as in any text box; the coloured copy is hidden from them.
- The label describes how Tab behaves, and Escape says in a status region that Tab now leaves.
- Places have buttons that say whether each is filled in; a filled place is announced with the lines it went to.
- An error marks the field invalid and is linked to it as a description.
- In forced colours the textarea shows its own text.

## Motion

A filled line's tint fades and a check draws, on the motion tokens; with reduced motion both appear at once.

## Responsive

Fills its container; long lines scroll sideways unless wrap is set. On touch screens text is 16 px, targets are 44 px and a row of keys stands under the code while typing.

## Notes for AI

- No highlighter package is needed: the editor reads the code itself.
- The editor does not check code. Run your own check on value and pass what it finds as error.
- Give places for values the reader must supply, with placeholder text that cannot occur by chance, such as YOUR_API_KEY.
- To colour a Code block the same way, map colorLines(code, language) to spans with codeClass.

## Related

Links to read next; none of them is installed with this item.

- [Code block](https://merino-ui.com/code-block/markdown) (`code-block`)
- [Textarea](https://merino-ui.com/textarea/markdown) (`textarea`)
- [Code field](https://merino-ui.com/code-field/markdown) (`code-field`)

# Prompt field

> A text box for asking an AI: grows as you type, holds attached files and tools, and turns Send into Stop.

Item `prompt-field`, kind component, category `ai`, free (MIT).

## When to use

- The box a person writes a request to a model in.
- A message composer where an answer can be stopped.

## When not to use

- A form field with a visible label and validation; use a textarea.
- A one-line search; use a search field.

## Install

```sh
npx shadcn@latest add @merino-ui/prompt-field
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/prompt-field.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `icon-button`, `tag`, `icon-swap`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { PromptField } from "@/components/merino-ui/prompt-field";

export function AskBox({
  answering,
  ask,
  stop,
}: {
  answering: boolean;
  ask: (prompt: string) => void;
  stop: () => void;
}) {
  return <PromptField busy={answering} onSubmit={ask} onStop={stop} />;
}
```

## Examples

### Model picker in the tools slot

The tools slot takes any control; here the person picks a model before asking.

Also needs `model-picker`: `npx shadcn@latest add @merino-ui/model-picker`.

```tsx
"use client";

import { useState } from "react";
import { ModelPicker } from "@/components/merino-ui/model-picker";
import { PromptField } from "@/components/merino-ui/prompt-field";

const models = [
  { id: "swift", name: "Swift", note: "Short answers, right away" },
  { id: "thorough", name: "Thorough", note: "Works through long documents" },
];

export function Example() {
  const [model, setModel] = useState("swift");
  const [lastSent, setLastSent] = useState("");
  return (
    <div className="flex max-w-xl flex-col gap-2">
      <PromptField
        onSubmit={(value) => setLastSent(`${model}: ${value}`)}
        tools={<ModelPicker models={models} value={model} onValueChange={setModel} />}
      />
      <p className="text-ui-sm text-fg-muted">{lastSent}</p>
    </div>
  );
}
```

### Stopping an answer

While busy, the Stop button or Escape calls onStop.

```tsx
"use client";

import { useState } from "react";
import { PromptField } from "@/components/merino-ui/prompt-field";

export function Example() {
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex max-w-xl flex-col gap-2">
      <PromptField
        placeholder="Ask, then stop the answer"
        busy={busy}
        onSubmit={() => setBusy(true)}
        onStop={() => setBusy(false)}
      />
      <p className="text-ui-sm text-fg-muted">{busy ? "Answering…" : "Ready."}</p>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `string` | `"Message"` | Names the text box for assistive technology. |
| `placeholder` | `string` | `"Ask anything"` | Shown while the text box is empty. |
| `value` | `string` |  | Controlled text. Pair with onValueChange. |
| `defaultValue` | `string` | `""` | Initial text when uncontrolled. |
| `onValueChange` | `(value: string) => void` |  | Called as the text changes. |
| `onSubmit` | `(value: string, files: PromptFile[]) => void` |  | Called on send; an uncontrolled field then empties. |
| `busy` | `boolean` | `false` | An answer is running: Send turns into Stop and Enter does not send. |
| `onStop` | `() => void` |  | Called by Stop and by Escape while busy. |
| `files` | `Array<{ id, name }>` | `[]` | Attached files, drawn as chips. The caller owns the list. |
| `onRemoveFile` | `(id: string) => void` |  | Called by a chip's remove button; without it chips cannot be removed. |
| `tools` | `ReactNode` |  | Controls beside Send, such as an attach button or a model picker. |
| `send` | `ReactNode` |  | Your own control in Send's place, such as a Split button. Enter still calls onSubmit; without onSubmit it breaks the line. |
| `maxRows` | `number` | `8` | The text box grows to this many lines, then scrolls. |
| `labels` | `Partial<PromptFieldLabels>` |  | The other words, for another language: send, stop, files (names the chips) and removeFile(name). Left out, a word is English: "Send", "Stop", "Attached files" and "Remove brief.pdf". |
| `disabled` | `boolean` | `false` | Blocks typing and sending. |
| `textareaRef` | `Ref<HTMLTextAreaElement>` |  | Ref to the text box. |
| `className` | `string` |  | Merged last onto the root element. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |
| `render` | `ReactElement \| (props) => ReactElement` |  | Renders the root as another element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Enter | Sends, unless an input method is composing or an answer is running. |
| Shift + Enter | Breaks the line. |
| Escape | Stops the answer while busy. |
| Tab | Moves through file chips, the text box, the tools and Send or Stop. |

## Accessibility

- The text box is named by label; placeholder text is not its name.
- Each chip's button is named for its file, and focus moves to the next chip or the text box after a removal.
- Send and Stop are one button, so focus stays on it; with nothing to send it stays focusable and says it is disabled.
- An Enter that confirms a word in an input method never sends.

## Motion

Send and Stop swap with the icon-swap recipe: scale, blur and fade from motion tokens. With reduced motion the two only cross-fade.

## Responsive

Fills its container. Chips and tools wrap; Send stays at the end. A browser without field-sizing keeps one line and scrolls.

## Notes for AI

- Set busy while your stream runs and stop it in onStop.
- Handle onSubmit; do not add your own Enter handler.
- Keep File objects on your side and pass only id and name in files.
- It calls no model and needs no AI SDK.

## Related

Links to read next; none of them is installed with this item.

- [Streaming answer](https://merino-ui.com/streaming-answer/markdown) (`streaming-answer`)
- [Model picker](https://merino-ui.com/model-picker/markdown) (`model-picker`)
- [Textarea](https://merino-ui.com/textarea/markdown) (`textarea`)

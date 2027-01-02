# Model picker

> Choose a model from a list with a short note each, and how much effort it should use.

Item `model-picker`, kind component, category `ai`, free (MIT).

## When to use

- Letting a person choose which model answers.
- A compact choice beside a prompt field.

## When not to use

- Any other single choice; use a select.
- A long catalog that needs searching; use a combobox.

## Install

```sh
npx shadcn@latest add @merino-ui/model-picker
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/model-picker.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { ModelPicker } from "@/components/merino-ui/model-picker";

const models = [
  { id: "swift", name: "Swift", note: "Short answers, right away" },
  { id: "thorough", name: "Thorough", note: "Works through long documents" },
];

export function ReplyModel() {
  return <ModelPicker models={models} defaultValue="swift" />;
}
```

## Examples

### Controlled with effort

The model and the effort live in your state and go into the request.

```tsx
"use client";

import { useState } from "react";
import { ModelPicker, type Effort } from "@/components/merino-ui/model-picker";

const models = [
  { id: "swift", name: "Swift", note: "Short answers, right away" },
  { id: "thorough", name: "Thorough", note: "Works through long documents" },
];

export function Example() {
  const [model, setModel] = useState("thorough");
  const [effort, setEffort] = useState<Effort>("high");
  return (
    <div className="grid justify-items-start gap-2">
      <ModelPicker
        models={models}
        value={model}
        onValueChange={setModel}
        effort={effort}
        onEffortChange={setEffort}
      />
      <p className="text-ui-sm text-fg-muted">
        Request: {model}, {effort} effort
      </p>
    </div>
  );
}
```

### A model that is locked

A disabled model stays listed so people see what an upgrade adds.

```tsx
import { ModelPicker } from "@/components/merino-ui/model-picker";

const models = [
  { id: "swift", name: "Swift", note: "Open to everyone" },
  { id: "studio", name: "Studio", note: "Needs a team account", tag: "Team", disabled: true },
];

export function Example() {
  return <ModelPicker label="Model for this project" models={models} />;
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `models` | `Array<{ id, name, note, tag?, disabled? }>` |  | Required. Your own models and ids. |
| `value` | `string` |  | Controlled model id. Pair with onValueChange. |
| `defaultValue` | `string` | `the first model's id` | Initial model id; the first model when left out. |
| `onValueChange` | `(id: string) => void` |  | Called with the chosen id. |
| `effort` | `"low" \| "medium" \| "high"` |  | Controlled effort; giving it or defaultEffort shows the control. |
| `defaultEffort` | `"low" \| "medium" \| "high"` | `"medium"` | Initial effort. |
| `onEffortChange` | `(effort: Effort) => void` |  | Called with the chosen effort. |
| `label` | `string` | `"Model"` | Names the model button. |
| `effortLabel` | `string` | `"Effort"` | Names the effort control. |
| `effortLabels` | `{ low?: string; medium?: string; high?: string }` |  | The three efforts, for another language. Left out, an effort is English: "Low", "Medium" or "High". |
| `disabled` | `boolean` | `false` | Blocks both controls. |
| `open` | `boolean` |  | Whether the list is open. |
| `defaultOpen` | `boolean` |  | Starts the list open. |
| `onOpenChange` | `(open: boolean) => void` |  | Called when the list opens or closes. |
| `container` | `HTMLElement \| RefObject` |  | Where the list mounts; pass an element inside a themed subtree. |
| `className` | `string` |  | Merged last onto the root element. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |
| `render` | `ReactElement \| (props) => ReactElement` |  | Renders the root as another element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves to the model button, then to effort. |
| Enter / Space / Arrow Down | Opens the list. |
| Arrow Up / Arrow Down | Moves the highlight; disabled models are skipped. |
| Enter | Chooses the model and returns focus to the button. |
| Escape | Closes the list without a change. |
| Arrow Left / Arrow Right | Changes the effort. |

## Accessibility

- The button is a combobox named by label; the list is a listbox whose options read name, tag and note.
- Effort is a radio group with its own name.
- Targets reach 44 px on touch devices.

## Motion

The list fades and scales in with --merino-enter-fade and --merino-spring-enter. With reduced motion it appears with no scale.

## Responsive

The two controls wrap onto two lines in a narrow space; the list stays inside the window.

## Notes for AI

- Pass your own ids; the component ships no model names or provider logos.
- Leave effort and defaultEffort out when your model has no such setting.
- Put it in Prompt field's tools slot.

## Related

Links to read next; none of them is installed with this item.

- [Prompt field](https://merino-ui.com/prompt-field/markdown) (`prompt-field`)
- [Select](https://merino-ui.com/select/markdown) (`select`)
- [Radio group](https://merino-ui.com/radio-group/markdown) (`radio-group`)

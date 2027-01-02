# Streaming answer

> An answer that arrives piece by piece, with its status, a calm caret, and Copy and Try again.

Item `streaming-answer`, kind component, category `ai`, free (MIT).

## When to use

- Showing a model's reply while it is still being written.
- An answer that can fail or be stopped and asked again.

## When not to use

- Text that is already complete and static; write it as plain content.
- Progress with a known length; use a progress bar.

## Install

```sh
npx shadcn@latest add @merino-ui/streaming-answer
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/streaming-answer.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `button`, `copy-button`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { StreamingAnswer, type AnswerStatus } from "@/components/merino-ui/streaming-answer";

export function Answer({
  status,
  text,
  retry,
}: {
  status: AnswerStatus;
  text: string;
  retry: () => void;
}) {
  return <StreamingAnswer status={status} text={text} onRetry={retry} />;
}
```

## Examples

### Conversation

Prompt field, Model picker and this answer joined with a stand-in stream you replace with your own.

Also needs `model-picker`, `prompt-field`: `npx shadcn@latest add @merino-ui/model-picker @merino-ui/prompt-field`.

```tsx
"use client";

import { useEffect, useState } from "react";
import { ModelPicker, type Effort } from "@/components/merino-ui/model-picker";
import { PromptField } from "@/components/merino-ui/prompt-field";
import { StreamingAnswer, type AnswerStatus } from "@/components/merino-ui/streaming-answer";

const models = [
  { id: "swift", name: "Swift", note: "Short answers, right away" },
  { id: "thorough", name: "Thorough", note: "Works through long documents" },
];

const reply =
  "Here is a first draft. Thank you for your time on Friday. I have attached the two options we discussed, with their prices.";

interface Turn {
  prompt: string;
  answer: string;
  status: AnswerStatus;
}

export function Example() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [effort, setEffort] = useState<Effort>("medium");
  const last = turns.at(-1);
  const busy = last?.status === "thinking" || last?.status === "writing";

  const update = (change: (turn: Turn) => Turn) =>
    setTurns((list) => list.map((turn, i) => (i === list.length - 1 ? change(turn) : turn)));

  // Stands in for your stream: a few words at a time.
  useEffect(() => {
    if (!busy) return;
    const nextPiece = setTimeout(
      () =>
        update((turn) => {
          const words = reply.split(" ");
          const count = turn.answer === "" ? 3 : turn.answer.split(" ").length + 3;
          const answer = words.slice(0, count).join(" ");
          return { ...turn, answer, status: count >= words.length ? "done" : "writing" };
        }),
      160,
    );
    return () => clearTimeout(nextPiece);
  });

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      {turns.map((turn, index) => (
        <div key={index} className="flex flex-col gap-3">
          <p className="self-end rounded-card bg-surface-sunken px-3 py-2 text-ui-base">
            {turn.prompt}
          </p>
          <StreamingAnswer
            status={turn.status}
            text={turn.answer}
            onRetry={
              index === turns.length - 1
                ? () => update((t) => ({ ...t, answer: "", status: "thinking" }))
                : undefined
            }
          />
        </div>
      ))}
      <PromptField
        busy={busy}
        onStop={() => update((turn) => ({ ...turn, status: "stopped" }))}
        onSubmit={(prompt) =>
          setTurns((list) => [...list, { prompt, answer: "", status: "thinking" }])
        }
        tools={<ModelPicker models={models} effort={effort} onEffortChange={setEffort} />}
      />
    </div>
  );
}
```

### Your own Markdown

renderText draws the text with the renderer you already use.

```tsx
"use client";

import { StreamingAnswer } from "@/components/merino-ui/streaming-answer";

const text = "Send these first\n- Northwind, 41 days late\n- Fabrikam, 12 days late";

// Stands in for your Markdown renderer: a heading line, then list items.
function render(source: string) {
  const [title, ...rows] = source.split("\n");
  return (
    <>
      <p className="font-semibold">{title}</p>
      <ul className="list-disc ps-5">
        {rows.map((row) => (
          <li key={row}>{row.replace(/^- /, "")}</li>
        ))}
      </ul>
    </>
  );
}

export function Example() {
  return <StreamingAnswer status="done" text={text} renderText={render} />;
}
```

### With feedback

Answer feedback sits under a finished answer.

Also needs `answer-feedback`: `npx shadcn@latest add @merino-ui/answer-feedback`.

```tsx
import { AnswerFeedback } from "@/components/merino-ui/answer-feedback";
import { StreamingAnswer } from "@/components/merino-ui/streaming-answer";

export function Example() {
  return (
    <div className="grid max-w-xl gap-1">
      <StreamingAnswer status="done" text="The meeting moved to Thursday at 10:00." />
      {/* The thumbs' glyphs line up with the text and the Copy button's. */}
      <AnswerFeedback className="[&_[data-slot=answer-feedback-thumbs]]:-ms-2" />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `status` | `"thinking" \| "writing" \| "done" \| "stopped" \| "failed"` |  | Required. Where the answer stands. |
| `text` | `string` |  | Required. The answer so far. |
| `renderText` | `(text: string) => ReactNode` | `plain paragraphs` | Draws the text, such as with a Markdown renderer. Plain paragraphs by default. |
| `onRetry` | `() => void` |  | Shows Try again once the answer is done, stopped or failed. |
| `actions` | `ReactNode` |  | More controls after Copy and Try again. |
| `statusLabels` | `Partial<Record<AnswerStatus, string>>` |  | The words for each status, for another language. |
| `labels` | `Partial<StreamingAnswerLabels>` |  | The words of the two buttons, for another language: retry, copy, copied and copyFailed. Left out, a word is English: "Try again", "Copy", "Copied" and "Could not copy". |
| `className` | `string` |  | Merged last onto the root element. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |
| `render` | `ReactElement \| (props) => ReactElement` |  | Renders the root as another element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves to Copy, Try again and your actions. |

## Accessibility

- A status region reads each finished sentence once, never each chunk, then Done, Stopped or Failed.
- The visible status line is hidden from assistive technology, so the words are read once.
- The text is marked aria-busy while it arrives.
- Failed is said in words, not by colour alone.

## Motion

A 2 px caret blinks while thinking or writing. With reduced motion it stands still.

## Responsive

Fills its container; long words wrap and the actions wrap onto a second line.

## Notes for AI

- Append your stream's chunks to text and set status; the component holds no stream.
- Pass renderText for Markdown; it ships none.
- Set status to stopped when the person stops, and failed when the request errors.
- It calls no model and needs no AI SDK.

## Related

Links to read next; none of them is installed with this item.

- [Prompt field](https://merino-ui.com/prompt-field/markdown) (`prompt-field`)
- [Answer feedback](https://merino-ui.com/answer-feedback/markdown) (`answer-feedback`)
- [Copy button](https://merino-ui.com/copy-button/markdown) (`copy-button`)

# Answer feedback

> Thumbs up or down for an answer; thumbs down asks what was wrong.

Item `answer-feedback`, kind component, category `ai`, free (MIT).

## When to use

- Collecting a quick rating under a generated answer.
- Learning why an answer was wrong.

## When not to use

- A score on a scale; use a radio group or slider.
- A general contact form; use fields and a button.

## Install

```sh
npx shadcn@latest add @merino-ui/answer-feedback
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/answer-feedback.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `button`, `textarea`, `check-draw`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { AnswerFeedback, type Feedback } from "@/components/merino-ui/answer-feedback";

export function RateAnswer({ save }: { save: (feedback: Feedback) => void }) {
  return <AnswerFeedback onSubmit={save} />;
}
```

## Examples

### Your own reasons

Pass reasons that fit what was generated, and read them in onSubmit.

```tsx
"use client";

import { useState } from "react";
import { AnswerFeedback, type Feedback } from "@/components/merino-ui/answer-feedback";

export function Example() {
  const [last, setLast] = useState<Feedback | null>(null);
  return (
    <div className="grid max-w-md gap-2">
      <AnswerFeedback
        label="Rate this translation"
        reasons={["Wrong tone", "Mistranslated", "Left words out"]}
        onSubmit={setLast}
      />
      <p className="text-ui-sm text-fg-muted">
        {last ? `Saved: ${[last.rating, ...last.reasons].join(", ")}` : "Nothing sent yet."}
      </p>
    </div>
  );
}
```

### Controlled rating

Keep the rating in your state, such as to restore a saved one.

```tsx
"use client";

import { useState } from "react";
import { AnswerFeedback, type Rating } from "@/components/merino-ui/answer-feedback";

export function Example() {
  const [rating, setRating] = useState<Rating | null>(null);
  return (
    <div className="grid max-w-md gap-2">
      <AnswerFeedback value={rating} onValueChange={setRating} />
      <button
        type="button"
        className="justify-self-start text-ui-sm text-accent-text underline underline-offset-4 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setRating(null)}
      >
        Clear the rating
      </button>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `value` | `"up" \| "down" \| null` |  | Controlled rating. Pair with onValueChange. |
| `defaultValue` | `"up" \| "down" \| null` | `null` | Initial rating when uncontrolled. |
| `onValueChange` | `(rating) => void` |  | Called when a thumb is pressed or taken back. |
| `onSubmit` | `(feedback: { rating, reasons, note }) => void` |  | At once for thumbs up; after Send for thumbs down. |
| `reasons` | `string[]` | `["Wrong facts", "Missed the question", "Too long", "Too vague"]` | Chips offered after thumbs down. |
| `label` | `string` | `"Rate this answer"` | Names the two thumbs. |
| `thanks` | `string` | `"Thanks for the feedback"` | Shown after sending. |
| `labels` | `Partial<AnswerFeedbackLabels>` |  | The other words, for another language: good and bad (names of the thumbs), reasons (name of the chips as a group), note and send. Left out, a word is English: "Good answer", "Bad answer", "What was wrong", "Note (optional)" and "Send". |
| `className` | `string` |  | Merged last onto the root element. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |
| `render` | `ReactElement \| (props) => ReactElement` |  | Renders the root as another element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves to the thumbs, then through the open reasons, note and Send. |
| Arrow Left / Arrow Right | Moves between the thumbs or the chips. |
| Enter / Space | Presses a thumb or a chip. |

## Accessibility

- The thumbs are toggle buttons with names and a pressed state.
- Thumbs down says whether its reasons are expanded; the folded panel is inert.
- The thanks is announced by a status region, and focus returns to the thumb after Send.

## Motion

The reasons fold open over the opening time while their content fades and moves into place, and close faster; a press halfway turns back from there. The check draws with check-draw. With reduced motion both only fade in, and the reasons close at once.

## Responsive

Chips wrap; the note fills the width of the container.

## Notes for AI

- onSubmit is where you store the feedback; nothing is sent anywhere by itself.
- Give each answer its own instance and key it by the answer.
- Keep reasons short, at most five.

## Related

Links to read next; none of them is installed with this item.

- [Streaming answer](https://merino-ui.com/streaming-answer/markdown) (`streaming-answer`)
- [Toggle](https://merino-ui.com/toggle/markdown) (`toggle`)
- [Textarea](https://merino-ui.com/textarea/markdown) (`textarea`)

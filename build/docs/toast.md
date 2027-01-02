# Toast

> Short, non-blocking notifications with five tones, an optional action, timeouts, a limit, swipe to dismiss and a promise call that follows one task from working to done or failed, announced politely to screen readers.

Item `toast`, kind component, category `feedback`, free (MIT).

## When to use

- Confirming a finished action: saved, copied, published.
- A background event that does not need an answer right now.
- Following a background task, such as saving or sending, from working to its outcome: use promise.

## When not to use

- A message the person must act on before continuing; use a dialog.
- An error tied to one field; use the text field's error.

## Install

```sh
npx shadcn@latest add @merino-ui/toast
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/toast.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `spinner`. npm packages: `@base-ui/react`.

## Usage

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
"use client";

import { Button } from "@/components/merino-ui/button";
import { ToastProvider, useToast } from "@/components/merino-ui/toast";

function SaveButton() {
  const toast = useToast();
  return <Button onClick={() => toast.add({ title: "Saved", tone: "success" })}>Save</Button>;
}

export function App() {
  return (
    <ToastProvider>
      <SaveButton />
    </ToastProvider>
  );
}
```

## Examples

### Undo action

A toast with an action button that reverses the last change.

```tsx
"use client";

import { useState } from "react";
import { ToastProvider, useToast } from "@/components/merino-ui/toast";

function DeleteButton() {
  const toast = useToast();
  const [restored, setRestored] = useState(false);
  return (
    <div className="grid gap-3">
      <button
        type="button"
        className="w-fit rounded-button border border-(--merino-control-edge) bg-piece shadow-ui-lift px-3 py-2 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => {
          setRestored(false);
          toast.add({
            title: "Invoice INV-0042 deleted",
            description: "It stays in the trash for 30 days.",
            action: { label: "Undo", onClick: () => setRestored(true) },
            timeout: 8000,
          });
        }}
      >
        Delete invoice
      </button>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {restored ? "Invoice restored." : "Press delete, then undo from the toast."}
      </p>
    </div>
  );
}

export function Example() {
  return (
    <ToastProvider>
      <DeleteButton />
    </ToastProvider>
  );
}
```

### Stays until dismissed

An urgent error with timeout 0, plus a button that closes every toast.

```tsx
"use client";

import { ToastProvider, useToast } from "@/components/merino-ui/toast";

function Controls() {
  const toast = useToast();
  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        className="rounded-button border border-(--merino-control-edge) bg-piece shadow-ui-lift px-3 py-2 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() =>
          toast.add({
            tone: "danger",
            urgent: true,
            title: "Payment failed",
            description: "Your card ending 4242 was declined.",
            timeout: 0,
          })
        }
      >
        Charge card
      </button>
      <button
        type="button"
        className="rounded-button border border-(--merino-control-edge) bg-piece shadow-ui-lift px-3 py-2 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => toast.close()}
      >
        Dismiss all
      </button>
    </div>
  );
}

export function Example() {
  return (
    <ToastProvider limit={2} label="Billing notifications">
      <Controls />
    </ToastProvider>
  );
}
```

### Follows a promise

One toast moves from Saving invoice to Invoice saved, or to Could not save with Try again.

```tsx
"use client";

import { useRef } from "react";
import { ToastProvider, useToast } from "@/components/merino-ui/toast";

function SaveButton() {
  const toast = useToast();
  const attempts = useRef(0);
  // The first save fails and the retry succeeds, so one press shows all three states.
  const saveInvoice = () =>
    new Promise<void>((resolve, reject) => {
      attempts.current += 1;
      const fails = attempts.current % 2 === 1;
      setTimeout(() => (fails ? reject(new Error("timeout")) : resolve()), 1500);
    });
  return (
    <button
      type="button"
      className="w-fit rounded-button border border-(--merino-control-edge) bg-piece shadow-ui-lift px-3 py-2 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
      onClick={() =>
        toast.promise(saveInvoice, {
          working: { title: "Saving invoice", description: "INV-0142" },
          done: { title: "Invoice saved", description: "INV-0142" },
          failed: { title: "Could not save", description: "No answer from the server." },
        })
      }
    >
      Save invoice
    </button>
  );
}

export function Example() {
  return (
    <ToastProvider>
      <SaveButton />
    </ToastProvider>
  );
}
```

### Tones

A button for each tone; a danger toast is announced at once.

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
"use client";

import { Button } from "@/components/merino-ui/button";
import { ToastProvider, useToast, type ToastOptions } from "@/components/merino-ui/toast";

const samples: Array<[string, ToastOptions]> = [
  ["neutral", { title: "Draft saved" }],
  ["success", { tone: "success", title: "Project published" }],
  ["warning", { tone: "warning", title: "Storage almost full" }],
  ["danger", { tone: "danger", urgent: true, title: "Upload failed" }],
  ["info", { tone: "info", title: "New version available" }],
];

function Buttons() {
  const toast = useToast();
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {samples.map(([name, options]) => (
        <Button key={name} onClick={() => toast.add(options)}>
          Show {name} toast
        </Button>
      ))}
    </div>
  );
}

export function Example() {
  return (
    <ToastProvider>
      <Buttons />
    </ToastProvider>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `limit` | `number` | `3` | ToastProvider: most toasts shown at once. Defaults to 3. |
| `timeout` | `number` | `5000` | ToastProvider: default milliseconds before closing. Defaults to 5000. On a toast, 0 keeps it. |
| `container` | `HTMLElement \| ref` |  | ToastProvider: mount point. Use it to inherit a themed subtree. |
| `label` | `string` | `"Notifications"` | ToastProvider: accessible name of the region. Defaults to Notifications. |
| `closeLabel` | `string` | `"Dismiss notification"` | ToastProvider: accessible name of the button that closes a toast. |
| `apiRef` | `Ref<ToastApi>` |  | ToastProvider: what useToast returns, for the component that renders the provider and so cannot call it. |
| `title` | `ReactNode` |  | ToastOptions: required headline. |
| `description` | `ReactNode` |  | ToastOptions: supporting text. |
| `tone` | `"neutral" \| "success" \| "warning" \| "danger" \| "info"` | `"neutral"` | ToastOptions: defaults to neutral. |
| `urgent` | `boolean` |  | ToastOptions: announces immediately instead of at the next pause. |
| `action` | `{ label: string; onClick: () => void }` |  | ToastOptions: one button inside the toast. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | ToastProvider: renders the toast region as another element. |
| `className` | `string` |  | ToastProvider: merged last onto the toast region. |
| `style` | `CSSProperties` |  | ToastProvider: applied to the toast region. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the toast region element. |
| `promise` | `(task: () => Promise<T>, { working, done, failed, retryLabel? }) => string` |  | useToast: runs the task and moves one toast from working to done (success tone) or failed (danger tone, stays until dismissed). Returns the toast id. |
| `retryLabel` | `string \| null` | `"Try again"` | promise options: label of the failed toast's action that runs the task again in the same toast; null for none. |

## Keyboard

| Keys | Action |
| --- | --- |
| F6 | Moves focus into the notification region. |
| Tab | Moves between a toast's action and its dismiss button. |
| Enter, Space | Presses the focused action or dismiss button. |
| Escape | Closes the focused toast. |

## Accessibility

- The region is a labelled live region; toasts are announced politely, urgent ones immediately.
- Timers pause while a toast is hovered or focused so it can be read and used.
- Never put the only copy of important information in a toast; it disappears.
- The dismiss button has the accessible name from closeLabel.
- A promise toast is announced once as it starts, again when it ends; a failure is announced urgently and stays until dismissed.

## Motion

A toast rises by 4 times --merino-enter-y and fades in with --merino-spring-enter, then fades out over --merino-exit-fade. With reduced motion there is only a short fade. A promise toast swaps its content in place and stays a list: toasts never stack or fan out.

## Responsive

Full width minus 1 rem of margin on narrow screens; a 24 rem column at the bottom end from 640 px.

## Notes for AI

- Mount ToastProvider once near the app root, then call useToast().add({ title, tone }) anywhere below it.
- Set timeout to 0 only when the toast has an action or must be read.
- Keep titles short and in sentence case; put detail in description.
- Pass container when the provider sits inside a themed subtree.
- For a task, call useToast().promise(() => save(), { working, done, failed }) instead of adding two toasts; the failed toast's Try again runs the task again in the same toast.

## Related

Links to read next; none of them is installed with this item.

- [Alert](https://merino-ui.com/alert/markdown) (`alert`)
- [Dialog](https://merino-ui.com/dialog/markdown) (`dialog`)
- [Async button](https://merino-ui.com/async-button/markdown) (`async-button`)

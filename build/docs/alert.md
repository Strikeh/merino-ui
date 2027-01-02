# Alert

> An inline message with a tone, an icon, a title, a description and optional actions, shown in the flow of the page.

Item `alert`, kind component, category `feedback`, free (MIT).

## When to use

- A message about the current page or form that stays until it is resolved or dismissed.
- An error summary, a warning before a risky step, or a confirmation next to the content it concerns.

## When not to use

- A short confirmation that can disappear by itself; use a toast.
- A decision that must block the person; use a dialog.
- A status of one item in a list; use a badge or a status dot.

## Install

```sh
npx shadcn@latest add @merino-ui/alert
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/alert.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
"use client";

import { Button } from "@/components/merino-ui/button";
import { Alert, AlertActions, AlertDescription, AlertTitle } from "@/components/merino-ui/alert";

export function PaymentFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <Alert tone="danger">
      <AlertTitle>Payment failed</AlertTitle>
      <AlertDescription>Your card was declined. Check the details and try again.</AlertDescription>
      <AlertActions>
        <Button size="sm" onClick={onRetry}>
          Try again
        </Button>
      </AlertActions>
    </Alert>
  );
}
```

## Examples

### With an action

AlertActions puts the next step under the text: a link to fix the cause and a button that puts the message off.

```tsx
"use client";

import { useState } from "react";
import { Alert, AlertActions, AlertDescription, AlertTitle } from "@/components/merino-ui/alert";

const action =
  "inline-flex h-(--merino-control-h-sm) cursor-pointer items-center rounded-button px-(--merino-control-px-sm) text-ui-sm font-medium outline-none transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) focus-visible:shadow-(--merino-focus-ring) pointer-coarse:min-h-(--merino-hit-min)";

export function Example() {
  const [snoozed, setSnoozed] = useState(false);
  if (snoozed) {
    return <p className="text-ui-sm text-fg-muted">We will remind you again in 7 days.</p>;
  }
  return (
    <Alert tone="warning" className="max-w-xl">
      <AlertTitle>Your card expires on 31 January</AlertTitle>
      <AlertDescription>
        Update it before then so the Team plan renews without a break.
      </AlertDescription>
      <AlertActions>
        <a
          href="#billing"
          className={`${action} border border-(--merino-control-edge) bg-fill text-fg shadow-(--merino-button-shadow) hover:bg-fill-hover`}
        >
          Update card
        </a>
        <button
          type="button"
          onClick={() => setSnoozed(true)}
          className={`${action} text-current hover:bg-current/10`}
        >
          Remind me later
        </button>
      </AlertActions>
    </Alert>
  );
}
```

### Dismissible

onDismiss adds a close button with its own accessible name; the parent removes the alert.

```tsx
"use client";

import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/merino-ui/alert";

export function Example() {
  const [visible, setVisible] = useState(true);
  if (!visible) {
    return <p className="text-ui-sm text-fg-muted">The notice was dismissed.</p>;
  }
  return (
    <Alert
      tone="info"
      onDismiss={() => setVisible(false)}
      dismissLabel="Dismiss maintenance notice"
    >
      <AlertTitle>Scheduled maintenance</AlertTitle>
      <AlertDescription>
        The dashboard is read-only on 14 March from 02:00 to 03:00.
      </AlertDescription>
    </Alert>
  );
}
```

### Error summary

A danger alert above a form lists each problem as a link to its field, so people fix them in order.

```tsx
import { Alert, AlertDescription, AlertTitle } from "@/components/merino-ui/alert";

const fields = [
  {
    id: "client-email",
    label: "Client email",
    value: "",
    problem: "Enter the client's email address",
  },
  {
    id: "due-date",
    label: "Due date",
    value: "1 March",
    problem: "Choose a due date after the invoice date",
  },
];

export function Example() {
  return (
    <div className="grid max-w-xl gap-4">
      <Alert tone="danger">
        <AlertTitle>Fix 2 fields to send the invoice</AlertTitle>
        <AlertDescription>
          <ul className="grid list-disc gap-1 ps-4">
            {fields.map((field) => (
              <li key={field.id}>
                <a
                  href={`#${field.id}`}
                  className="underline decoration-current/40 underline-offset-2 hover:decoration-current pointer-coarse:inline-flex pointer-coarse:min-h-(--merino-hit-min) pointer-coarse:items-center"
                >
                  {field.problem}
                </a>
              </li>
            ))}
          </ul>
        </AlertDescription>
      </Alert>
      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map((field) => (
          <label key={field.id} className="grid gap-1 text-ui-sm font-medium text-fg">
            {field.label}
            <input
              id={field.id}
              defaultValue={field.value}
              aria-invalid="true"
              className="h-(--merino-control-h-md) w-full rounded-control border border-(--merino-danger-mark,var(--merino-danger)) bg-(--merino-field-bg) px-3 text-ui-base font-normal text-fg outline-none focus-visible:shadow-(--merino-focus-ring) pointer-coarse:min-h-(--merino-hit-min)"
            />
          </label>
        ))}
      </div>
    </div>
  );
}
```

### Shown after a failed save

Insert the alert when the save fails so screen readers announce it; an alert already on the page at load is not read.

```tsx
"use client";

import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/merino-ui/alert";

export function Example() {
  const [failed, setFailed] = useState(false);
  return (
    <div className="grid max-w-xl gap-3">
      {failed ? (
        <Alert tone="danger" onDismiss={() => setFailed(false)} dismissLabel="Dismiss save error">
          <AlertTitle>Your draft was not saved</AlertTitle>
          <AlertDescription>
            The connection dropped. Your text is still here; save again in a moment.
          </AlertDescription>
        </Alert>
      ) : null}
      <button
        type="button"
        onClick={() => setFailed(true)}
        className="inline-flex h-(--merino-control-h-md) w-fit cursor-pointer items-center rounded-button border border-(--merino-control-edge) bg-fill px-(--merino-control-px-md) text-ui-base font-medium text-fg shadow-(--merino-button-shadow) outline-none hover:bg-fill-hover focus-visible:shadow-(--merino-focus-ring) pointer-coarse:min-h-(--merino-hit-min)"
      >
        Save draft
      </button>
    </div>
  );
}
```

### Tones and the outline

Five tones, and the outline variant that keeps the page surface.

```tsx
import { Alert, AlertDescription, AlertTitle, type AlertTone } from "@/components/merino-ui/alert";

const tones: Array<{ tone: AlertTone; title: string; text: string }> = [
  { tone: "neutral", title: "Draft saved", text: "Your changes are stored on this device." },
  { tone: "info", title: "New version available", text: "Reload to get the latest improvements." },
  { tone: "success", title: "Project published", text: "Everyone with the link can see it." },
  { tone: "warning", title: "Storage almost full", text: "You have used 92% of your space." },
  { tone: "danger", title: "Payment failed", text: "Your card was declined." },
];

export function Example() {
  return (
    <div className="grid w-full max-w-xl gap-3">
      {tones.map(({ tone, title, text }) => (
        <Alert key={tone} tone={tone}>
          <AlertTitle>{title}</AlertTitle>
          <AlertDescription>{text}</AlertDescription>
        </Alert>
      ))}
      <Alert tone="warning" variant="outline">
        <AlertTitle>Outline variant</AlertTitle>
        <AlertDescription>
          Keeps the page surface and marks the tone with the border.
        </AlertDescription>
      </Alert>
    </div>
  );
}
```

### Custom or no icon

Replace the tone icon with your own, or pass null to hide it.

```tsx
import { Alert, AlertDescription, AlertTitle } from "@/components/merino-ui/alert";

export function Example() {
  return (
    <div className="grid max-w-xl gap-3">
      <Alert
        tone="warning"
        icon={
          <svg
            viewBox="0 0 16 16"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <circle cx="8" cy="8" r="5.5" />
            <path d="M8 5v3.5l2 1.5" />
          </svg>
        }
      >
        <AlertTitle>Trial ends soon</AlertTitle>
        <AlertDescription>Your trial ends in 3 days.</AlertDescription>
      </Alert>
      <Alert tone="neutral" icon={null}>
        <AlertTitle>No icon</AlertTitle>
        <AlertDescription>Pass null to hide the icon and keep the text aligned.</AlertDescription>
      </Alert>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `tone` | `"neutral" \| "info" \| "success" \| "warning" \| "danger"` | `"neutral"` | Alert: status colour and icon. Defaults to neutral. |
| `variant` | `"subtle" \| "outline"` | `"subtle"` | Alert: subtle fills with the tone surface, outline keeps the page surface. Defaults to subtle. |
| `icon` | `ReactNode` |  | Alert: replaces the tone icon. Pass null to hide it. |
| `onDismiss` | `() => void` |  | Alert: shows a close button that calls this. The parent unmounts the alert. |
| `dismissLabel` | `string` | `"Dismiss"` | Alert: accessible name of the close button. Defaults to "Dismiss". |
| `role` | `"alert" \| "status" \| string` |  | Alert: defaults to alert for warning and danger and status for the other tones. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Alert: render another element in place of the root div. |
| `className` | `string` |  | Every part: merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Alert: applied to the root. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root of each part. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab, Shift+Tab | Moves focus through the actions and the close button; the alert itself is not a tab stop. |
| Enter, Space | Presses the focused action or the close button. |

## Accessibility

- Warning and danger use role=alert, which interrupts assistive technology; the other tones use role=status.
- Insert an alert into the page when the message appears: a live region announces content added after load, not one present at load.
- The icon is decorative; the tone is never the only signal, so write the title in words.
- The close button has the accessible name from dismissLabel.

## Motion

None on the alert. The close button fades its hover colour over --merino-dur-fast; reduced motion shortens that to a cut-like fade.

## Responsive

Fills the width of its container; text wraps and the actions wrap under it. The close button reaches 44 px on touch screens.

## Notes for AI

- Compose Alert with AlertTitle, AlertDescription and AlertActions; the title says what happened in a few words.
- Choose the tone for the meaning: danger for a failure, warning before a risky step, success for a done action, info for neutral news.
- Pass onDismiss only when the message can be closed, and remove the alert from the tree in that handler.
- Use render={<a href="..." />} to make the whole alert a link.

## Related

Links to read next; none of them is installed with this item.

- [Toast](https://merino-ui.com/toast/markdown) (`toast`)
- [Dialog](https://merino-ui.com/dialog/markdown) (`dialog`)

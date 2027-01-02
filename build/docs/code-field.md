# Code field

> A one-time code input with one box per character; pasting a whole code fills every box. Built on Base UI OTP Field.

Item `code-field`, kind component, category `forms`, free (MIT).

## When to use

- A short code sent to a person: a text message code, an email code, a PIN.
- An invite or backup code of a known length.

## When not to use

- A password or a long secret; use a password field.
- A code of unknown length; use the text field.
- Program code that someone writes or changes; use Code editor.

## Install

```sh
npx shadcn@latest add @merino-ui/code-field
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/code-field.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { CodeField } from "@/components/merino-ui/code-field";

export function VerifyPhone({ onComplete }: { onComplete: (code: string) => void }) {
  return <CodeField label="Verification code" length={6} onComplete={onComplete} />;
}
```

## Examples

### Sizes

Small, medium and large boxes.

```tsx
import { CodeField } from "@/components/merino-ui/code-field";

export function Example() {
  return (
    <div className="grid gap-4">
      <CodeField label="Small" size="sm" length={4} defaultValue="4829" />
      <CodeField label="Medium" size="md" length={4} defaultValue="4829" />
      <CodeField label="Large" size="lg" length={4} defaultValue="4829" />
    </div>
  );
}
```

### Verify a phone

onComplete checks the code the moment the last box is filled.

```tsx
"use client";

import { useState } from "react";
import { CodeField } from "@/components/merino-ui/code-field";

export function Example() {
  const [state, setState] = useState<"idle" | "wrong" | "ok">("idle");
  return (
    <div className="grid max-w-sm gap-3">
      <CodeField
        label="Verification code"
        description="Try 123456."
        error={state === "wrong" ? "That code is not right." : undefined}
        onValueChange={() => setState("idle")}
        onComplete={(code) => setState(code === "123456" ? "ok" : "wrong")}
      />
      {state === "ok" ? <p className="text-ui-sm text-success-text">Phone verified.</p> : null}
    </div>
  );
}
```

### Invite code

Letters and digits, upper-cased as they are typed.

```tsx
"use client";

import { CodeField } from "@/components/merino-ui/code-field";

export function Example() {
  return (
    <div className="max-w-sm">
      <CodeField
        label="Invite code"
        length={5}
        validationType="alphanumeric"
        normalizeValue={(value) => value.toUpperCase()}
        description="Letters and numbers, as written in your email."
      />
    </div>
  );
}
```

### Sends the form when full

autoSubmit submits the owning form at the last digit; name carries the code.

```tsx
"use client";

import { useState, type FormEvent } from "react";
import { CodeField } from "@/components/merino-ui/code-field";

export function Example() {
  const [message, setMessage] = useState("The form is sent when the sixth digit is in.");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = new FormData(event.currentTarget).get("code");
    if (typeof code !== "string") return;
    setMessage(`Sent ${code} with the form.`);
  }

  return (
    <form onSubmit={onSubmit} className="grid w-full max-w-sm gap-3">
      <CodeField label="Sign-in code" name="code" autoSubmit />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {message}
      </p>
    </form>
  );
}
```

### Set a PIN

Masked boxes, typed twice; a mismatch is named when you save.

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/merino-ui/button";
import { CodeField } from "@/components/merino-ui/code-field";

export function Example() {
  const [pin, setPin] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState<{ pin?: string; again?: string }>({});
  const [saved, setSaved] = useState(false);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const wrong =
      pin.length < 4
        ? { pin: "Enter four digits." }
        : pin !== again
          ? { again: "The two PINs do not match." }
          : undefined;
    setError(wrong ?? {});
    setSaved(!wrong);
  }

  return (
    <form onSubmit={onSubmit} className="grid w-full max-w-sm justify-items-start gap-4">
      <CodeField
        label="New PIN"
        length={4}
        mask
        value={pin}
        onValueChange={(next) => {
          setPin(next);
          setError({});
        }}
        error={error.pin}
      />
      <CodeField
        label="Repeat the PIN"
        length={4}
        mask
        value={again}
        onValueChange={(next) => {
          setAgain(next);
          setError({});
        }}
        error={error.again}
      />
      <Button type="submit" variant="primary">
        Save PIN
      </Button>
      <p className="text-ui-sm text-success-text" aria-live="polite">
        {saved ? "PIN saved." : ""}
      </p>
    </form>
  );
}
```

### Expired and locked codes

error says why a code was refused; disabled keeps an old one in view.

```tsx
import { CodeField } from "@/components/merino-ui/code-field";

export function Example() {
  return (
    <div className="grid gap-4">
      <CodeField label="Backup code" defaultValue="482915" error="That code has expired." />
      <CodeField label="Old code" defaultValue="9021" length={4} disabled />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Required. Names the whole code; the boxes are grouped under it. |
| `length` | `number` | `6` | Number of characters, one box each. |
| `description` | `ReactNode` |  | Help text, linked with aria-describedby. |
| `error` | `ReactNode` |  | Error message. Marks the field invalid and links the message. |
| `invalid` | `boolean` |  | Invalid state without a message. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Box size. |
| `validationType` | `"numeric" \| "alpha" \| "alphanumeric" \| "none"` | `"numeric"` | Which characters the boxes accept. |
| `dir` | `"ltr" \| "rtl"` | `"ltr"` | Which way the boxes run. They stay left to right on a right-to-left page, as digits do in Arabic and Hebrew. Pass rtl for a code in Arabic or Hebrew letters, with validationType none. The label and the messages follow the page. |
| `mask` | `boolean` | `false` | Hides the characters, for a PIN. |
| `normalizeValue` | `(value: string) => string` |  | Rewrites typed or pasted text, such as upper-casing it. |
| `value` | `string` |  | Controlled code. Pair with onValueChange. |
| `defaultValue` | `string` |  | Initial code when uncontrolled. |
| `onValueChange` | `(value: string) => void` |  | Called with the whole code on every change. |
| `onComplete` | `(value: string) => void` |  | Called when every box is filled, by typing or by pasting the whole code. |
| `autoSubmit` | `boolean` | `false` | Submits the owning form when the code is complete. |
| `render` | `ReactElement \| ((props, state) => ReactElement)` |  | Renders the root as another element, keeping its hooks. |
| `className` | `string` |  | Merged last onto the root element, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | The boxes are one tab stop; Tab moves on to the next control. |
| ArrowLeft, ArrowRight | Moves to the box on that side, in right-to-left pages too. |
| Backspace | Clears the box and steps back. |
| Paste | Spreads a pasted code across the boxes. |

## Accessibility

- The boxes form a group named by the label; the description and error are linked to the group with aria-describedby.
- The first box asks for autofill with autocomplete one-time-code, so a phone offers the code it received.
- The boxes show a numeric keyboard on touch screens for a numeric code.
- Touch devices get a 44 px minimum height.

## Motion

Border and shadow change over the fast duration token. Nothing else moves; with reduced motion the changes are short. When a field that was fine is found wrong after the first render, the control nudges once, as the error-nudge recipe does; never while typing, and with reduced motion only the message appears.

## Responsive

The boxes keep their size and sit in a row; six medium boxes fit a 360 px screen.

## Notes for AI

- Always pass label.
- Use onComplete to verify; it fires when the last box is filled or a full code is pasted.
- Keep length equal to the length of the code you send.
- Leave dir out on a right-to-left page: a code in digits or Latin letters reads left to right there too.
- Use mask for a PIN; do not use it for a code sent by text, since it blocks reading what you typed.

## Related

Links to read next; none of them is installed with this item.

- [Text field](https://merino-ui.com/text-field/markdown) (`text-field`)
- [Field](https://merino-ui.com/field/markdown) (`field`)
- [Code editor](https://merino-ui.com/code-editor/markdown) (`code-editor`)

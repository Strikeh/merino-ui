# Password field

> A password input with a reveal toggle, and opt-in live rules, a four-step strength meter with a next step, and Suggest one with Copy.

Item `password-field`, kind component, category `forms`, free (MIT).

## When to use

- Any password a person types: sign in with the plain field, sign up and change password with rules, strength and suggest.
- A form that lists which rules a new password still misses while the person types.

## When not to use

- A one-time code; use a code input.
- A secret that must never show on screen, such as an API key shown once; use a read-only field with a copy button.

## Install

```sh
npx shadcn@latest add @merino-ui/password-field
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/password-field.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `button`, `copy-button`, `tooltip`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { PasswordField } from "@/components/merino-ui/password-field";

export function NewPasswordField() {
  return <PasswordField label="New password" name="password" rules strength suggest />;
}
```

## Examples

### Sizes

Small for dense rows and filters, large where the field is the main thing to do.

```tsx
import { PasswordField } from "@/components/merino-ui/password-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <PasswordField label="Small" size="sm" defaultValue="Juniper" />
      <PasswordField label="Medium" size="md" defaultValue="Juniper" />
      <PasswordField label="Large" size="lg" defaultValue="Juniper" />
    </div>
  );
}
```

### Change password card

Rules, meter and Suggest one feed an Async button; a refused save shows the reason and nudges the field.

Also needs `async-button`: `npx shadcn@latest add @merino-ui/async-button`.

```tsx
"use client";

import { useState } from "react";
import { AsyncButton } from "@/components/merino-ui/async-button";
import { PasswordField } from "@/components/merino-ui/password-field";

const REFUSED = "Tick every rule to save this password.";

export function Example() {
  const [password, setPassword] = useState("");
  const [allMet, setAllMet] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  return (
    <section
      aria-labelledby="change-password-title"
      className="flex w-full max-w-md flex-col gap-5 rounded-card border border-(--merino-card-border) bg-surface p-6 shadow-(--merino-card-shadow)"
    >
      <h3 id="change-password-title" className="text-ui-base font-medium text-fg">
        Change password
      </h3>
      <PasswordField
        label="New password"
        rules
        strength
        suggest
        value={password}
        onValueChange={(next) => {
          setPassword(next);
          // Clearing the error as the person edits lets the next refused save nudge again.
          setError(undefined);
        }}
        onStrengthChange={({ met, total }) => setAllMet(met === total)}
        error={error}
      />
      <div className="flex justify-end">
        <AsyncButton
          variant="primary"
          pendingLabel="Saving"
          successLabel="Saved"
          failedLabel="Not saved"
          onAction={async () => {
            if (!allMet) {
              setError(REFUSED);
              throw new Error(REFUSED);
            }
            setError(undefined);
            await new Promise((resolve) => setTimeout(resolve, 1200));
          }}
        >
          Save password
        </AsyncButton>
      </div>
    </section>
  );
}
```

### Sign in

The plain field: show and hide only, with current-password autofill.

```tsx
"use client";

import { PasswordField } from "@/components/merino-ui/password-field";

export function Example() {
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-4"
      onSubmit={(event) => event.preventDefault()}
    >
      <PasswordField label="Password" name="password" />
    </form>
  );
}
```

### Your own rules

createPasswordRules with 10 characters, and every string translated through messages.

```tsx
"use client";

import { createPasswordRules, PasswordField } from "@/components/merino-ui/password-field";

const rules = createPasswordRules({
  minLength: 10,
  labels: {
    length: "10 tekens of meer",
    case: "Hoofdletters en kleine letters",
    number: "Een cijfer",
    symbol: "Een symbool",
  },
});

export function Example() {
  return (
    <div className="w-full max-w-md">
      <PasswordField
        label="Nieuw wachtwoord"
        rules={rules}
        minLength={10}
        strength
        defaultValue="Zeilboot2026"
        messages={{
          show: "Wachtwoord tonen",
          hide: "Wachtwoord verbergen",
          strength: "Sterkte van het wachtwoord",
          met: "voldaan",
          notMet: "niet voldaan",
          levels: {
            empty: "",
            "too-short": "Te kort",
            weak: "Zwak",
            fair: "Redelijk",
            good: "Goed",
            strong: "Sterk",
          },
          status: (word, met, total) => `${word}. ${met} van ${total} regels voldaan.`,
          hint: (hint, { levels }) => {
            switch (hint.kind) {
              case "start":
                return `Gebruik ${hint.minLength} tekens of meer.`;
              case "more":
                return `Nog ${hint.count} ${hint.count === 1 ? "teken" : "tekens"}`;
              case "length":
                return `Nog ${hint.count} ${hint.count === 1 ? "teken" : "tekens"} voor ${levels[hint.next]}`;
              case "mix":
                return "Gebruik ook hoofdletters, cijfers of symbolen";
              case "add":
                return `Voeg ${hint.count === 1 ? "een ander soort" : `${hint.count} andere soorten`} teken toe voor ${levels[hint.next]}`;
              case "avoid-word":
                return "Vermijd bekende woorden zoals wachtwoord";
              case "avoid-run":
                return "Vermijd reeksen zoals 1234 of abcd";
              case "avoid-repeat":
                return "Vermijd hetzelfde teken vaak na elkaar";
              case "avoid-context":
                return "Vermijd je naam of de naam van deze site";
            }
          },
        }}
      />
    </div>
  );
}
```

### Refused and locked

error names a wrong password; a disabled field says who can change it.

```tsx
import { PasswordField } from "@/components/merino-ui/password-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <PasswordField
        label="Current password"
        defaultValue="harbor"
        error="That password does not match this account."
      />
      <PasswordField
        label="Admin password"
        defaultValue="locked-for-now"
        description="Only the account owner can change it."
        disabled
      />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Required. Visible label that names the input. |
| `description` | `ReactNode` |  | Help text, linked with aria-describedby. |
| `error` | `ReactNode` |  | Error message. Marks the field invalid and nudges it once when it appears. |
| `invalid` | `boolean` | `false` | Invalid state without a message. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Control height from the size tokens. |
| `value` | `string` |  | Controlled value. Pair with onValueChange. |
| `defaultValue` | `string` | `""` | Initial value when uncontrolled. |
| `onValueChange` | `(value: string) => void` |  | Called with the new value on every change, Suggest one included. |
| `revealed` | `boolean` |  | Controlled visibility: true shows the password as text. |
| `defaultRevealed` | `boolean` | `false` | Initial visibility when uncontrolled. |
| `onRevealedChange` | `(revealed: boolean) => void` |  | Called when the toggle, Suggest one or a form submit changes the visibility. |
| `rules` | `boolean \| PasswordRule[]` | `false` | The live rule list: true for the default four rules at minLength, or your own { id, label, test } rows. |
| `createPasswordRules: labels` | `{ length?, case?, number?, symbol?: string }` |  | The words for the four default rules when you build them yourself. For rules={true} give them in messages.rules. |
| `minLength` | `number` | `12` | Characters the default rules and the score ask for. Not passed to the input, so the field never blocks a submit. |
| `strength` | `boolean` | `false` | Draws the four-step meter with the level word and a next step. |
| `context` | `string[]` | `[]` | Words the password should not hold, such as the person's name or the site's; each costs a strength step. |
| `score` | `(value, { minLength, context }) => StrengthResult` | `estimateStrength` | Another checker in place of estimateStrength, such as one with a real dictionary. |
| `onStrengthChange` | `({ level, word, met, total }) => void` |  | Called when the level or the rules met change; use it to gate a Save button. |
| `suggest` | `boolean \| (() => string)` | `false` | Adds Suggest one: true fills four words and a number from crypto.getRandomValues, or pass your own generator. |
| `messages` | `Partial<PasswordFieldMessages>` |  | Every string the field writes: toggle and copy names, level words, hints, the status line, and rules, the labels of the default rules. |
| `autoComplete` | `string` |  | Defaults to new-password when strength or suggest is on, otherwise current-password. Rules alone do not change it. |
| `inputRef` | `Ref<HTMLInputElement>` |  | Ref to the input element. |
| `container` | `HTMLElement \| ref` |  | Mount point of the show and copy buttons' tooltips, to inherit a themed subtree. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders the root as another element. |
| `className` | `string` |  | Merged last onto the root element. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element, not the input. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves through Suggest one, the input, Copy (while shown) and the show toggle; a disabled field is skipped. |
| Enter, Space | On the toggle, shows or hides the password; on Suggest one, fills a new password and keeps focus on the button. |
| Click on the label | Moves focus to the input. |

## Accessibility

- The label is a real label element tied to the input; the toggle is a button named Show password whose aria-pressed says whether the password shows, as Base UI advises; its tooltip reads Show password or Hide password.
- The rule list is in the input's aria-describedby and each rule ends in a hidden met or not met.
- The meter is a Base UI Meter named Password strength; aria-valuetext gives the level and the next step.
- A polite status gives the level and rules met 700 ms after typing stops, never on each key, and says when Suggest one filled the field, or that no suggestion fits its maxLength.
- Submitting the form hides the password again; the input turns autocomplete off while it shows.
- On a right-to-left page a shown password still reads in the order it was typed, and stands under its label there; an empty or hidden field keeps the direction of the page.
- Touch devices get a 44 px minimum hit area on the input, the toggle and Copy, and the text stops before them.
- The strength hint names a pattern to avoid, never the characters it found, so nothing of a hidden password is shown or read aloud.

## Motion

The eye icons trade places with the icon-swap recipe; rules tick with check-draw; the segments fill left to right over --merino-dur-base, each half of --merino-dur-fast after the last, and empty right to left; the level word changes with text-swap and the hint's number rolls with number-tick; a suggested value fades in; error-nudge shakes the field once when an error appears. With reduced motion (the nearest data-motion switch, or the system setting without one) there is no stagger, nudge or blur: checks and segments fade, digits change at once and a new error only shows its message.

## Responsive

Fills the width of its container. The rule list shows two columns when the field is 360 px or wider and one below.

## Notes for AI

- Sign in: <PasswordField label="Password" />. New password: add rules, strength and suggest.
- Gate Save with onStrengthChange (met === total, or level >= 3); the field never blocks a submit itself.
- Clear error when the person edits, so the next refused save nudges again.
- Rules say what is required; the meter says how hard it is to guess. Length counts most in estimateStrength.
- Pass context with the person's name or email name so passwords holding them score lower.
- Translate every built-in string with messages; its rules key names the default rules, as the labels of createPasswordRules do.

## Related

Links to read next; none of them is installed with this item.

- [Text field](https://merino-ui.com/text-field/markdown) (`text-field`)
- [Async button](https://merino-ui.com/async-button/markdown) (`async-button`)
- [Copy button](https://merino-ui.com/copy-button/markdown) (`copy-button`)

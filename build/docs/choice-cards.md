# Choice cards

> A radio or checkbox group drawn as cards, each with a title, a hint and an optional price.

Item `choice-cards`, kind component, category `forms`, free (MIT).

## When to use

- Choosing one plan, delivery method or setup from a few options that each need a line of explanation.
- Picking add-ons where each has a price.

## When not to use

- A long list of plain options; use the radio group or checkbox group.
- Switching a setting on or off; use a switch.

## Install

```sh
npx shadcn@latest add @merino-ui/choice-cards
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/choice-cards.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { ChoiceCard, ChoiceCards } from "@/components/merino-ui/choice-cards";

export function PlanPicker() {
  return (
    <ChoiceCards legend="Plan" defaultValue="team">
      <ChoiceCard value="solo" title="Solo" hint="One person." price="€9 / month" />
      <ChoiceCard value="team" title="Team" hint="Up to ten people." price="€29 / month" />
    </ChoiceCards>
  );
}
```

## Examples

### Plan picker

Radio cards with a hint and price, controlled by the parent.

```tsx
"use client";

import { useState } from "react";
import { ChoiceCard, ChoiceCards } from "@/components/merino-ui/choice-cards";

export function Example() {
  const [plan, setPlan] = useState("team");
  return (
    <div className="grid max-w-xl gap-3">
      <ChoiceCards legend="Plan" value={plan} onValueChange={setPlan} columns={2}>
        <ChoiceCard value="solo" title="Solo" hint="One person." price="€9 / month" />
        <ChoiceCard value="team" title="Team" hint="Up to ten people." price="€29 / month" />
      </ChoiceCards>
      <p className="text-ui-sm text-fg-muted">You chose {plan === "solo" ? "Solo" : "Team"}.</p>
    </div>
  );
}
```

### Add-ons

Checkbox cards; an empty selection shows the error.

```tsx
"use client";

import { useState } from "react";
import { ChoiceCard, ChoiceCards } from "@/components/merino-ui/choice-cards";

export function Example() {
  const [addOns, setAddOns] = useState<string[]>([]);
  return (
    <div className="max-w-xl">
      <ChoiceCards
        type="checkbox"
        legend="Add-ons"
        value={addOns}
        onValueChange={setAddOns}
        error={addOns.length === 0 ? "Pick at least one." : undefined}
        columns={2}
      >
        <ChoiceCard value="backup" title="Backups" hint="Daily, kept for 30 days." price="€5" />
        <ChoiceCard value="sso" title="Single sign-on" hint="Okta, Entra and Google." price="€12" />
      </ChoiceCards>
    </div>
  );
}
```

### Required in a form

name submits the choice; sending with none shows the error.

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/merino-ui/button";
import { ChoiceCard, ChoiceCards } from "@/components/merino-ui/choice-cards";

export function Example() {
  const [error, setError] = useState<string>();
  const [placed, setPlaced] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("delivery");
    const delivery = typeof value === "string" ? value : "";
    setError(delivery ? undefined : "Choose how to get your order.");
    setPlaced(delivery ? `Order placed: ${delivery}.` : "");
  }

  const forget = () => setError(undefined);

  return (
    <form onSubmit={onSubmit} className="grid w-full max-w-md justify-items-start gap-4">
      <ChoiceCards
        legend="Delivery"
        name="delivery"
        error={error}
        onValueChange={forget}
        className="w-full"
      >
        <ChoiceCard value="pickup" title="Pick up" hint="Ready tomorrow from 10." />
        <ChoiceCard value="courier" title="Courier" hint="In two working days." price="€6" />
      </ChoiceCards>
      <Button type="submit" variant="primary">
        Place order
      </Button>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {placed}
      </p>
    </form>
  );
}
```

### Saves on choice

The choice shows at once while a pretend server saves it.

```tsx
"use client";

import { useRef, useState } from "react";
import { ChoiceCard, ChoiceCards } from "@/components/merino-ui/choice-cards";

export function Example() {
  const [choice, setChoice] = useState("weekly");
  const [saving, setSaving] = useState(false);
  const latest = useRef(0);

  async function choose(next: string) {
    const request = ++latest.current;
    setChoice(next);
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    // A newer choice is still on its way, so this answer no longer says anything.
    if (request === latest.current) setSaving(false);
  }

  return (
    <div className="grid w-full max-w-md gap-3">
      <ChoiceCards
        legend="Email summary"
        value={choice}
        onValueChange={(next) => void choose(next)}
      >
        <ChoiceCard value="daily" title="Daily" hint="Every morning at 8." />
        <ChoiceCard value="weekly" title="Weekly" hint="On Monday mornings." />
      </ChoiceCards>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {saving ? "Saving your choice." : "Your choice is saved."}
      </p>
    </div>
  );
}
```

### Three in a row

Three columns from the sm breakpoint, with one option that is no longer sold.

```tsx
import { ChoiceCard, ChoiceCards } from "@/components/merino-ui/choice-cards";

export function Example() {
  return (
    <ChoiceCards legend="Plan" defaultValue="team" columns={3} className="w-full max-w-2xl">
      <ChoiceCard value="solo" title="Solo" hint="One person." price="€9 / month" />
      <ChoiceCard value="team" title="Team" hint="Up to ten people." price="€29 / month" />
      <ChoiceCard value="legacy" title="Legacy" hint="No longer sold." disabled />
    </ChoiceCards>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `type` | `"radio" \| "checkbox"` | `"radio"` | One card chosen, or any number. |
| `legend` | `ReactNode` |  | Visible name of the group. Without one, pass aria-label. |
| `description` | `ReactNode` |  | Help text under the legend, linked with aria-describedby. |
| `error` | `ReactNode` |  | Error message such as "Pick at least one.". Marks the group invalid and links the message. |
| `invalid` | `boolean` |  | Invalid state without a message. |
| `columns` | `1 \| 2 \| 3` | `1` | Cards per row from the sm breakpoint up; one column below. |
| `disabled` | `boolean` | `false` | Disables every card. |
| `value` | `string \| string[]` |  | Controlled value: a string for radio cards, a list for checkbox cards. |
| `defaultValue` | `string \| string[]` |  | Initial value when uncontrolled. |
| `onValueChange` | `(value: string \| string[]) => void` |  | Called with the chosen value, or the list of values for checkbox cards. |
| `ChoiceCard value` | `string` |  | Required. The value the card submits and selects. |
| `ChoiceCard title` | `ReactNode` |  | Required. Names the card for assistive technology. |
| `ChoiceCard hint` | `ReactNode` |  | A line that says what the option means. |
| `ChoiceCard price` | `ReactNode` |  | An amount at the end of the title row, such as "€29 / month". |
| `ChoiceCard disabled` | `boolean` | `false` | Turns the card off. |
| `render` | `ReactElement \| ((props, state) => ReactElement)` |  | Renders the root as another element, keeping its hooks. |
| `className` | `string` |  | Merged last onto the root element, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Radio cards are one tab stop, on the chosen card or the first; checkbox cards each take a tab stop. |
| ArrowUp, ArrowDown, ArrowLeft, ArrowRight | Radio cards: moves the choice to the neighbour. |
| Space | Checkbox cards: toggles the focused card. |

## Accessibility

- Radio cards are a radio group and checkbox cards a group of checkboxes, each named by its legend.
- The title names a card; the hint and the price describe it.
- The mark inside the card is decorative; the state is on the card itself.
- The error is linked to the group with aria-describedby.
- Touch devices get a 44 px minimum height.

## Motion

Border and fill change over the fast duration token and the mark fades in. Cards press down by the press scale. With reduced motion the changes are short and nothing scales.

## Responsive

One column on a phone; columns applies from the sm breakpoint up.

## Notes for AI

- Put ChoiceCard directly in ChoiceCards.
- Use type="checkbox" with a string[] value for several choices.
- Keep titles short; put the explanation in hint and the cost in price.
- For plain options without explanation, use the radio group.

## Related

Links to read next; none of them is installed with this item.

- [Radio group](https://merino-ui.com/radio-group/markdown) (`radio-group`)
- [Checkbox](https://merino-ui.com/checkbox/markdown) (`checkbox`)
- [Field](https://merino-ui.com/field/markdown) (`field`)

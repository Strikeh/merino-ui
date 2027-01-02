# Credit card

> A payment card's face with the company, contactless waves, number, holder, expiry date and network mark. Six looks, two-tone bands, a masked number and one width that keeps the proportions.

Item `credit-card`, kind component, category `data-display`, free (MIT).

## When to use

- Showing which payment card someone saved, was issued or is about to pay with.
- A preview that fills in while someone types their card details.

## When not to use

- Asking for card details; use text fields, or the form of your payment provider.
- A long list of payment methods; use a list item with the last four digits.
- A box for other content; use a card.

## Install

```sh
npx shadcn@latest add @merino-ui/credit-card
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/credit-card.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { CreditCard } from "@/components/merino-ui/credit-card";

export function SavedCard({ lastFour, name }: { lastFour: string; name: string }) {
  return (
    <CreditCard
      variant="gradient"
      hue="iris"
      company="Larkmoor"
      number={lastFour}
      holder={name}
      expires="08/29"
    />
  );
}
```

## Examples

### Looks

Brand and soft take the accent, or the hue you give one card. Gradient mixes the accent with soft colours; light and dark stay neutral.

```tsx
import { CreditCard } from "@/components/merino-ui/credit-card";

export function Example() {
  return (
    <div className="flex flex-wrap justify-center gap-6">
      <CreditCard
        hue="iris"
        company="Larkmoor"
        number="5210 4478 9036 4821"
        holder="Noor Vermeer"
        expires="08/29"
      />
      <CreditCard
        variant="soft"
        hue="iris"
        company="Fernlight"
        number="5210 4478 9036 4821"
        holder="Noor Vermeer"
        expires="08/29"
        mark="petals"
      />
      <CreditCard
        variant="gradient"
        hue="iris"
        company="Quillby"
        number="5210 4478 9036 4821"
        holder="Noor Vermeer"
        expires="08/29"
        mark="hills"
      />
      <CreditCard
        variant="light"
        company="Ostervale"
        number="5210 4478 9036 4821"
        holder="Noor Vermeer"
        expires="08/29"
      />
      <CreditCard
        variant="dark"
        company="Nimbrel"
        number="5210 4478 9036 4821"
        holder="Noor Vermeer"
        expires="08/29"
        mark="petals"
      />
    </div>
  );
}
```

### Two-tone

A band in a second colour runs along the bottom or down the side.

```tsx
import { CreditCard } from "@/components/merino-ui/credit-card";

const looks = [
  { variant: "soft", hue: "cobalt", company: "Larkmoor", mark: "orbit" },
  { variant: "gradient", hue: "rose", company: "Quillby", mark: "petals" },
  { variant: "light", company: "Ostervale", mark: "hills" },
] as const;

export function Example() {
  return (
    <div className="flex flex-wrap justify-center gap-6">
      {(["bottom", "side"] as const).flatMap((band) =>
        looks.map((look) => (
          <CreditCard
            key={`${band} ${look.company}`}
            {...look}
            band={band}
            width={300}
            number="4821"
            holder="Noor Vermeer"
            expires="08/29"
          />
        )),
      )}
    </div>
  );
}
```

### Glass over colour

The glass look blurs and calms what lies behind it, so the words stay readable on any picture.

```tsx
import { CreditCard } from "@/components/merino-ui/credit-card";

export function Example() {
  return (
    <div className="relative isolate flex w-full max-w-3xl flex-wrap justify-center gap-6 overflow-hidden rounded-card bg-linear-to-r from-(--merino-info-300) via-(--merino-danger-200) to-(--merino-warning-300) p-6 sm:p-10">
      <span className="absolute start-[12%] top-[8%] -z-10 size-40 rounded-full bg-(--merino-warning-200)" />
      <span className="absolute end-[16%] bottom-[4%] -z-10 size-52 rounded-full bg-(--merino-info-200)" />
      <CreditCard
        variant="glass"
        width={300}
        company="Fernlight"
        number="5210 4478 9036 4821"
        holder="Noor Vermeer"
        expires="08/29"
      />
      <CreditCard
        variant="glass"
        band="bottom"
        width={300}
        company="Quillby"
        number="4821"
        holder="Noor Vermeer"
        expires="08/29"
        mark="petals"
      />
    </div>
  );
}
```

### Sizes

Set only the width: the height and every word follow in proportion.

```tsx
import { CreditCard } from "@/components/merino-ui/credit-card";

export function Example() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-6">
      {[240, 300, 380].map((width) => (
        <CreditCard
          key={width}
          width={width}
          hue="jade"
          company="Fernlight"
          number="4821"
          holder="Noor Vermeer"
          expires="08/29"
          mark="hills"
        />
      ))}
    </div>
  );
}
```

### Show and hide the number

Masked shows dots for all but the last four digits and keeps the others out of the page.

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/merino-ui/button";
import { CreditCard } from "@/components/merino-ui/credit-card";

export function Example() {
  const [shown, setShown] = useState(false);
  return (
    <div className="grid w-full justify-items-center gap-4">
      <CreditCard
        variant="dark"
        company="Nimbrel"
        number="5210 4478 9036 4821"
        masked={!shown}
        holder="Noor Vermeer"
        expires="08/29"
      />
      <Button onClick={() => setShown((now) => !now)}>
        {shown ? "Hide number" : "Show number"}
      </Button>
    </div>
  );
}
```

### Fills in while you type

The card repeats the fields beside it, so it is hidden from screen readers here.

Also needs `text-field`: `npx shadcn@latest add @merino-ui/text-field`.

```tsx
"use client";

import { useState } from "react";
import { TextField } from "@/components/merino-ui/text-field";
import { CreditCard } from "@/components/merino-ui/credit-card";

export function Example() {
  const [number, setNumber] = useState("5210 4478");
  const [holder, setHolder] = useState("Noor Vermeer");
  const [expires, setExpires] = useState("");
  return (
    <div className="flex w-full max-w-2xl flex-wrap items-center justify-center gap-8">
      {/* The fields already say all of this, so the picture stays silent. */}
      <div aria-hidden="true" className="flex w-80 max-w-full">
        <CreditCard
          variant="gradient"
          hue="heather"
          company="Quillby"
          number={number.replace(/\D/g, "").padEnd(16, "•")}
          holder={holder || "Name on card"}
          expires={expires || "MM/YY"}
          mark="petals"
        />
      </div>
      <div className="grid min-w-60 flex-1 gap-4">
        <TextField
          label="Card number"
          inputMode="numeric"
          autoComplete="cc-number"
          maxLength={19}
          value={number}
          onValueChange={setNumber}
        />
        <TextField
          label="Name on card"
          autoComplete="cc-name"
          value={holder}
          onValueChange={setHolder}
        />
        <TextField
          label="Expiry date"
          placeholder="MM/YY"
          autoComplete="cc-exp"
          maxLength={5}
          value={expires}
          onValueChange={setExpires}
        />
      </div>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `"brand" \| "soft" \| "dark" \| "light" \| "gradient" \| "glass"` | `"brand"` | The face. Brand, soft and gradient take the accent; glass lets what lies behind it through and follows the theme. |
| `band` | `"none" \| "bottom" \| "side"` | `"none"` | A second tone over the lower part, or over the end side. |
| `hue` | `"azure" \| "glacier" \| "cobalt" \| "iris" \| "heather" \| "rose" \| "ember" \| "meadow" \| "jade"` |  | A colour from the accent presets for this card alone. It sets data-accent; left out, the card takes the page's accent. |
| `width` | `number` | `340` | Width in px. The height follows, and a narrower column shrinks the card. For a width in other units pass a class such as w-full. |
| `company` | `ReactNode` |  | Who issued the card: a name, or a logo. It names the card for screen readers. |
| `number` | `string` |  | The card number, with or without spaces. Four digits or fewer are its last ones, and the rest shows as dots. A • stands for a digit you do not have. |
| `masked` | `boolean` | `false` | Shows dots for all but the last four digits, and keeps the others out of the page. |
| `holder` | `string` |  | The name on the card. A name too long for the card ends in dots. |
| `expires` | `string` |  | The expiry date as printed, such as 08/29. |
| `contactless` | `boolean` | `true` | Shows the contactless waves, and the rings that spread from them. |
| `mark` | `"orbit" \| "petals" \| "hills" \| "none"` | `"orbit"` | A drawn stand-in for the network's logo. It belongs to no real network. |
| `network` | `ReactNode` |  | The network's own logo, which takes the mark's place. Give it a text alternative. |
| `labels` | `Partial<CreditCardLabels>` |  | Every word the card adds for screen readers: card, number, numberEndingIn, holder, expires and contactless. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Draws the card as another element, such as a link. It then takes its name from its content. |
| `className` | `string` |  | Merged last, so a bg-* class recolours the face and a w-* class sets the width. |
| `style` | `CSSProperties` |  | Applied to the root. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop, pointing at the root. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- The card is role=group, named by the company, or by labels.card without one.
- The number is role=img and read digit by digit; masked, it reads as Card number ending in and the last four.
- Holder and expiry date carry their label as text only screen readers get.
- The drawn mark is decoration and hidden; a logo passed as network needs its own text alternative.
- Words keep at least 4.5:1 on every look, band and accent, in light and dark, and on glass over any background.
- Not focusable; draw it as a link or button with render when it is an action.

## Motion

None.

## Responsive

The width is in px up to the width of its column, and the height, words and spacing follow it. In a right-to-left page the card mirrors; the number and the date keep their order.

## Notes for AI

- Pass only the last four digits when that is all you have; the rest shows as dots.
- Never put a full card number in a page that only needs to show which card it is; masked hides digits you already hold.
- Use network for a real network's logo, under that network's own rules; mark is a stand-in.
- Below about 240 px the words get too small to read; leave out the number and holder there.
- For a preview beside its form, set aria-hidden on a wrapper and pad the number with •.
- Set the width, never the height.

## Related

Links to read next; none of them is installed with this item.

- [Card](https://merino-ui.com/card/markdown) (`card`)
- [Choice cards](https://merino-ui.com/choice-cards/markdown) (`choice-cards`)
- [Description list](https://merino-ui.com/description-list/markdown) (`description-list`)

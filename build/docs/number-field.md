# Number field

> A number input with minus and plus buttons, an optional unit after the value, min, max and step, built on Base UI Number Field.

Item `number-field`, kind component, category `forms`, free (MIT).

## When to use

- A count or amount a person nudges by a step: seats, quantity, nights.
- A number with a unit that reads as part of the value, such as 12 seats.

## When not to use

- A value picked from a wide range by feel; use a slider.
- A number with no arithmetic, such as a phone or card number; use the text field.

## Install

```sh
npx shadcn@latest add @merino-ui/number-field
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/number-field.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { NumberField } from "@/components/merino-ui/number-field";

export function SeatPicker() {
  return <NumberField label="Seats" defaultValue={12} min={1} max={50} unit="seats" />;
}
```

## Examples

### Sizes

Small for dense rows and filters, large where the field is the main thing to do.

```tsx
import { NumberField } from "@/components/merino-ui/number-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <NumberField label="Small" size="sm" defaultValue={3} />
      <NumberField label="Medium" size="md" defaultValue={3} />
      <NumberField label="Large" size="lg" defaultValue={3} />
    </div>
  );
}
```

### Unit and step

A unit after the value and a step larger than one.

```tsx
import { NumberField } from "@/components/merino-ui/number-field";

export function Example() {
  return (
    <div className="grid max-w-sm gap-5">
      <NumberField label="Seats" defaultValue={12} min={1} max={50} unit="seats" />
      <NumberField
        label="Order quantity"
        defaultValue={24}
        min={12}
        step={12}
        unit="bottles"
        description="Sold by the case of 12."
      />
    </div>
  );
}
```

### Currency

A controlled value with Intl currency formatting; null is the empty field.

```tsx
"use client";

import { useState } from "react";
import { NumberField } from "@/components/merino-ui/number-field";

export function Example() {
  const [price, setPrice] = useState<number | null>(19.5);
  return (
    <div className="grid max-w-sm gap-3">
      <NumberField
        label="Monthly price"
        value={price}
        onValueChange={setPrice}
        min={0}
        step={0.5}
        format={{ style: "currency", currency: "EUR" }}
        error={price === null ? "Enter a price." : undefined}
      />
      <p className="text-ui-sm text-fg-muted">
        {price === null ? "No price set" : `${price.toFixed(2)} per month`}
      </p>
    </div>
  );
}
```

### In a table row

A small stepper per row, with its label kept for screen readers.

Also needs `table`: `npx shadcn@latest add @merino-ui/table`.

```tsx
"use client";

import { useState } from "react";
import * as Cart from "@/components/merino-ui/table";
import { NumberField } from "@/components/merino-ui/number-field";

const products = [
  { id: "mug", name: "Mug", price: 12 },
  { id: "tote", name: "Tote bag", price: 18 },
];

export function Example() {
  const [quantities, setQuantities] = useState<Record<string, number>>({ mug: 2, tote: 1 });
  return (
    <div className="w-full max-w-md">
      <Cart.Table aria-label="Cart">
        <Cart.TableHeader>
          <Cart.TableRow>
            <Cart.TableHead>Product</Cart.TableHead>
            <Cart.TableHead>Quantity</Cart.TableHead>
            <Cart.TableHead align="end">Total</Cart.TableHead>
          </Cart.TableRow>
        </Cart.TableHeader>
        <Cart.TableBody>
          {products.map(({ id, name, price }) => (
            <Cart.TableRow key={id}>
              <Cart.TableCell>{name}</Cart.TableCell>
              <Cart.TableCell>
                <NumberField
                  size="sm"
                  label={`Quantity of ${name}`}
                  value={quantities[id] ?? 0}
                  onValueChange={(next) => setQuantities({ ...quantities, [id]: next ?? 0 })}
                  min={0}
                  max={99}
                  className="w-28 pointer-coarse:w-30 *:data-[slot=number-field-label]:sr-only"
                />
              </Cart.TableCell>
              <Cart.TableCell numeric>€{price * (quantities[id] ?? 0)}</Cart.TableCell>
            </Cart.TableRow>
          ))}
        </Cart.TableBody>
      </Cart.Table>
    </div>
  );
}
```

### Percentage

A percent format, the price it gives and a limit the error explains.

```tsx
"use client";

import { useState } from "react";
import { NumberField } from "@/components/merino-ui/number-field";

export function Example() {
  const [discount, setDiscount] = useState<number | null>(0.15);
  return (
    <div className="w-full max-w-sm">
      <NumberField
        label="Discount"
        value={discount}
        onValueChange={setDiscount}
        min={0}
        max={1}
        step={0.05}
        format={{ style: "percent", maximumFractionDigits: 0 }}
        description={`A €200 order costs €${(200 * (1 - (discount ?? 0))).toFixed(2)}.`}
        error={(discount ?? 0) > 0.3 ? "Over 30% needs a manager's approval." : undefined}
      />
    </div>
  );
}
```

### Locked

A disabled field keeps its number, and the description says who set it.

```tsx
import { NumberField } from "@/components/merino-ui/number-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <NumberField label="Rooms" defaultValue={2} disabled description="Set by the building." />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Required. Visible label that names the input. |
| `description` | `ReactNode` |  | Help text, linked with aria-describedby. |
| `error` | `ReactNode` |  | Error message. Marks the field invalid and links the message. |
| `invalid` | `boolean` |  | Invalid state without a message. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Control height. |
| `unit` | `ReactNode` |  | Text after the value, such as "seats"; read with the value. |
| `min` | `number` |  | Lowest value; the minus button disables there. |
| `max` | `number` |  | Highest value; the plus button disables there. |
| `step` | `number \| "any"` | `1` | Amount of one press of a button or an arrow key. |
| `smallStep` | `number` | `0.1` | Amount while Alt is held. |
| `largeStep` | `number` | `10` | Amount while Shift is held. |
| `format` | `Intl.NumberFormatOptions` |  | How the value is written, such as a currency. |
| `decrementLabel` | `string` | `"Decrease"` | Name of the minus button. |
| `incrementLabel` | `string` | `"Increase"` | Name of the plus button. |
| `value` | `number \| null` |  | Controlled value; null is empty. Pair with onValueChange. |
| `defaultValue` | `number` |  | Initial value when uncontrolled. |
| `onValueChange` | `(value: number \| null) => void` |  | Called with the new number, or null when the field is emptied. |
| `inputRef` | `Ref<HTMLInputElement>` |  | Ref to the input element. |
| `render` | `ReactElement \| ((props, state) => ReactElement)` |  | Renders the root as another element, keeping its hooks. |
| `className` | `string` |  | Merged last onto the root element, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| ArrowUp, ArrowDown | Raises or lowers the value by step. |
| Shift + ArrowUp, Shift + ArrowDown | Moves by the large step. |
| Home, End | Sets the lowest or highest allowed value, when min or max is given. |
| Tab | Moves focus to the input; the buttons are pointer targets and are not tab stops. |

## Accessibility

- The input is a Base UI spin button named by the label; min, max and the value reach assistive technology.
- The unit is linked to the input with aria-describedby, with the description and error.
- The plus and minus buttons have names and are not tab stops, as the arrow keys do the same.
- Touch devices get a 44 px minimum hit area on the buttons.

## Motion

Hover and press colours fade over the fast duration token. Nothing else moves; with reduced motion the fades are short. When a field that was fine is found wrong after the first render, the control nudges once, as the error-nudge recipe does; never while typing, and with reduced motion only the message appears.

## Responsive

Fills the width of its container and narrows with it; the number sits between the buttons. On a touch screen the two buttons take 44 px each, so leave about 120 px for them and two digits, and more for a longer number or a unit.

## Notes for AI

- Always pass label.
- Set min and max so the buttons disable at the ends.
- value is number | null: null means the person cleared the field.
- Pass unit as plain text; it is read after the value.

## Related

Links to read next; none of them is installed with this item.

- [Text field](https://merino-ui.com/text-field/markdown) (`text-field`)
- [Slider](https://merino-ui.com/slider/markdown) (`slider`)
- `number-scrubber`

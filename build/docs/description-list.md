# Description list

> Label and value pairs, such as the facts of an invoice, in one or two columns, as a dl.

Item `description-list`, kind component, category `data-display`, free (MIT).

## When to use

- The facts of one record, such as an invoice's client, amount and due date.
- A read-only summary beside or above a form.

## When not to use

- Many records with the same fields; use a table.
- Values a person edits in place; use fields or inline edit.

## Install

```sh
npx shadcn@latest add @merino-ui/description-list
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/description-list.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { DescriptionItem, DescriptionList } from "@/components/merino-ui/description-list";

export function InvoiceFacts() {
  return (
    <DescriptionList>
      <DescriptionItem label="Client">Acme Studio</DescriptionItem>
      <DescriptionItem label="Due">23 Dec 2026</DescriptionItem>
    </DescriptionList>
  );
}
```

## Examples

### Profile in two columns

Stacked pairs with hairlines, two to a row from 768 px up.

```tsx
import { DescriptionItem, DescriptionList } from "@/components/merino-ui/description-list";

export function Example() {
  return (
    <DescriptionList layout="stacked" columns={2} dividers className="max-w-2xl">
      <DescriptionItem label="Full name">Tom De Smet</DescriptionItem>
      <DescriptionItem label="Role">Member</DescriptionItem>
      <DescriptionItem label="Email">tom@studio.be</DescriptionItem>
      <DescriptionItem label="Joined">4 March 2025</DescriptionItem>
      <DescriptionItem label="Time zone">Brussels (UTC+1)</DescriptionItem>
      <DescriptionItem label="Two-step sign-in">On, with an authenticator app</DescriptionItem>
    </DescriptionList>
  );
}
```

### Links and long values

A value can hold a link or a paragraph; long words wrap.

```tsx
import { DescriptionItem, DescriptionList } from "@/components/merino-ui/description-list";

export function Example() {
  return (
    <DescriptionList dividers className="max-w-xl">
      <DescriptionItem label="Invoice">INV-0142</DescriptionItem>
      <DescriptionItem label="Attachment">
        <a
          href="#invoice-pdf"
          className="text-accent-text underline underline-offset-4 pointer-coarse:inline-block pointer-coarse:relative pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:inset-y-[min(0px,(100%_-_var(--merino-hit-min))/2)]"
        >
          INV-0142.pdf
        </a>
      </DescriptionItem>
      <DescriptionItem label="Notes">
        Split across two payments at the client&apos;s request. The second is due on 23 January
        2027.
      </DescriptionItem>
    </DescriptionList>
  );
}
```

### In a card

The facts of a subscription under a card title and its action.

Also needs `card`: `npx shadcn@latest add @merino-ui/card`.

```tsx
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/merino-ui/card";
import { DescriptionItem, DescriptionList } from "@/components/merino-ui/description-list";

export function Example() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Subscription</CardTitle>
        <CardAction>
          <a
            href="#plan"
            className="text-ui-sm text-accent-text underline underline-offset-4 pointer-coarse:-my-3.5 pointer-coarse:inline-flex pointer-coarse:min-h-(--merino-hit-min) pointer-coarse:items-center"
          >
            Change plan
          </a>
        </CardAction>
      </CardHeader>
      <CardContent>
        <DescriptionList>
          <DescriptionItem label="Plan">Team, 10 seats</DescriptionItem>
          <DescriptionItem label="Renews">1 January, €120</DescriptionItem>
          <DescriptionItem label="Paid with">Card ending in 4242</DescriptionItem>
        </DescriptionList>
      </CardContent>
    </Card>
  );
}
```

### While loading

Labels show at once and each value holds its place with a skeleton.

Also needs `skeleton`: `npx shadcn@latest add @merino-ui/skeleton`.

```tsx
"use client";

import { useState } from "react";
import { Skeleton } from "@/components/merino-ui/skeleton";
import { DescriptionItem, DescriptionList } from "@/components/merino-ui/description-list";

const facts = [
  { label: "Client", value: "Acme Studio", width: "w-28" },
  { label: "Amount", value: "€4,820.00", width: "w-20" },
  { label: "Due", value: "23 January 2027", width: "w-32" },
];

export function Example() {
  const [waiting, setWaiting] = useState(true);
  return (
    <div className="grid w-full max-w-md gap-4">
      {/* The labels are known before the data, so only the values are placeholders. */}
      <DescriptionList aria-busy={waiting}>
        {facts.map((fact) => (
          <DescriptionItem key={fact.label} label={fact.label}>
            {waiting ? (
              <>
                <Skeleton shape="text" className={`my-1 ${fact.width}`} />
                <span className="sr-only">Loading</span>
              </>
            ) : (
              fact.value
            )}
          </DescriptionItem>
        ))}
      </DescriptionList>
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setWaiting((value) => !value)}
      >
        {waiting ? "Finish loading" : "Load again"}
      </button>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `layout` | `"inline" \| "stacked"` | `"inline"` | Inline puts each label beside its value from 640 px up; stacked puts it above. |
| `columns` | `1 \| 2` | `1` | Two places the pairs in two columns from 768 px up. |
| `dividers` | `boolean` | `false` | Draws a hairline under each pair. |
| `DescriptionItem label` | `ReactNode` |  | Required. The term, rendered as a dt. |
| `DescriptionItem children` | `ReactNode` |  | Required. The value, rendered as a dd. |
| `render` | `ReactElement \| ((props, state) => ReactElement)` |  | Renders the root as another element, keeping its hooks. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root dl. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root dl. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Renders a dl with a div per pair, a dt for the label and a dd for the value, so screen readers announce terms and definitions.
- It adds no tab stops; links inside values keep their own.

## Motion

None.

## Responsive

Below 640 px every label sits above its value; inline layout puts them side by side from 640 px, and two columns start at 768 px.

## Notes for AI

- Fill it only with DescriptionItem, so every child of the dl is a pair.
- Keep labels short nouns, such as Due or Amount, and put the unit or currency in the value.

## Related

Links to read next; none of them is installed with this item.

- [Card](https://merino-ui.com/card/markdown) (`card`)
- [Table](https://merino-ui.com/table/markdown) (`table`)
- [List](https://merino-ui.com/list/markdown) (`list`)

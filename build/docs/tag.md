# Tag

> A label for a topic, person or filter, with an optional colour dot and a remove button named for it.

Item `tag` · component · category `data-display` · free (MIT)

## When to use

- Labels on a record, such as a project's topics or a contact's groups.
- Active filters a person can remove one by one.

## When not to use

- A status that a person cannot remove; use a badge.
- Typing new values into a field; use the multi-select's creatable option.

## Install

```sh
npx shadcn@latest add @merino-ui/tag
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/tag.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Tag } from "@/components/merino-ui/tag";

export function LabelTag({ name, onRemove }: { name: string; onRemove: () => void }) {
  return (
    <Tag dot tone="accent" onRemove={onRemove}>
      {name}
    </Tag>
  );
}
```

## Examples

### Active filters

Small tags that each remove one filter, in a labelled list.

```tsx
"use client";

import { useState } from "react";
import { Tag } from "@/components/merino-ui/tag";

const all = ["Status: overdue", "Client: Acme Studio", "Amount over €1,000"];

export function Example() {
  const [filters, setFilters] = useState(all);
  return (
    <div className="flex flex-col gap-3">
      <ul aria-label="Active filters" className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <li key={filter}>
            <Tag
              size="sm"
              onRemove={() => setFilters((current) => current.filter((f) => f !== filter))}
            >
              {filter}
            </Tag>
          </li>
        ))}
      </ul>
      {filters.length === 0 ? (
        <button
          type="button"
          className="w-fit text-ui-sm text-accent-text underline underline-offset-4 pointer-coarse:min-h-(--merino-hit-min)"
          onClick={() => setFilters(all)}
        >
          Show the filters again
        </button>
      ) : null}
    </div>
  );
}
```

### Tones

The dot carries the colour; the label always says the state.

```tsx
import { Tag } from "@/components/merino-ui/tag";

export function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      <Tag dot tone="neutral">
        Draft
      </Tag>
      <Tag dot tone="info">
        In review
      </Tag>
      <Tag dot tone="success">
        Approved
      </Tag>
      <Tag dot tone="warning">
        Waiting on client
      </Tag>
      <Tag dot tone="danger">
        Blocked
      </Tag>
    </div>
  );
}
```

### Addresses in a field

Enter adds a tag under the field; removing one returns focus to the input.

Also needs `text-field`: `npx shadcn@latest add @merino-ui/text-field`.

```tsx
"use client";

import { useRef, useState } from "react";
import { TextField } from "@/components/merino-ui/text-field";
import { Tag } from "@/components/merino-ui/tag";

export function Example() {
  const [emails, setEmails] = useState(["ana@studio.be", "tom@studio.be"]);
  const [address, setAddress] = useState("");
  const field = useRef<HTMLInputElement>(null);

  return (
    <form
      className="grid w-full max-w-sm gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const email = address.trim();
        if (email && !emails.includes(email)) setEmails([...emails, email]);
        setAddress("");
      }}
    >
      <TextField
        label="Send a copy to"
        description="Press Enter to add an address."
        type="email"
        value={address}
        onValueChange={setAddress}
        inputRef={field}
      />
      <ul aria-label="Recipients" className="flex flex-wrap gap-2">
        {emails.map((email) => (
          <li className="max-w-full" key={email}>
            <Tag
              onRemove={() => {
                setEmails(emails.filter((other) => other !== email));
                field.current?.focus();
              }}
            >
              {email}
            </Tag>
          </li>
        ))}
      </ul>
    </form>
  );
}
```

### Topics that link

render turns each tag into a link to its topic.

```tsx
import { Tag } from "@/components/merino-ui/tag";

const topics = ["Invoicing", "Expenses", "Payroll", "Tax returns"];

export function Example() {
  return (
    <article className="grid w-full max-w-sm gap-3">
      <h3 className="font-(--merino-weight-title) text-ui-base text-fg">
        Closing the books before the holidays
      </h3>
      <ul aria-label="Topics" className="flex flex-wrap gap-2">
        {topics.map((topic) => (
          <li key={topic}>
            <Tag
              render={<a href={`#${topic.toLowerCase().replace(" ", "-")}`} />}
              className="hover:border-border-strong hover:bg-surface-hover pointer-coarse:h-(--merino-hit-min)"
            >
              {topic}
            </Tag>
          </li>
        ))}
      </ul>
    </article>
  );
}
```

### Small and disabled

The small size, and a tag that cannot be removed now.

```tsx
"use client";

import { Tag } from "@/components/merino-ui/tag";

export function Example() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Tag size="sm">Invoice</Tag>
      <Tag size="sm">Recurring</Tag>
      <Tag size="sm" disabled onRemove={() => undefined}>
        Archived
      </Tag>
      <Tag disabled onRemove={() => undefined}>
        Locked label
      </Tag>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | The label. Plain text also names the remove button. |
| `tone` | `"neutral" \| "accent" \| "success" \| "warning" \| "danger" \| "info"` | `"neutral"` | Colour of the dot. |
| `dot` | `boolean` | `false` | Shows a dot in the tone's colour before the label. |
| `size` | `"sm" \| "md"` | `"md"` | 24 px or 28 px tall. |
| `onRemove` | `() => void` |  | Shows a remove button that calls this. |
| `removeLabel` | `string` |  | Name of the remove button; by default "Remove" and the label, such as "Remove Design". |
| `disabled` | `boolean` | `false` | Turns off the remove button and dims the label. |
| `render` | `ReactElement \| ((props, state) => ReactElement)` |  | Renders the root as another element, keeping its hooks. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves focus to the remove button; the tag itself is not a tab stop. |
| Enter, Space | Removes the tag. |

## Accessibility

- The remove button is a Base UI button named for the tag, such as Remove Design.
- The dot is hidden from assistive technology; the label carries the meaning.
- On touch screens the remove button's target grows to 44 px without changing the tag's size.

## Motion

Hover colours fade on the fast duration token. Adding and removing tags is the caller's list; the list-enter-leave recipe fits it. With reduced motion the colour change is instant where the tokens say so.

## Responsive

Width follows the label; a long label truncates at the container's width.

## Notes for AI

- After a removal, move focus to the next tag's remove button, the previous one, or the field that adds tags; the tag cannot do it because it is gone.
- Put tags in a ul with an aria-label when they belong together, such as Active filters.
- Pass removeLabel when the label is not plain text.

## Related

Links to read next; none of them is installed with this item.

- [Badge](https://merino-ui.com/badge/markdown) (`badge`)
- `multi-select`
- [Status dot](https://merino-ui.com/status-dot/markdown) (`status-dot`)

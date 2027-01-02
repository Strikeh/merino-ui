# Search field

> A search input with a search icon, a clear button and an optional key hint that focuses it from anywhere on the page.

Item `search-field`, kind component, category `forms`, free (MIT).

## When to use

- Filtering a list or table, or searching a page or a docs site.
- A search box that people reach by pressing a key.

## When not to use

- Picking one value from suggestions; use the combobox.
- A command launcher with actions; use the command menu.

## Install

```sh
npx shadcn@latest add @merino-ui/search-field
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/search-field.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `kbd`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { SearchField } from "@/components/merino-ui/search-field";

export function ProjectSearch({ onSearch }: { onSearch: (query: string) => void }) {
  return <SearchField label="Search projects" shortcut="/" onValueChange={onSearch} />;
}
```

## Examples

### Sizes

Small for dense rows and filters, large where the field is the main thing to do.

```tsx
import { SearchField } from "@/components/merino-ui/search-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <SearchField label="Small" size="sm" placeholder="Search projects" />
      <SearchField label="Medium" size="md" placeholder="Search projects" />
      <SearchField label="Large" size="lg" placeholder="Search projects" />
    </div>
  );
}
```

### Filter a list

A controlled value narrows a list as the person types.

```tsx
"use client";

import { useState } from "react";
import { SearchField } from "@/components/merino-ui/search-field";

const projects = ["Atlas redesign", "Billing migration", "Customer portal", "Docs overhaul"];

export function Example() {
  const [projectFilter, setProjectFilter] = useState("");
  const shown = projects.filter((name) => name.toLowerCase().includes(projectFilter.toLowerCase()));
  return (
    <div className="grid max-w-sm gap-3">
      <SearchField
        label="Filter projects"
        placeholder="Filter projects"
        value={projectFilter}
        onValueChange={setProjectFilter}
      />
      <ul aria-label="Projects" className="grid gap-1 text-ui-base text-fg">
        {shown.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
      {shown.length === 0 ? <p className="text-ui-sm text-fg-muted">No project matches.</p> : null}
    </div>
  );
}
```

### Slash to search

The shortcut prop shows a key hint and focuses the field from anywhere on the page.

```tsx
import { SearchField } from "@/components/merino-ui/search-field";

export function Example() {
  return (
    <div className="max-w-sm">
      <SearchField
        label="Search the docs"
        placeholder="Search the docs"
        shortcut="/"
        showLabel
        description="Press / anywhere on the page to jump here."
      />
    </div>
  );
}
```

### Search on submit

Enter or the button sends the query; clearing forgets it.

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/merino-ui/button";
import { SearchField } from "@/components/merino-ui/search-field";

export function Example() {
  const [entry, setEntry] = useState("");
  const [asked, setAsked] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    setAsked(entry.trim());
  }

  return (
    <div className="w-full grid max-w-md gap-3">
      <form role="search" onSubmit={onSubmit} className="flex items-center gap-2">
        <SearchField
          label="Search orders"
          placeholder="Order or name"
          value={entry}
          onValueChange={setEntry}
          onClear={() => setAsked("")}
          className="min-w-0 flex-1"
        />
        <Button type="submit">Search</Button>
      </form>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {asked ? `Showing orders for “${asked}”.` : "Press Enter or Search to look."}
      </p>
    </div>
  );
}
```

### While loading

A spinner stands in while a pretend server answers.

Also needs `spinner`: `npx shadcn@latest add @merino-ui/spinner`.

```tsx
"use client";

import { useEffect, useState } from "react";
import { Spinner } from "@/components/merino-ui/spinner";
import { SearchField } from "@/components/merino-ui/search-field";

const people = ["Ada Reyes", "Bram Peeters", "Chiara Rossi", "Dina Haddad"];

const find = (term: string) =>
  people.filter((name) => name.toLowerCase().includes(term.toLowerCase()));

export function Example() {
  const [wanted, setWanted] = useState("");
  const [answer, setAnswer] = useState({ term: "", names: people });
  const loading = wanted !== answer.term;

  useEffect(() => {
    // The delay stands for the server's answer; a newer search drops the older one.
    const reply = setTimeout(() => setAnswer({ term: wanted, names: find(wanted) }), 800);
    return () => clearTimeout(reply);
  }, [wanted]);

  return (
    <div className="w-full grid max-w-sm gap-3">
      <SearchField
        label="Search people"
        placeholder="Type a name"
        value={wanted}
        onValueChange={setWanted}
      />
      <div className="flex min-h-5 items-center">
        <Spinner label={loading ? "Searching" : ""} showLabel className={loading ? "" : "hidden"} />
        {loading ? null : (
          <p className="text-ui-sm text-fg-muted">
            {answer.names.length === 0 ? "Nobody matches." : `People found: ${answer.names.length}`}
          </p>
        )}
      </div>
      <ul aria-label="People" aria-busy={loading} className="grid gap-1 text-ui-base text-fg">
        {answer.names.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </div>
  );
}
```

### Locked

A disabled search says why in its placeholder.

```tsx
import { SearchField } from "@/components/merino-ui/search-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <SearchField label="Search archive" placeholder="Archive is read only" disabled />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Required. Names the field; hidden from sight unless showLabel is set. |
| `showLabel` | `boolean` | `false` | Draws the label above the field. |
| `description` | `ReactNode` |  | Help text, linked with aria-describedby. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Control height. |
| `shortcut` | `string` |  | A key that focuses the field from anywhere on the page, such as "/"; shown as a key hint while the field is empty. |
| `clearLabel` | `string` | `"Clear search"` | Name of the clear button. |
| `value` | `string` |  | Controlled value. Pair with onValueChange. |
| `defaultValue` | `string` | `""` | Initial value when uncontrolled. |
| `onValueChange` | `(value: string) => void` |  | Called with the new text on every change, and with "" when cleared. |
| `onClear` | `() => void` |  | Called after the clear button empties the field. |
| `inputRef` | `Ref<HTMLInputElement>` |  | Ref to the input element. |
| `render` | `ReactElement \| ((props, state) => ReactElement)` |  | Renders the root as another element, keeping its hooks. |
| `className` | `string` |  | Merged last onto the root element, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| / (or the shortcut key) | Focuses the field from anywhere on the page, unless a person is typing in another field. |
| Tab | Moves to the input, then to the clear button when it is shown. |
| Enter, Space | On the clear button: empties the field and returns focus to it. |

## Accessibility

- A search input, exposed as a search box and named by the label even when the label is hidden.
- The search icon and the key hint are decorative and hidden from assistive technology; the shortcut is announced through aria-keyshortcuts.
- The clear button is a named Base UI button that appears only when there is text.
- Touch devices get a 44 px minimum hit area on the clear button.

## Motion

Border and shadow change over the fast duration token. Nothing moves; with reduced motion the changes are short.

## Responsive

Fills the width of its container.

## Notes for AI

- The shortcut prop binds the key itself; render one search field per page when you set it.
- Wrap the field in a form with role search or a search landmark when it searches the whole page.
- Filter in onValueChange; the field does not debounce.

## Related

Links to read next; none of them is installed with this item.

- [Text field](https://merino-ui.com/text-field/markdown) (`text-field`)
- [Combobox](https://merino-ui.com/combobox/markdown) (`combobox`)
- `command-menu`

# Empty state

> A placeholder for a list, table or page with nothing to show: an icon, a title, a short explanation and the next step.

Item `empty-state`, kind component, category `feedback`, free (MIT).

## When to use

- A list, table or page that has no content yet, so the person knows what to do next.
- A search or filter that returned no results.

## When not to use

- A loading state; use a skeleton or progress.
- An error; use an alert that says what failed and how to retry.

## Install

```sh
npx shadcn@latest add @merino-ui/empty-state
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/empty-state.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
import { Button } from "@/components/merino-ui/button";
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateTitle,
} from "@/components/merino-ui/empty-state";

export function NoProjects() {
  return (
    <EmptyState>
      <EmptyStateTitle>No projects yet</EmptyStateTitle>
      <EmptyStateDescription>
        Create a project to start tracking work with your team.
      </EmptyStateDescription>
      <EmptyStateActions>
        <Button variant="primary">New project</Button>
      </EmptyStateActions>
    </EmptyState>
  );
}
```

## Examples

### Load error with retry

A large section-level empty state that explains a failure and offers a retry action.

```tsx
"use client";

import { useState } from "react";
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateTitle,
} from "@/components/merino-ui/empty-state";

export function Example() {
  const [attempts, setAttempts] = useState(0);
  return (
    <EmptyState size="lg" render={<section aria-label="Payouts" />}>
      <EmptyStateTitle as="h2">Payouts could not be loaded</EmptyStateTitle>
      <EmptyStateDescription>
        The payments service did not answer. Your balance of $4,280.00 is unchanged.
      </EmptyStateDescription>
      <EmptyStateActions>
        <button
          type="button"
          className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
          onClick={() => setAttempts((n) => n + 1)}
        >
          Try again
        </button>
      </EmptyStateActions>
      <p role="status" className="text-ui-sm text-fg-muted">
        {attempts === 0
          ? "No attempts yet"
          : `Retried ${attempts} time${attempts === 1 ? "" : "s"}`}
      </p>
    </EmptyState>
  );
}
```

### Empty search results

A compact start-aligned state that replaces a list when the typed query matches nothing.

```tsx
"use client";

import { useState } from "react";
import { EmptyState, EmptyStateDescription, EmptyStateTitle } from "@/components/merino-ui/empty-state";

const invoices = [
  "Invoice 2041 - Harbor Cafe",
  "Invoice 2042 - Nordic Tiles",
  "Invoice 2043 - Vega Studio",
];

export function Example() {
  const [query, setQuery] = useState("");
  const matches = invoices.filter((name) =>
    name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div className="grid max-w-md gap-3">
      <label htmlFor="invoice-search" className="text-ui-sm text-fg-muted">
        Search invoices
      </label>
      <input
        id="invoice-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Try a customer name"
        className="h-9 rounded-button border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-3 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
      />
      {matches.length > 0 ? (
        <ul className="grid gap-1 text-ui-base text-fg">
          {matches.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      ) : (
        <EmptyState size="sm" align="start">
          <EmptyStateTitle as="h4">No invoice matches “{query}”</EmptyStateTitle>
          <EmptyStateDescription>
            Check the spelling or search by invoice number.
          </EmptyStateDescription>
        </EmptyState>
      )}
    </div>
  );
}
```

### All caught up

A positive empty state with an icon and no actions, for a finished queue.

```tsx
import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@/components/merino-ui/empty-state";

export function Example() {
  return (
    <EmptyState size="sm">
      <EmptyStateIcon>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </EmptyStateIcon>
      <EmptyStateTitle>You are all caught up</EmptyStateTitle>
      <EmptyStateDescription>
        The 12 review requests from this week are done. New ones appear here.
      </EmptyStateDescription>
    </EmptyState>
  );
}
```

### Sizes and alignment

Small to large, centred or aligned to the start.

```tsx
import { EmptyState, EmptyStateDescription, EmptyStateTitle } from "@/components/merino-ui/empty-state";

export function Example() {
  return (
    <div className="grid w-full max-w-xl gap-3">
      <EmptyState size="sm" align="start">
        <EmptyStateTitle as="h4">Small, aligned to the start</EmptyStateTitle>
        <EmptyStateDescription>For a panel or a list inside a page.</EmptyStateDescription>
      </EmptyState>
      <EmptyState size="md">
        <EmptyStateTitle as="h4">Medium, centred</EmptyStateTitle>
        <EmptyStateDescription>For a card or a section of its own.</EmptyStateDescription>
      </EmptyState>
      <EmptyState size="lg">
        <EmptyStateTitle as="h4">Large, centred</EmptyStateTitle>
        <EmptyStateDescription>For a whole page with nothing on it yet.</EmptyStateDescription>
      </EmptyState>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | EmptyState: padding and spacing. Defaults to md. |
| `align` | `"center" \| "start"` | `"center"` | EmptyState: content alignment. Defaults to center. |
| `as` | `"h2" \| "h3" \| "h4"` | `"h3"` | EmptyStateTitle: heading level. Defaults to h3. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | EmptyState: render as another element, such as a section. |
| `className` | `string` |  | Every part: merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | EmptyState: applied to the root. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop on every part; EmptyState's points at the root. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- The icon is decorative and hidden from assistive technology; the title carries the meaning.
- The title is a real heading; choose its level with `as` to keep the page outline in order.
- Buttons in EmptyStateActions are ordinary controls in the tab order.

## Motion

None. Nothing moves, so reduced motion changes nothing.

## Responsive

Fills the width of its container. The actions wrap onto several lines on narrow screens and the description keeps a readable maximum width.

## Notes for AI

- Compose EmptyState with EmptyStateIcon, EmptyStateTitle, EmptyStateDescription and EmptyStateActions; every part is optional.
- Say what is missing and what to do next, in sentence case: 'No invoices yet', then a button 'Create invoice'.
- Put one primary action in EmptyStateActions; use a secondary button for a second path.
- For a no-results search, say which filters applied and offer a button that clears them.

## Related

Links to read next; none of them is installed with this item.

- [Skeleton](https://merino-ui.com/skeleton/markdown) (`skeleton`)
- [Alert](https://merino-ui.com/alert/markdown) (`alert`)
- [Table](https://merino-ui.com/table/markdown) (`table`)

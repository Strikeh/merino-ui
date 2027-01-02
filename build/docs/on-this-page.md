# On this page

> A list of a page's headings that marks the section in view and glides a 2 px line to it as the page scrolls, bending in beside sub-headings.

Item `on-this-page`, kind component, category `navigation`, free (MIT).

## When to use

- A long article, guide or documentation page with three or more headings.
- A page where people jump between sections and need to see where they are.

## When not to use

- A short page that fits one screen.
- Moving between pages; use a navigation menu or breadcrumb.
- Switching between views that are not all on one page; use tabs.

## Install

```sh
npx shadcn@latest add @merino-ui/on-this-page
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/on-this-page.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { OnThisPage } from "@/components/merino-ui/on-this-page";

export function ArticleContents() {
  return (
    <OnThisPage
      items={[
        { id: "overview", label: "Overview" },
        { id: "setup", label: "Setup" },
        { id: "options", label: "Options", level: 2 },
        { id: "troubleshooting", label: "Troubleshooting" },
      ]}
    />
  );
}
```

## Examples

### Section in view

onValueChange reports the id of the section in view as the page scrolls.

```tsx
"use client";

import { useState } from "react";
import { OnThisPage } from "@/components/merino-ui/on-this-page";

export function Example() {
  const [seen, setSeen] = useState("example-intro");
  return (
    <div className="grid gap-3">
      <OnThisPage
        aria-label="Example contents"
        onValueChange={setSeen}
        items={[
          { id: "example-intro", label: "Introduction" },
          { id: "example-steps", label: "Steps" },
        ]}
      />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        Section in view: {seen}
      </p>
      <h4 id="example-intro" className="sr-only">
        Introduction
      </h4>
      <h4 id="example-steps" className="sr-only">
        Steps
      </h4>
    </div>
  );
}
```

### Sub-headings and a heading

level 2 indents a sub-heading, and heading replaces the title above the list.

```tsx
import { OnThisPage } from "@/components/merino-ui/on-this-page";

export function Example() {
  return (
    <OnThisPage
      aria-label="Handbook contents"
      heading="In this handbook"
      items={[
        { id: "handbook-start", label: "Getting started" },
        { id: "handbook-accounts", label: "Accounts", level: 2 },
        { id: "handbook-billing", label: "Billing", level: 2 },
        { id: "handbook-help", label: "Getting help" },
      ]}
    />
  );
}
```

### In a phone header

The list folds under the header, which names the current section; value marks it.

Also needs `collapsible`: `npx shadcn@latest add @merino-ui/collapsible`.

```tsx
"use client";

import { useState } from "react";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/merino-ui/collapsible";
import { OnThisPage } from "@/components/merino-ui/on-this-page";

const sections = [
  { id: "guide-before", label: "Before you start" },
  { id: "guide-import", label: "Import your clients" },
  { id: "guide-first", label: "Send a first invoice" },
];

export function Example() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("guide-before");
  return (
    <div className="w-full max-w-xs overflow-hidden rounded-card border border-hairline bg-surface">
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        className="border-b border-hairline px-4 py-2"
      >
        <CollapsibleTrigger className="w-full justify-between">
          {sections.find((section) => section.id === current)?.label}
        </CollapsibleTrigger>
        <CollapsiblePanel>
          {/* A press on an entry closes the list, so the section it opens is in sight. The list is
              remounted on opening: its mark is measured, and a closed panel has no size. */}
          <OnThisPage
            key={String(open)}
            items={sections}
            value={current}
            heading={null}
            onClick={(event) => {
              const link = (event.target as Element).closest("a");
              if (!link) return;
              setCurrent(link.hash.slice(1));
              setOpen(false);
            }}
          />
        </CollapsiblePanel>
      </Collapsible>
      <p className="px-4 py-6 text-ui-sm text-fg-muted">
        On a narrow screen the list folds into the header and shows the current section.
      </p>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `items` | `{ id: string; label: ReactNode; level?: 1 \| 2 }[]` |  | Required. The page's headings in page order. Each id must match the id of a heading on the page; level 2 indents a sub-heading. |
| `value` | `string` |  | Controlled id of the section in view. Pair with onValueChange. |
| `defaultValue` | `string` | `items[0]?.id` | Initial section when uncontrolled, before the page has been measured. |
| `onValueChange` | `(id: string) => void` |  | Called with the id of the section that comes into view as the page scrolls. |
| `offset` | `number` | `96` | Pixels from the top of the window a heading must pass before its section counts as in view. |
| `heading` | `ReactNode` | `"On this page"` | The visible heading above the list. Pass null to show none. |
| `aria-label` | `string` | `"On this page"` | The name of the navigation landmark. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Render your own element for the nav, keeping hooks. |
| `className` | `string` |  | Merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root nav element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab, Shift+Tab | Moves between the links; each is a native link. |
| Enter | Jumps to the heading, as any link to an id on the page does. |

## Accessibility

- A nav landmark named On this page, holding a list of links to the headings.
- The link of the section in view has aria-current="location"; the line beside it is decoration and hidden from assistive technology.
- The current section is also shown by a darker link, never by the line alone.
- Links are plain anchors to the heading ids, so the address, the back button and the browser's own jump behaviour work.
- Targets reach 44 px on coarse pointers.

## Motion

The 2 px line glides along its path to the section in view, bending in beside sub-headings. Its leading end moves first and arrives in 1.5 times the time of --merino-spring-layout, the trailing end in 2.75 times, so the curve is seen being drawn. It does not move on first paint or when the list is laid out again. With reduced motion (system setting or data-motion="reduced") it stands in its new place at once.

## Responsive

The list is as wide as its container; place it in a sticky column beside the article on a wide screen and in a disclosure under the title on a narrow one.

## Notes for AI

- Give every heading in items an id on the page; items and ids are matched in the order of items.
- Add scroll-margin-top to the headings equal to any sticky header, and set offset to the same distance plus a margin.
- Place the component in a sticky column; it does not position itself.
- The section in view is measured from the window's scroll position, and a scroll inside any container is followed too.

## Related

Links to read next; none of them is installed with this item.

- [Tabs](https://merino-ui.com/tabs/markdown) (`tabs`)
- [Breadcrumb](https://merino-ui.com/breadcrumb/markdown) (`breadcrumb`)
- [Navigation menu](https://merino-ui.com/navigation-menu/markdown) (`navigation-menu`)

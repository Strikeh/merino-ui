# Tree view

> Nested rows, such as folders and files, that open and close; one row can be current.

Item `tree-view`, kind component, category `data-display`, free (MIT).

## When to use

- Folders and files, or any hierarchy a few levels deep, where a person opens what they need.
- Side navigation for a handbook or documentation with nested sections.

## When not to use

- A flat list; use a list.
- Hundreds of rows a person moves through quickly by keyboard; rows are tab stops, so long trees mean many presses.
- Content panels that open under headings; use an accordion.

## Install

```sh
npx shadcn@latest add @merino-ui/tree-view
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/tree-view.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
"use client";

import { TreeItem, TreeView } from "@/components/merino-ui/tree-view";

export function Documents({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <TreeView aria-label="Documents" onValueChange={onOpen}>
      <TreeItem label="Clients" defaultOpen>
        <TreeItem value="inv-0142" label="INV-0142.pdf" />
        <TreeItem value="inv-0139" label="INV-0139.pdf" />
      </TreeItem>
    </TreeView>
  );
}
```

## Examples

### Handbook navigation

Link rows inside a nav; the current link is marked as the current page.

```tsx
import { TreeItem, TreeView } from "@/components/merino-ui/tree-view";

export function Example() {
  return (
    <nav aria-label="Handbook" className="max-w-xs">
      <TreeView value="expenses">
        <TreeItem label="Getting started" defaultOpen>
          <TreeItem value="welcome" label="Welcome" render={<a href="#welcome" />} />
          <TreeItem value="tools" label="Tools we use" render={<a href="#tools" />} />
        </TreeItem>
        <TreeItem label="Money" defaultOpen>
          <TreeItem value="expenses" label="Expenses" render={<a href="#expenses" />} />
          <TreeItem value="travel" label="Travel" render={<a href="#travel" />} />
        </TreeItem>
        <TreeItem label="Leave">
          <TreeItem value="holidays" label="Holidays" render={<a href="#holidays" />} />
        </TreeItem>
      </TreeView>
    </nav>
  );
}
```

### Controlled

The parent owns the current file and one branch's open state.

```tsx
"use client";

import { useState } from "react";
import { TreeItem, TreeView } from "@/components/merino-ui/tree-view";

const names: Record<string, string> = {
  "q4-report": "Q4 report.xlsx",
  "q3-report": "Q3 report.xlsx",
  budget: "Budget 2027.xlsx",
};

export function Example() {
  const [file, setFile] = useState<string | null>("q4-report");
  const [archiveOpen, setArchiveOpen] = useState(false);
  return (
    <div className="flex max-w-sm flex-col gap-3">
      <TreeView aria-label="Finance" value={file} onValueChange={setFile}>
        <TreeItem value="budget" label="Budget 2027.xlsx" />
        <TreeItem value="q4-report" label="Q4 report.xlsx" />
        <TreeItem label="Archive" open={archiveOpen} onOpenChange={setArchiveOpen}>
          <TreeItem value="q3-report" label="Q3 report.xlsx" />
        </TreeItem>
      </TreeView>
      <p className="text-ui-sm text-fg-muted">
        Open: {file ? names[file] : "nothing"}. Archive is {archiveOpen ? "open" : "closed"}.
      </p>
    </div>
  );
}
```

### A folder without access

disabled keeps a locked folder in view but closed.

```tsx
import { TreeItem, TreeView } from "@/components/merino-ui/tree-view";

function LockIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinejoin="round"
    >
      <path d="M3.5 7h9v6.5h-9zM5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
    </svg>
  );
}

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-3">
      <TreeView aria-label="Shared drive" defaultValue="brand">
        <TreeItem label="Marketing" defaultOpen>
          <TreeItem value="brand" label="Brand guide.pdf" />
          <TreeItem value="plan" label="Launch plan.docx" />
        </TreeItem>
        {/* A disabled folder stays in the list, so people can see it exists. */}
        <TreeItem label="Payroll (no access)" icon={<LockIcon />} disabled>
          <TreeItem value="salaries" label="Salaries.xlsx" />
        </TreeItem>
        <TreeItem value="notes" label="Meeting notes.docx" />
      </TreeView>
      <p className="text-ui-sm text-fg-muted">Ask an admin for access to Payroll.</p>
    </div>
  );
}
```

### Loaded on open

The first opening of a folder shows a spinner until its files arrive.

Also needs `spinner`: `npx shadcn@latest add @merino-ui/spinner`.

```tsx
"use client";

import { useState } from "react";
import { Spinner } from "@/components/merino-ui/spinner";
import { TreeItem, TreeView } from "@/components/merino-ui/tree-view";

export function Example() {
  const [files, setFiles] = useState<string[] | null>(null);
  return (
    <TreeView aria-label="Archive" className="max-w-xs">
      <TreeItem
        label="2025 invoices"
        // The first opening asks for the folder's contents; a timer stands in for your request.
        onOpenChange={(open) => {
          if (open && files === null) {
            setTimeout(() => setFiles(["INV-0871.pdf", "INV-0872.pdf", "INV-0873.pdf"]), 1200);
          }
        }}
      >
        {files === null ? (
          <TreeItem label={<Spinner size="sm" label="Loading files" showLabel />} />
        ) : (
          files.map((file) => <TreeItem key={file} value={file} label={file} />)
        )}
      </TreeItem>
    </TreeView>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `value` | `string \| null` |  | The current row's value; null marks no row. Pair with onValueChange. |
| `defaultValue` | `string \| null` | `null` | The current row when uncontrolled. |
| `onValueChange` | `(value: string) => void` |  | Called with a row's value when a person picks it. |
| `TreeItem label` | `ReactNode` |  | Required. The row's text and its accessible name. |
| `TreeItem icon` | `ReactNode` |  | A 16 px icon before the label, hidden from assistive technology. |
| `TreeItem value` | `string` |  | Identifies a row without children that can be current. |
| `TreeItem children` | `ReactNode` |  | Nested TreeItem rows; a row with children opens and closes. |
| `TreeItem open` | `boolean` |  | Controlled open state of a row with children. Pair with onOpenChange. |
| `TreeItem defaultOpen` | `boolean` | `false` | Open state when uncontrolled. |
| `TreeItem onOpenChange` | `(open: boolean) => void` |  | Called when the row opens or closes. |
| `TreeItem disabled` | `boolean` | `false` | Dims the row and takes it out of the tab order. |
| `TreeItem render` | `ReactElement` |  | Renders a row without children as another element, such as a link. |
| `render` | `ReactElement \| ((props, state) => ReactElement)` |  | Renders the root list as another element, keeping its hooks. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root ul. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root ul. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab, Shift+Tab | Moves between visible rows; rows inside a closed branch are skipped. |
| Enter, Space | Opens or closes a branch row, or makes a row current. |

## Accessibility

- Branch rows are Base UI Collapsible triggers with aria-expanded; closed groups stay in the page but inert.
- Rows are nested lists of buttons, not role="tree": a tree role promises arrow-key movement, which this item does not hand-write.
- The current row carries aria-current="true", or "page" when it is a link.
- Focus draws inside the row, because a folding group clips anything outside it.

## Motion

Groups open over the opening time, longer for a long one, while their rows fade in and move down into place, and the chevron turns with them; they close faster. With reduced motion the rows fade in with the height already there, and a group closes at once.

## Responsive

Fills its container; each level indents by 1.25rem and long labels truncate.

## Notes for AI

- Give every row that can be current a unique value; rows with children only open and close.
- Open the branches that hold the current row with defaultOpen, so it is visible on load.
- Wrap it in a nav with an aria-label when it is navigation, and render rows as links.

## Related

Links to read next; none of them is installed with this item.

- [Collapsible](https://merino-ui.com/collapsible/markdown) (`collapsible`)
- `siderail`
- `app-sidebar`

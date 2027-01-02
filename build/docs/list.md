# List

> Rows with a leading avatar or icon, a title, a description and trailing actions.

Item `list`, kind component, category `data-display`, free (MIT).

## When to use

- A short set of people, files or tasks, each with a name, a second line and a few actions.
- A list inside a card or a settings page.

## When not to use

- Records a person compares across many columns or sorts; use a table or data table.
- Pairs of labels and values for one record; use a description list.

## Install

```sh
npx shadcn@latest add @merino-ui/list
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/list.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { List, ListItem } from "@/components/merino-ui/list";

export function Files() {
  return (
    <List aria-label="Files">
      <ListItem title="INV-0142.pdf" description="Sent to Acme Studio on 9 Dec" />
      <ListItem title="INV-0139.pdf" description="Paid on 2 Dec" />
    </List>
  );
}
```

## Examples

### Files with links

Icons, a title link and a download action per row.

```tsx
import { List, ListItem } from "@/components/merino-ui/list";

function FileIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinejoin="round"
    >
      <path d="M4 1.5h5.5L12.5 4.5v10h-8.5z" />
      <path d="M9.5 1.5v3h3" />
    </svg>
  );
}

const files = [
  { name: "INV-0142.pdf", note: "Sent to Acme Studio, 182 KB" },
  { name: "INV-0139.pdf", note: "Paid in full, 176 KB" },
  { name: "Quote Bolt renovation.pdf", note: "Draft, 94 KB" },
];

export function Example() {
  return (
    <List aria-label="Invoices" className="max-w-xl">
      {files.map((file) => (
        <ListItem
          key={file.name}
          className="pointer-coarse:relative"
          media={<FileIcon />}
          title={
            <a
              href={`#${file.name}`}
              // The title cuts off what stands out of it, so on touch the link covers its row instead.
              className="hover:underline pointer-coarse:after:absolute pointer-coarse:after:inset-0"
            >
              {file.name}
            </a>
          }
          description={file.note}
          actions={
            <a
              href={`#${file.name}`}
              download
              className="inline-flex items-center text-ui-sm text-accent-text underline underline-offset-4 pointer-coarse:relative pointer-coarse:min-h-(--merino-hit-min)"
              aria-label={`Download ${file.name}`}
            >
              Download
            </a>
          }
        />
      ))}
    </List>
  );
}
```

### Plain

No card edge, only hairlines between rows, under a heading.

```tsx
import { List, ListItem } from "@/components/merino-ui/list";

export function Example() {
  return (
    <section className="max-w-md">
      <h3 className="text-ui-sm font-(--merino-weight-medium) text-fg-muted">This week</h3>
      <List variant="plain" aria-label="This week">
        <ListItem title="Send the Q1 launch plan" description="Design team, due Monday" />
        <ListItem title="Review the Benelux price list" description="Sales team, due Wednesday" />
        <ListItem title="Close November's books" description="Finance team, due Friday" />
      </List>
    </section>
  );
}
```

### Settings menu

Each row is one link to a settings page, with a chevron at the end.

```tsx
import { List, ListItem } from "@/components/merino-ui/list";

const pages = [
  { name: "Profile", note: "Your name, photo and language" },
  { name: "Notifications", note: "What we email you about" },
  { name: "Billing", note: "Plan, invoices and payment method" },
];

export function Example() {
  return (
    <nav aria-label="Account settings" className="w-full max-w-md">
      <List>
        {pages.map((page) => (
          <ListItem
            key={page.name}
            className="relative hover:bg-surface-hover"
            title={
              // The link's after layer covers the row, so the whole row opens the page.
              <a href={`#${page.name.toLowerCase()}`} className="after:absolute after:inset-0">
                {page.name}
              </a>
            }
            description={page.note}
            actions={
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="size-4 text-fg-muted [[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:-scale-x-100"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 4 4 4-4 4" />
              </svg>
            }
          />
        ))}
      </List>
    </nav>
  );
}
```

### Loading and empty

Placeholder rows while the list loads, and an empty state when there is nothing.

Also needs `empty-state`, `skeleton`: `npx shadcn@latest add @merino-ui/empty-state @merino-ui/skeleton`.

```tsx
"use client";

import { useState } from "react";
import { EmptyState, EmptyStateDescription, EmptyStateTitle } from "@/components/merino-ui/empty-state";
import { Skeleton } from "@/components/merino-ui/skeleton";
import { List, ListItem } from "@/components/merino-ui/list";

export function Example() {
  const [waiting, setWaiting] = useState(true);
  return (
    <div className="grid w-full max-w-md gap-3">
      {waiting ? (
        <List aria-label="Shared files" aria-busy="true">
          {["w-40", "w-52", "w-32"].map((width) => (
            <ListItem
              key={width}
              media={<Skeleton shape="circle" className="size-9" />}
              title={<Skeleton shape="text" className={`max-w-full ${width}`} />}
              description={<Skeleton shape="text" className="mt-1.5 w-28" />}
            />
          ))}
        </List>
      ) : (
        <EmptyState size="sm" className="rounded-card border border-hairline bg-surface">
          <EmptyStateTitle>No shared files</EmptyStateTitle>
          <EmptyStateDescription>Files a teammate shares with you show here.</EmptyStateDescription>
        </EmptyState>
      )}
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

### People with actions

A picture, a role and a menu on each row.

Also needs `avatar`, `badge`, `icon-button`: `npx shadcn@latest add @merino-ui/avatar @merino-ui/badge @merino-ui/icon-button`.

```tsx
import { Avatar, AvatarFallback } from "@/components/merino-ui/avatar";
import { Badge } from "@/components/merino-ui/badge";
import { IconButton } from "@/components/merino-ui/icon-button";
import { List, ListItem } from "@/components/merino-ui/list";

const members = [
  { name: "Ana Verbeke", initials: "AV", role: "Admin" },
  { name: "Tom De Smet", initials: "TD", role: "Member" },
  { name: "Lise Claes", initials: "LC", role: "Member" },
];

export function Example() {
  return (
    <List aria-label="Project team" className="w-full max-w-md">
      {members.map((member) => (
        <ListItem
          key={member.name}
          media={
            <Avatar>
              <AvatarFallback>{member.initials}</AvatarFallback>
            </Avatar>
          }
          title={member.name}
          actions={
            <>
              <Badge variant="outline">{member.role}</Badge>
              <IconButton label={`Actions for ${member.name}`} variant="ghost" size="sm">
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="currentColor">
                  <circle cx="3.5" cy="8" r="1.25" />
                  <circle cx="8" cy="8" r="1.25" />
                  <circle cx="12.5" cy="8" r="1.25" />
                </svg>
              </IconButton>
            </>
          }
        />
      ))}
    </List>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `"outline" \| "plain"` | `"outline"` | Outline draws a card edge around the rows; plain keeps only the hairlines between them. |
| `ListItem title` | `ReactNode` |  | Required. The row's main text; a link here makes the row open something. |
| `ListItem media` | `ReactNode` |  | Leading avatar or icon. |
| `ListItem description` | `ReactNode` |  | Second line in muted text. |
| `ListItem actions` | `ReactNode` |  | Trailing badges and buttons, at the row's end. |
| `render` | `ReactElement \| ((props, state) => ReactElement)` |  | Renders the root as another element, such as an ol, keeping its hooks. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root ul. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root ul. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Renders a ul of li rows; name it with aria-label when the page has several lists.
- It adds no tab stops; Tab moves through each row's links and buttons in order.
- Name every row action for its row, such as Actions for Ana Verbeke, so the buttons differ.

## Motion

None.

## Responsive

Fills its container; the title and description truncate before the actions shrink.

## Notes for AI

- Use the list-enter-leave motion recipe on rows that are added or removed.
- Do not make a whole row a button; put a link in the title and buttons in actions.
- When a row has one destination, let the title's link cover it: put relative on the ListItem and after:absolute after:inset-0 on the link, and relative on each button in actions so it keeps its own press.

## Related

Links to read next; none of them is installed with this item.

- [Table](https://merino-ui.com/table/markdown) (`table`)
- [Avatar](https://merino-ui.com/avatar/markdown) (`avatar`)
- [Description list](https://merino-ui.com/description-list/markdown) (`description-list`)

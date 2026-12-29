# Navigation menu

> A row of links and buttons for a site's main navigation, where a button opens a panel of links that each carry a short description.

Item `navigation-menu` · component · category `navigation` · free (MIT)

## When to use

- The main navigation of a site or app where some entries lead to groups of related pages.
- Destinations that need a sentence of explanation to be told apart.

## When not to use

- Commands that act on something, such as Rename or Delete; use a dropdown menu.
- A flat row of five links; a plain list of links is enough.
- Moving a person up the page hierarchy; use a breadcrumb.

## Install

```sh
npx shadcn@latest add @merino-ui/navigation-menu
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/navigation-menu.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
"use client";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuPanelLink,
  NavigationMenuTrigger,
} from "@/components/merino-ui/navigation-menu";

export function SiteNavigation() {
  return (
    <NavigationMenu aria-label="Main">
      <NavigationMenuItem value="products">
        <NavigationMenuTrigger>Products</NavigationMenuTrigger>
        <NavigationMenuContent>
          <NavigationMenuPanelLink
            href="/invoicing"
            title="Invoicing"
            description="Send invoices and chase late payments."
          />
          <NavigationMenuPanelLink
            href="/expenses"
            title="Expenses"
            description="Collect receipts and approve claims."
          />
        </NavigationMenuContent>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <NavigationMenuLink href="/pricing">Pricing</NavigationMenuLink>
      </NavigationMenuItem>
    </NavigationMenu>
  );
}
```

## Examples

### Two columns

columns={2} lays a longer panel out in two columns on a wide screen.

```tsx
"use client";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuPanelLink,
  NavigationMenuTrigger,
} from "@/components/merino-ui/navigation-menu";

export function Example() {
  return (
    <div className="min-h-64">
      <NavigationMenu aria-label="Product areas">
        <NavigationMenuItem value="areas">
          <NavigationMenuTrigger>Areas</NavigationMenuTrigger>
          <NavigationMenuContent columns={2}>
            <NavigationMenuPanelLink
              href="#schedule"
              title="Schedule"
              description="Plan shifts for every site."
            />
            <NavigationMenuPanelLink
              href="#timesheets"
              title="Timesheets"
              description="Approve hours before payroll closes."
            />
            <NavigationMenuPanelLink
              href="#leave"
              title="Leave"
              description="Requests, balances and public holidays."
            />
            <NavigationMenuPanelLink
              href="#people"
              title="People"
              description="Contracts, documents and onboarding."
            />
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenu>
    </div>
  );
}
```

### Controlled

value and onValueChange make the open panel state, so other UI can follow it.

```tsx
"use client";

import { useState } from "react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuPanelLink,
  NavigationMenuTrigger,
} from "@/components/merino-ui/navigation-menu";

export function Example() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="grid min-h-64 content-start gap-3">
      <NavigationMenu aria-label="Docs" value={open} onValueChange={setOpen}>
        <NavigationMenuItem value="guides">
          <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuPanelLink
              href="#start"
              title="Getting started"
              description="Install, sign in and send your first invoice."
            />
            <NavigationMenuPanelLink
              href="#teams"
              title="Working in a team"
              description="Roles, approvals and shared templates."
            />
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenu>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        Open panel: {open ?? "none"}
      </p>
    </div>
  );
}
```

### One wide panel

A lead link beside a list in one panel; on a phone the lead sits above.

```tsx
"use client";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuPanelLink,
  NavigationMenuTrigger,
} from "@/components/merino-ui/navigation-menu";

const links = [
  { title: "Invoicing", description: "Send invoices and chase late ones." },
  { title: "Expenses", description: "Collect receipts and approve claims." },
  { title: "Reports", description: "Cash flow and spend by team." },
];

export function Example() {
  return (
    <div className="min-h-64">
      <NavigationMenu aria-label="Site">
        <NavigationMenuItem value="product">
          <NavigationMenuTrigger>Product</NavigationMenuTrigger>
          {/* One panel with a lead link beside the list; under 640 px the lead sits on top. */}
          <NavigationMenuContent className="min-[40rem]:w-[min(34rem,calc(100vw-2rem))] min-[40rem]:grid-cols-[13rem_minmax(0,1fr)]">
            <NavigationMenuPanelLink
              href="#tour"
              title="Take the tour"
              description="Five minutes through a month of bookkeeping, from first quote to closed books."
              className="content-start border border-border bg-surface-sunken p-4"
            />
            <div className="grid content-start gap-1">
              {links.map(({ title, description }) => (
                <NavigationMenuPanelLink
                  key={title}
                  href={`#${title.toLowerCase()}`}
                  title={title}
                  description={description}
                />
              ))}
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenu>
    </div>
  );
}
```

### New and beta labels

A panel link's title holds a badge.

Also needs `badge`: `npx shadcn@latest add @merino-ui/badge`.

```tsx
"use client";

import { Badge } from "@/components/merino-ui/badge";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuPanelLink,
  NavigationMenuTrigger,
} from "@/components/merino-ui/navigation-menu";

export function Example() {
  return (
    <div className="min-h-64">
      <NavigationMenu aria-label="Tools">
        <NavigationMenuItem value="tools">
          <NavigationMenuTrigger>Tools</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuPanelLink
              href="#bank"
              title={
                <span className="flex items-center gap-2">
                  Bank import <Badge tone="accent">New</Badge>
                </span>
              }
              description="Match payments to open invoices."
            />
            <NavigationMenuPanelLink
              href="#api"
              title={
                <span className="flex items-center gap-2">
                  API <Badge variant="outline">Beta</Badge>
                </span>
              }
              description="Create invoices from your own system."
            />
            <NavigationMenuPanelLink
              href="#exports"
              title="Exports"
              description="Send a quarter to your accountant."
            />
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenu>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `value` | `string \| null` |  | NavigationMenu: controlled open item, matched against the value of a NavigationMenuItem. null means none open. Pair with onValueChange. |
| `defaultValue` | `string \| null` | `null` | NavigationMenu: the item open at the start when uncontrolled. |
| `onValueChange` | `(value: string \| null) => void` |  | NavigationMenu: called when a panel opens or the open one closes. |
| `delay` | `number` | `50` | NavigationMenu: milliseconds a pointer rests on a trigger before its panel opens. |
| `closeDelay` | `number` | `50` | NavigationMenu: milliseconds before a panel closes after the pointer leaves. |
| `container` | `HTMLElement \| RefObject \| null` |  | NavigationMenu: where panels mount. Pass an element inside a themed subtree to inherit its theme. |
| `value` | `string` |  | NavigationMenuItem: names an item that opens a panel, so the menu can be controlled. |
| `columns` | `1 \| 2` | `1` | NavigationMenuContent: one or two columns of links on a wide screen. |
| `href` | `string` |  | NavigationMenuLink and NavigationMenuPanelLink: required. Goes through the UiProvider link component. |
| `active` | `boolean` | `false` | NavigationMenuLink and NavigationMenuPanelLink: marks the link of the current page with aria-current="page". |
| `title` | `ReactNode` |  | NavigationMenuPanelLink: required. The name of the destination. |
| `description` | `ReactNode` |  | NavigationMenuPanelLink: one short sentence about what is there. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | NavigationMenu, NavigationMenuItem, NavigationMenuTrigger and NavigationMenuContent: render your own element, keeping hooks. |
| `className` | `string` |  | Every part: merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Every part: applied to its element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop on every part; NavigationMenu points at the root nav element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab, Shift+Tab | Moves through the row's buttons and links, then into an open panel and out of it. |
| ArrowRight, ArrowLeft | Moves between the buttons and links of the row. |
| Enter, Space | On a button, opens its panel; the same key closes it. |
| Tab | From an open button, moves into the panel's links; Tab moves between them. |
| Escape | Closes the panel and returns focus to its button. |

## Accessibility

- A nav landmark with a name; give it an aria-label such as Main, since a page often has more than one navigation.
- A button that opens a panel has aria-expanded and aria-controls; the panel opens on hover for a pointer and on Enter or Space from the keyboard.
- The link of the current page has aria-current="page".
- Every panel link has a visible title; its description is part of the link's name, so it is read with it.
- Targets reach 44 px on coarse pointers.

## Motion

The panel fades and scales in from its button with the overlay enter tokens and resizes with --merino-dur-base when another button is hovered. With reduced motion it fades and resizes with no movement.

## Responsive

The row wraps onto more lines when it does not fit, and a panel is never wider than the screen. For a phone, show a drawer of links instead of this menu.

## Notes for AI

- Compose NavigationMenu, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent and NavigationMenuPanelLink; a plain destination is a NavigationMenuLink inside a NavigationMenuItem.
- Always give NavigationMenu an aria-label.
- Mark the current page's link with active.
- Panels are for sets of related pages; do not put commands or forms in them.

## Related

Links to read next; none of them is installed with this item.

- [Breadcrumb](https://merino-ui.com/breadcrumb/markdown) (`breadcrumb`)
- [Dropdown menu](https://merino-ui.com/dropdown-menu/markdown) (`dropdown-menu`)
- [Tabs](https://merino-ui.com/tabs/markdown) (`tabs`)

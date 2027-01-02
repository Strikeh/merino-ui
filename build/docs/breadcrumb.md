# Breadcrumb

> Shows where the current page sits in a hierarchy as a trail of links, and folds the middle of a long trail into a menu.

Item `breadcrumb`, kind component, category `navigation`, free (MIT).

## When to use

- A site or app with pages nested two or more levels deep, where people need a way back up.
- Folder-like structures such as documents, projects or catalogue categories.

## When not to use

- A flat site with no hierarchy; the main navigation is enough.
- Steps of a process in a fixed order; use a stepper.
- Switching between views of the same page; use tabs.

## Install

```sh
npx shadcn@latest add @merino-ui/breadcrumb
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/breadcrumb.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `dropdown-menu`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Breadcrumb } from "@/components/merino-ui/breadcrumb";

export function ProjectTrail() {
  return (
    <Breadcrumb
      items={[
        { label: "Projects", href: "/projects" },
        { label: "Harbour redesign", href: "/projects/harbour" },
        { label: "Brand assets" },
      ]}
    />
  );
}
```

## Examples

### Folded trail

A trail longer than maxItems keeps the first step and the last ones, and holds the rest in a menu.

```tsx
import { Breadcrumb } from "@/components/merino-ui/breadcrumb";

export function Example() {
  return (
    <Breadcrumb
      items={[
        { label: "Documents", href: "#documents" },
        { label: "Clients", href: "#clients" },
        { label: "Northwind", href: "#northwind" },
        { label: "2026", href: "#2026" },
        { label: "Contracts", href: "#contracts" },
        { label: "Renewal draft" },
      ]}
      maxItems={4}
    />
  );
}
```

### Custom separator

The separator prop replaces the chevron; it stays hidden from assistive technology.

```tsx
import { Breadcrumb } from "@/components/merino-ui/breadcrumb";

export function Example() {
  return (
    <Breadcrumb
      separator="/"
      items={[
        { label: "Shop", href: "#shop" },
        { label: "Kitchen", href: "#kitchen" },
        { label: "Cast iron pan" },
      ]}
    />
  );
}
```

### Translated labels

The labels prop replaces the landmark name and the menu button name for another language.

```tsx
"use client";

import { Breadcrumb } from "@/components/merino-ui/breadcrumb";

export function Example() {
  return (
    <Breadcrumb
      labels={{ nav: "Fil d’Ariane", more: (count) => `Afficher ${count} niveaux masqués` }}
      maxItems={3}
      items={[
        { label: "Accueil", href: "#accueil" },
        { label: "Catalogue", href: "#catalogue" },
        { label: "Cuisine", href: "#cuisine" },
        { label: "Poêle en fonte" },
      ]}
    />
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `items` | `{ label: ReactNode; href?: string }[]` |  | Required. The trail from the top to the current page. The last item is the current page: it gets aria-current="page" and is never a link. |
| `maxItems` | `number` | `4` | The most steps shown at once, the menu button counted. A longer trail keeps the first step and the last ones and folds the middle. At least 3. |
| `separator` | `ReactNode` |  | Replaces the chevron between steps. Decorative; hidden from assistive technology. |
| `labels` | `{ nav, more(count) }` | `{ nav: "Breadcrumb", more: "Show 3 more steps" }` | Replaces the landmark name and the accessible name of the menu button, for another language. |
| `container` | `HTMLElement \| ref` |  | Mount point of the menu of folded steps, to inherit a themed subtree. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Render your own element for the nav, keeping hooks. |
| `className` | `string` |  | Merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root nav element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab, Shift+Tab | Moves between the links and the menu button in trail order. The current page is not a stop. |
| Enter, Space, ArrowDown | On the menu button, opens the folded steps. |
| ArrowDown, ArrowUp, Enter | In the menu, moves through the folded steps and follows the chosen link. |
| Escape | Closes the menu and returns focus to its button. |

## Accessibility

- A nav landmark with a name (Breadcrumb by default) over an ordered list, so the trail is announced as a list of its length.
- The current page is plain text with aria-current="page", not a link.
- Separators are hidden from assistive technology.
- The menu button is named by labels.more, such as "Show 3 more steps", and the folded steps are links inside a menu.
- Targets reach 44 px on coarse pointers.

## Motion

Hover changes colour over --merino-dur-fast, and the folded menu enters and leaves with the dropdown menu's motion. With reduced motion the menu fades.

## Responsive

The trail wraps onto more lines when it does not fit. Lower maxItems on a narrow screen to fold more of it.

## Notes for AI

- Pass items as the trail from the top to the current page; give the last item no href.
- Give the nav an aria-label that says what the trail belongs to when a page has more than one; the default name is Breadcrumb.
- Links come from the UiProvider Link component, so a router's link is used with no change.
- Folding is automatic: set maxItems instead of splitting the list yourself.

## Related

Links to read next; none of them is installed with this item.

- [Navigation menu](https://merino-ui.com/navigation-menu/markdown) (`navigation-menu`)
- [Tabs](https://merino-ui.com/tabs/markdown) (`tabs`)
- [Pagination](https://merino-ui.com/pagination/markdown) (`pagination`)

# Tabs

> Switches between related panels of content with an underline or pill list, a sliding indicator, arrow key navigation, horizontal or vertical layout and an optional More menu that holds the tabs without room.

Item `tabs`, kind component, category `navigation`, free (MIT).

## When to use

- Switching between two to six views of the same page or object, one visible at a time.
- Settings or detail pages split into sections that share a header.

## When not to use

- Moving between pages or routes; use links in a navigation list.
- Content people need to compare side by side; show it together.
- A step-by-step flow; use a stepper.
- More than a handful of destinations that all matter; use a navigation menu.

## Install

```sh
npx shadcn@latest add @merino-ui/tabs
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/tabs.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `dropdown-menu`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/merino-ui/tabs";

export function ProjectTabs() {
  return (
    <Tabs defaultValue="overview">
      <TabsList aria-label="Project sections">
        <TabsTab value="overview">Overview</TabsTab>
        <TabsTab value="activity">Activity</TabsTab>
        <TabsTab value="settings">Settings</TabsTab>
      </TabsList>
      <TabsPanel value="overview">Summary of the project.</TabsPanel>
      <TabsPanel value="activity">Recent changes by your team.</TabsPanel>
      <TabsPanel value="settings">Name, members and billing.</TabsPanel>
    </Tabs>
  );
}
```

## Examples

### Controlled tabs

The selected tab is state, so a button elsewhere can switch it.

```tsx
"use client";

import { useState } from "react";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/merino-ui/tabs";

export function Example() {
  const [value, setValue] = useState("monthly");
  return (
    <div className="grid max-w-xl gap-4">
      <Tabs value={value} onValueChange={setValue}>
        <TabsList aria-label="Billing period">
          <TabsTab value="monthly">Monthly</TabsTab>
          <TabsTab value="yearly">Yearly</TabsTab>
        </TabsList>
        <TabsPanel value="monthly">€12 per seat, billed every month.</TabsPanel>
        <TabsPanel value="yearly">€120 per seat, billed once a year.</TabsPanel>
      </Tabs>
      <button
        type="button"
        onClick={() => setValue("yearly")}
        className="w-fit rounded-button border border-(--merino-control-edge) bg-piece shadow-ui-lift px-3 py-2 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
      >
        Show yearly pricing
      </button>
    </div>
  );
}
```

### Keep a panel mounted

keepMounted preserves what someone typed when they switch away and back.

```tsx
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/merino-ui/tabs";

export function Example() {
  return (
    <Tabs defaultValue="profile" size="lg" className="max-w-xl">
      <TabsList aria-label="Account sections">
        <TabsTab value="profile">Profile</TabsTab>
        <TabsTab value="notes">Notes</TabsTab>
      </TabsList>
      <TabsPanel value="profile">
        <p className="text-ui-base text-fg">Amélie Dubois, Lyon.</p>
      </TabsPanel>
      <TabsPanel value="notes" keepMounted>
        <label htmlFor="account-notes" className="text-ui-sm text-fg-muted">
          Private notes
        </label>
        <textarea
          id="account-notes"
          defaultValue="Prefers invoices in euros."
          className="mt-1 block w-full rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow) p-2 text-ui-base text-fg"
        />
      </TabsPanel>
    </Tabs>
  );
}
```

### More menu

With more, the tabs that do not fit move into a More menu that shows how many are folded.

```tsx
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/merino-ui/tabs";

const sections = ["Overview", "Activity", "Members", "Billing", "Integrations", "Audit log"];

export function Example() {
  return (
    <div className="w-80 max-w-full">
      <Tabs defaultValue="Overview">
        <TabsList aria-label="Workspace sections" more>
          {sections.map((name) => (
            <TabsTab key={name} value={name}>
              {name}
            </TabsTab>
          ))}
        </TabsList>
        {sections.map((name) => (
          <TabsPanel key={name} value={name}>
            {name} for the Harbour workspace.
          </TabsPanel>
        ))}
      </Tabs>
    </div>
  );
}
```

### Looks

An underline for the sections of a page, a filled pill for a short switch inside it. A disabled tab stays in the list.

```tsx
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/merino-ui/tabs";

export function Example() {
  return (
    <div className="grid w-full max-w-md gap-8">
      <Tabs defaultValue="overview">
        <TabsList aria-label="Project sections">
          <TabsTab value="overview">Overview</TabsTab>
          <TabsTab value="members">Members</TabsTab>
          <TabsTab value="billing" disabled>
            Billing
          </TabsTab>
        </TabsList>
        <TabsPanel value="overview">Twelve active projects and three drafts.</TabsPanel>
        <TabsPanel value="members">Seven people can edit this workspace.</TabsPanel>
        <TabsPanel value="billing">Billing is managed by the owner.</TabsPanel>
      </Tabs>
      <Tabs defaultValue="design" variant="pill" size="sm">
        <TabsList aria-label="Review stages">
          <TabsTab value="design">Design</TabsTab>
          <TabsTab value="build">Build</TabsTab>
          <TabsTab value="ship">Ship</TabsTab>
        </TabsList>
        <TabsPanel value="design">Agree on layout and copy.</TabsPanel>
        <TabsPanel value="build">Implement and test.</TabsPanel>
        <TabsPanel value="ship">Release to everyone.</TabsPanel>
      </Tabs>
    </div>
  );
}
```

### Vertical

The list stands beside its panel, and the arrow keys move up and down.

```tsx
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/merino-ui/tabs";

export function Example() {
  return (
    <Tabs defaultValue="account" orientation="vertical" className="w-full max-w-md">
      <TabsList aria-label="Account sections">
        <TabsTab value="account">Account</TabsTab>
        <TabsTab value="security">Security</TabsTab>
      </TabsList>
      <TabsPanel value="account">Name, email and language.</TabsPanel>
      <TabsPanel value="security">Password and two-step sign-in.</TabsPanel>
    </Tabs>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `value` | `string` |  | Tabs: controlled selected tab. Pair with onValueChange. |
| `defaultValue` | `string` |  | Tabs: initially selected tab when uncontrolled. |
| `onValueChange` | `(value: string) => void` |  | Tabs: called when another tab is selected. |
| `variant` | `"line" \| "pill"` | `"line"` | Tabs: underline or filled pill list. Defaults to line. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Tabs: height of every tab. Defaults to md. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Tabs: layout and arrow keys. Defaults to horizontal. |
| `value` | `string` |  | TabsTab and TabsPanel: required; a panel shows when its value matches the selected tab. |
| `disabled` | `boolean` |  | TabsTab: cannot be selected; focus can still reach it. |
| `more` | `boolean` | `false` | TabsList: move the tabs that do not fit into a More menu with their count. The selected tab always stays in the list; without room for it beside More, its text ends in an ellipsis. Horizontal only. Defaults to false. |
| `moreLabel` | `string` | `"More"` | TabsList: text of the More button, for another language. Defaults to More. |
| `container` | `HTMLElement \| ref` |  | TabsList: mount point of the More menu, to inherit a themed subtree. |
| `keepMounted` | `boolean` | `false` | TabsPanel: keep hidden panels in the DOM. Defaults to false. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Every part: render your own element, keeping hooks. |
| `className` | `string` |  | Every part: merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Every part: applied to its element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop on every part; Tabs points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves focus into the list on the selected tab, then to its panel. |
| ArrowRight, ArrowLeft | Moves focus to the tab on that side (horizontal), in right-to-left pages too; Enter or Space selects it. |
| ArrowDown, ArrowUp | Same as above when orientation is vertical. |
| Home, End | Moves to the first or last enabled tab. |
| Tab, Enter, ArrowDown | With more, Tab moves from the tabs to the More button; Enter opens the menu, arrows move through the folded tabs and Enter selects one. |

## Accessibility

- TabsList has role=tablist, each tab role=tab with aria-selected and aria-controls, each panel role=tabpanel labelled by its tab.
- Only the selected tab is in the tab order; arrow keys move between tabs.
- Give TabsList an aria-label when no visible heading names it.
- Disabled tabs stay visible with aria-disabled; focus can reach them but they never select.
- With more, the More button sits beside the tablist, not inside it, and its text includes the count (More 2). Folded tabs are menu items; the selected tab is never folded, so its panel keeps its label, and a screen reader reads its whole name when the text is shortened.

## Motion

The indicator slides to the selected tab with --merino-spring-layout; the pill also resizes to it, and the line look is a short line under its middle. With reduced motion it jumps to the new tab with no movement.

## Responsive

The list keeps its tabs on one line and never wraps. Set more to fold the tabs that do not fit into a More menu; without it, wrap TabsList in an overflow container, where the list stays as wide as its tabs and the tab that takes keyboard focus scrolls fully into view. Tabs reach 44 px tall on touch screens.

## Notes for AI

- Compose Tabs, TabsList, TabsTab and TabsPanel; every TabsTab needs a value that matches one TabsPanel.
- Put TabsTab elements directly inside TabsList; the sliding indicator is added for you.
- Set variant="pill" for compact toolbars and the default line variant for page sections.
- Control it with value and onValueChange, or use defaultValue and let it manage itself.
- Set more on TabsList when the number of tabs or the container width varies; the menu shows only what does not fit and a selected tab is never folded. Do not use it with orientation="vertical".

## Related

Links to read next; none of them is installed with this item.

- [Accordion](https://merino-ui.com/accordion/markdown) (`accordion`)
- [Select](https://merino-ui.com/select/markdown) (`select`)

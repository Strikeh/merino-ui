# Toolbar

> A row of buttons, toggles, groups and links that is one Tab stop with arrow keys, inline or floating.

Item `toolbar`, kind component, category `actions`, free (MIT).

## When to use

- Many controls that act on one object, such as text formatting, in a single row.
- A set of actions over a selection, in the floating look.

## When not to use

- Two or three buttons; use a button group or plain buttons.
- Navigation between pages; use tabs or the sidebar.

## Install

```sh
npx shadcn@latest add @merino-ui/toolbar
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/toolbar.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `button`, `toggle`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator, ToolbarToggle } from "@/components/merino-ui/toolbar";

export function Formatting() {
  return (
    <Toolbar aria-label="Text formatting">
      <ToolbarButton>Undo</ToolbarButton>
      <ToolbarSeparator />
      <ToolbarGroup aria-label="Style">
        <ToolbarToggle>Bold</ToolbarToggle>
        <ToolbarToggle>Italic</ToolbarToggle>
      </ToolbarGroup>
    </Toolbar>
  );
}
```

## Examples

### Formatting

Buttons, a separator and a group of toggles.

```tsx
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator, ToolbarToggle } from "@/components/merino-ui/toolbar";

export function Example() {
  return (
    <Toolbar aria-label="Text formatting">
      <ToolbarButton>Undo</ToolbarButton>
      <ToolbarButton>Redo</ToolbarButton>
      <ToolbarSeparator />
      <ToolbarGroup aria-label="Style">
        <ToolbarToggle defaultPressed>Bold</ToolbarToggle>
        <ToolbarToggle>Italic</ToolbarToggle>
      </ToolbarGroup>
    </Toolbar>
  );
}
```

### Over a selection

The floating look placed by the caller over selected text.

```tsx
import { Toolbar, ToolbarButton, ToolbarSeparator, ToolbarToggle } from "@/components/merino-ui/toolbar";

// The toolbar does not position itself: place it with your own layout or a popover over the selection.
export function Example() {
  return (
    <div className="relative min-h-24 rounded-card border border-hairline p-4 text-ui-base">
      <p>
        Select <mark className="bg-accent-subtle text-accent-text">this sentence</mark> to format
        it.
      </p>
      <div className="absolute start-4 top-14">
        <Toolbar aria-label="Selection actions" look="floating">
          <ToolbarButton>Comment</ToolbarButton>
          <ToolbarSeparator />
          <ToolbarToggle>Highlight</ToolbarToggle>
        </Toolbar>
      </div>
    </div>
  );
}
```

### Vertical tools

orientation="vertical" stacks the tools and moves with Up and Down.

```tsx
"use client";

import { useState } from "react";
import { Toolbar, ToolbarSeparator, ToolbarToggle, ToolbarButton } from "@/components/merino-ui/toolbar";

const tools = ["Select", "Draw", "Text"];

export function Example() {
  const [tool, setTool] = useState("Select");
  return (
    <div className="flex items-start gap-4">
      <Toolbar aria-label="Drawing tools" orientation="vertical">
        {tools.map((name) => (
          <ToolbarToggle key={name} pressed={tool === name} onPressedChange={() => setTool(name)}>
            {name}
          </ToolbarToggle>
        ))}
        <ToolbarSeparator orientation="horizontal" />
        <ToolbarButton>Clear</ToolbarButton>
      </Toolbar>
      <p className="pt-2 text-ui-sm text-fg-muted" aria-live="polite">
        {tool} tool
      </p>
    </div>
  );
}
```

### Beside a search field

A search and a toolbar narrow one list from the same row.

Also needs `search-field`: `npx shadcn@latest add @merino-ui/search-field`.

```tsx
"use client";

import { useState } from "react";
import { SearchField } from "@/components/merino-ui/search-field";
import { Toolbar, ToolbarButton, ToolbarToggle } from "@/components/merino-ui/toolbar";

const files = [
  { name: "Brand guide", shared: true },
  { name: "Budget 2027", shared: false },
  { name: "Launch plan", shared: true },
];

export function Example() {
  const [filter, setFilter] = useState("");
  const [sharedOnly, setSharedOnly] = useState(false);
  const shown = files.filter(
    (file) =>
      file.name.toLowerCase().includes(filter.toLowerCase()) && (!sharedOnly || file.shared),
  );
  return (
    <div className="w-full grid max-w-md gap-3">
      {/* The search sits beside the toolbar, so the arrow keys stay with its text. */}
      <div className="flex flex-wrap items-center gap-2">
        <SearchField
          size="sm"
          label="Search files"
          placeholder="Search files"
          value={filter}
          onValueChange={setFilter}
          className="min-w-40 flex-1"
        />
        <Toolbar aria-label="File actions">
          <ToolbarToggle pressed={sharedOnly} onPressedChange={setSharedOnly}>
            Shared
          </ToolbarToggle>
          <ToolbarButton>New file</ToolbarButton>
        </Toolbar>
      </div>
      <ul aria-label="Files" className="grid gap-1 text-ui-base text-fg">
        {shown.map((file) => (
          <li key={file.name}>{file.name}</li>
        ))}
      </ul>
      {shown.length === 0 ? <p className="text-ui-sm text-fg-muted">No file matches.</p> : null}
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `aria-label` | `string` |  | Required. Names the toolbar. |
| `look` | `"inline" \| "floating"` | `"inline"` | Inline sits in the page with a hairline; floating carries the raised shadow. |
| `size` | `"sm" \| "md" \| "lg"` | `"sm"` | Size of the items inside. |
| `ToolbarButton: variant` | `ButtonVariant` | `"ghost"` | Look of the command button. Ghost keeps a toolbar quiet; the other looks come from Button. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Direction of the items and of the arrow keys. |
| `loopFocus` | `boolean` | `true` | Wraps focus from the last item to the first. |
| `disabled` | `boolean` |  | Disables every item. |
| `children` | `ReactNode` |  | ToolbarButton, ToolbarToggle, ToolbarGroup, ToolbarSeparator and ToolbarLink. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves focus into the toolbar, then out; the toolbar is one Tab stop. |
| ArrowRight, ArrowLeft | Moves focus to the item on that side, in right-to-left pages too, and loops at the ends. |
| Enter, Space | Presses the focused item. |

## Accessibility

- role toolbar with a required aria-label, and one Tab stop with a roving focus.
- Separators are announced with the orientation opposite to the toolbar's.
- Disabled items stay reachable by arrow keys so they can be found and read.

## Motion

Each item shrinks to --merino-button-press-scale inside the toolbar's frame, which stays still; colours fade over --merino-dur-fast. The toolbar does not move on its own. With reduced motion the scale is 1.

## Responsive

As wide as its items. On a narrow screen wrap it in a scroll container, where the item that takes keyboard focus scrolls fully into view, or split it into two toolbars.

## Notes for AI

- Placing a floating toolbar over a selection is the caller's job; the example shows one way.
- Group related items in ToolbarGroup and separate groups with ToolbarSeparator.
- Use ToolbarToggle for state and ToolbarButton for commands.
- Pass aria-label on the toolbar.

## Related

Links to read next; none of them is installed with this item.

- [Button group](https://merino-ui.com/button-group/markdown) (`button-group`)
- [Toggle](https://merino-ui.com/toggle/markdown) (`toggle`)
- [Icon button](https://merino-ui.com/icon-button/markdown) (`icon-button`)

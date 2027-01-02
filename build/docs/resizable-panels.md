# Resizable panels

> Two or more panels side by side or stacked, with handles you drag or move with the arrow keys. The caller can keep the sizes.

Item `resizable-panels`, kind component, category `layout`, free (MIT).

## When to use

- Workspaces where people choose how much room each area gets, such as a file list beside an editor.
- Split views that stack, such as an editor above a console.
- A layout whose sizes should be remembered, through onSizesCommit.

## When not to use

- A fixed layout; use a grid with fixed columns.
- Content that collapses on small screens; use a drawer or tabs there.
- A single sidebar that opens and closes; use app-sidebar.

## Install

```sh
npx shadcn@latest add @merino-ui/resizable-panels
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/resizable-panels.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { ResizablePanel, ResizablePanels } from "@/components/merino-ui/resizable-panels";

export function FilesAndEditor() {
  return (
    <div className="h-72 rounded-card border border-hairline">
      <ResizablePanels defaultSizes={[30, 70]}>
        <ResizablePanel label="Files" minSize={15} className="p-4">
          Files
        </ResizablePanel>
        <ResizablePanel label="Editor" minSize={30} className="p-4">
          Editor
        </ResizablePanel>
      </ResizablePanels>
    </div>
  );
}
```

## Examples

### Remember the sizes

Saves the sizes when a drag or key press ends and starts from them next time.

```tsx
"use client";

import { useState } from "react";
import { ResizablePanel, ResizablePanels } from "@/components/merino-ui/resizable-panels";

const key = "merino-example-sizes";

function readSizes(): number[] {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null");
    if (Array.isArray(saved) && saved.every((size) => typeof size === "number")) return saved;
  } catch {
    // An unreadable value falls back to the default split.
  }
  return [30, 70];
}

export function Example() {
  const [sizes] = useState(readSizes);
  return (
    <div className="h-48 max-w-xl overflow-hidden rounded-card border border-hairline text-ui-sm">
      <ResizablePanels
        defaultSizes={sizes}
        onSizesCommit={(next) => window.localStorage.setItem(key, JSON.stringify(next))}
      >
        <ResizablePanel label="Projects" minSize={15} className="p-3">
          Projects
        </ResizablePanel>
        <ResizablePanel label="Details" minSize={30} className="p-3">
          Details open here and keep their width next time.
        </ResizablePanel>
      </ResizablePanels>
    </div>
  );
}
```

### Controlled sizes

Keeps the sizes in state, reads them back and resets them with a button.

```tsx
"use client";

import { useState } from "react";
import { ResizablePanel, ResizablePanels } from "@/components/merino-ui/resizable-panels";

export function Example() {
  const [sizes, setSizes] = useState<number[]>([50, 50]);
  return (
    <div className="grid max-w-xl gap-3 text-ui-sm">
      <div className="h-40 overflow-hidden rounded-card border border-hairline">
        <ResizablePanels sizes={sizes} onSizesChange={setSizes}>
          <ResizablePanel label="Original" minSize={20} className="p-3">
            Original
          </ResizablePanel>
          <ResizablePanel label="Translation" minSize={20} className="p-3">
            Translation
          </ResizablePanel>
        </ResizablePanels>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
          onClick={() => setSizes([50, 50])}
        >
          Reset to half and half
        </button>
        <p className="self-center text-fg-muted" aria-live="polite">
          {sizes.map((size) => `${Math.round(size)}%`).join(" / ")}
        </p>
      </div>
    </div>
  );
}
```

### Stacked panels

Three panels from top to bottom; the Up and Down arrows move a handle.

```tsx
import { ResizablePanel, ResizablePanels } from "@/components/merino-ui/resizable-panels";

export function Example() {
  return (
    <div className="h-64 max-w-md overflow-hidden rounded-card border border-hairline text-ui-sm">
      <ResizablePanels orientation="vertical" defaultSizes={[55, 25, 20]}>
        <ResizablePanel label="Query" minSize={15} className="p-3">
          select * from orders
        </ResizablePanel>
        <ResizablePanel label="Results" minSize={15} className="p-3">
          42 rows
        </ResizablePanel>
        <ResizablePanel label="History" minSize={10} className="p-3">
          Last run 2 minutes ago
        </ResizablePanel>
      </ResizablePanels>
    </div>
  );
}
```

### Three panes

Two handles, each with the least width its panels keep.

```tsx
import { ResizablePanel, ResizablePanels } from "@/components/merino-ui/resizable-panels";

export function Example() {
  return (
    <div className="h-56 w-full overflow-hidden rounded-card border border-hairline bg-surface text-ui-sm">
      <ResizablePanels defaultSizes={[25, 45, 30]} aria-label="Mailbox">
        <ResizablePanel label="Folders" minSize={15} className="p-3">
          <p className="font-(--merino-weight-medium)">Folders</p>
          <p className="text-fg-muted">Inbox, Sent and Archive.</p>
        </ResizablePanel>
        <ResizablePanel label="Messages" minSize={20} className="p-3">
          <p className="font-(--merino-weight-medium)">Messages</p>
          <p className="text-fg-muted">Invoice 4821 from Harbour Coffee.</p>
        </ResizablePanel>
        <ResizablePanel label="Preview" minSize={20} className="p-3">
          <p className="font-(--merino-weight-medium)">Preview</p>
          <p className="text-fg-muted">Thanks for your order of two roasts.</p>
        </ResizablePanel>
      </ResizablePanels>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | ResizablePanels: panels side by side or stacked. |
| `sizes` | `number[]` |  | ResizablePanels: controlled sizes in percent, one per panel, adding up to 100. Pair with onSizesChange. |
| `defaultSizes` | `number[]` |  | ResizablePanels: sizes in percent when uncontrolled. Equal sizes when omitted. |
| `onSizesChange` | `(sizes: number[]) => void` |  | ResizablePanels: called on every step of a drag or key press. |
| `onSizesCommit` | `(sizes: number[]) => void` |  | ResizablePanels: called once when a drag or key press ends. Save the sizes here. |
| `step` | `number` | `1` | ResizablePanels: percent moved by an arrow key. Page Up and Page Down move ten times as much. |
| `handleLabel` | `(before?: string, after?: string) => string` | `"Resize Files and Preview", or "Resize panels" without labels` | ResizablePanels: names each handle by the labels of the panels beside it, for another language. |
| `minSize` | `number` | `10` | ResizablePanel: smallest size in percent the panel can be dragged to. |
| `label` | `string` |  | ResizablePanel: names the panel and its handles, as in "Resize Files and Editor". |
| `className` | `string` |  | Every part: merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Every part: applied to its element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop on both parts; ResizablePanels' points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab, Shift+Tab | Moves between handles. |
| Arrow Left, Arrow Right | Moves a side-by-side handle by one step in the direction of the arrow, in right-to-left pages too. |
| Arrow Up, Arrow Down | Moves a stacked handle by one step; Up moves it up. |
| Page Up, Page Down | Moves the handle by ten steps. |
| Home, End | Moves the handle as far as the minimum sizes of its two panels allow. |

## Accessibility

- Each handle is a Base UI slider with a name such as "Resize Files and Editor" and a value in percent.
- A panel is a group named by its label, so name every panel.
- A handle never squeezes a panel below its minSize, so no content is hidden by a drag.
- The handle's hit area stays 12 px wide, and grows on coarse pointers.

## Motion

The handle line fades to the accent colour over --merino-dur-fast on hover, drag and focus. Panels follow the pointer without animation. With reduced motion the line changes colour at once.

## Responsive

Fills the box it is placed in, so give that box a height. Sizes are percentages and follow the width at any breakpoint.

## Notes for AI

- Wrap ResizablePanels in an element with a height; the group fills it.
- Give every ResizablePanel a label and a minSize, and make sizes add up to 100.
- Persist sizes in onSizesCommit, not onSizesChange, to avoid writing on every step.
- Right-to-left needs only dir="rtl" on the page or on an element around the panels, which puts the first panel on the right; Base UI's DirectionProvider is not needed for it.

## Related

Links to read next; none of them is installed with this item.

- [Slider](https://merino-ui.com/slider/markdown) (`slider`)
- `app-sidebar`
- [Tabs](https://merino-ui.com/tabs/markdown) (`tabs`)

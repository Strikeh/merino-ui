# Context menu

> A menu of commands for one area, opened with a right click, a long press or the keyboard's context-menu key, with the same item parts as the dropdown menu.

Item `context-menu`, kind component, category `overlays`, free (MIT).

## When to use

- Commands for one object, such as a file, a row or a canvas, as a shortcut beside the visible controls.
- Power-user actions that already exist elsewhere on the page.

## When not to use

- The only way to reach an action: right click is hidden on touch and unknown to many people; add a visible button.
- Commands from a button; use a dropdown menu.

## Install

```sh
npx shadcn@latest add @merino-ui/context-menu
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/context-menu.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `dropdown-menu`. npm packages: `@base-ui/react`.

## Usage

```tsx
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/merino-ui/context-menu";

export function FileRow() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="rounded-control border border-(--merino-control-edge) bg-fill px-3 py-2">
        Quarterly report.pdf
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem shortcut="Mod O">Open</ContextMenuItem>
        <ContextMenuItem shortcut="Mod D">Duplicate</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem tone="danger">Delete file</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
```

## Examples

### File list

Each row has its own menu with a shortcut hint and a danger item.

```tsx
"use client";

import { useState } from "react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/merino-ui/context-menu";

const files = ["Quarterly report.pdf", "Brand guidelines.pdf", "Invoice 2041.pdf"];

export function Example() {
  const [last, setLast] = useState("Nothing yet");
  return (
    <div className="grid w-72 gap-2">
      {files.map((file) => (
        <ContextMenu key={file}>
          <ContextMenuTrigger className="rounded-control border border-(--merino-control-edge) bg-fill px-3 py-2 text-ui-base text-fg pointer-coarse:py-3">
            {file}
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem shortcut="Mod O" onClick={() => setLast(`Opened ${file}`)}>
              Open
            </ContextMenuItem>
            <ContextMenuItem shortcut="Mod D" onClick={() => setLast(`Duplicated ${file}`)}>
              Duplicate
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem tone="danger" onClick={() => setLast(`Deleted ${file}`)}>
              Delete file
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      ))}
      <p className="text-ui-sm text-fg-muted" role="status">
        Last action: {last}
      </p>
    </div>
  );
}
```

### Text editing

Cut, Copy, Paste and Select all with key hints; Paste stays disabled until something is cut or copied.

```tsx
"use client";

import { useState } from "react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/merino-ui/context-menu";

export function Example() {
  const [clipboard, setClipboard] = useState("");
  const [last, setLast] = useState("Nothing yet");
  const quote = "Ship the calmer settings page before the March release.";
  return (
    <div className="grid w-80 max-w-full gap-2">
      <ContextMenu>
        <ContextMenuTrigger
          aria-label="Meeting note, right click to edit"
          className="rounded-control border border-(--merino-control-edge) bg-fill p-3 text-ui-base leading-ui-body text-fg"
        >
          {quote}
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem
            shortcut="Mod X"
            onClick={() => {
              setClipboard(quote);
              setLast("Cut the note");
            }}
          >
            Cut
          </ContextMenuItem>
          <ContextMenuItem
            shortcut="Mod C"
            onClick={() => {
              setClipboard(quote);
              setLast("Copied the note");
            }}
          >
            Copy
          </ContextMenuItem>
          <ContextMenuItem
            shortcut="Mod V"
            disabled={clipboard === ""}
            onClick={() => setLast("Pasted the note")}
          >
            Paste
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem shortcut="Mod A" onClick={() => setLast("Selected all text")}>
            Select all
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <p className="text-ui-sm text-fg-muted" role="status">
        Last action: {last}. Paste stays disabled until something is cut or copied.
      </p>
    </div>
  );
}
```

### Move a card

A Move to submenu holds a radio group for the card's column, beside a plain item and a danger item.

```tsx
"use client";

import { useState } from "react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/merino-ui/context-menu";

const columns = ["To do", "In progress", "Done"];

export function Example() {
  const [cards, setCards] = useState([
    { id: "UX-212", title: "Rewrite the invite email", column: "To do" },
    { id: "UX-218", title: "Audit focus rings", column: "In progress" },
    { id: "UX-224", title: "Ship the billing page", column: "Done" },
  ]);
  const move = (id: string, column: string) =>
    setCards((all) => all.map((card) => (card.id === id ? { ...card, column } : card)));
  return (
    <ul className="grid w-80 max-w-full gap-2">
      {cards.map((card) => (
        <li key={card.id}>
          <ContextMenu>
            <ContextMenuTrigger className="grid gap-1 rounded-control border border-(--merino-control-edge) bg-fill px-3 py-2">
              <span className="text-ui-base text-fg">{card.title}</span>
              <span className="text-ui-sm text-fg-muted">
                {card.id} <span className="ms-2">{card.column}</span>
              </span>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuSub>
                <ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
                <ContextMenuSubContent>
                  <ContextMenuRadioGroup
                    value={card.column}
                    onValueChange={(column) => move(card.id, column)}
                  >
                    {columns.map((column) => (
                      <ContextMenuRadioItem key={column} value={column}>
                        {column}
                      </ContextMenuRadioItem>
                    ))}
                  </ContextMenuRadioGroup>
                </ContextMenuSubContent>
              </ContextMenuSub>
              <ContextMenuItem onClick={() => move(card.id, "Done")}>Mark as done</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem
                tone="danger"
                onClick={() => setCards((all) => all.filter((c) => c.id !== card.id))}
              >
                Archive card
              </ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        </li>
      ))}
    </ul>
  );
}
```

### Canvas options

Checkbox and radio items with group labels toggle what the canvas shows.

```tsx
"use client";

import { useState } from "react";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/merino-ui/context-menu";

export function Example() {
  const [grid, setGrid] = useState(true);
  const [rulers, setRulers] = useState(false);
  const [zoom, setZoom] = useState("100");
  return (
    <div className="grid w-80 max-w-full gap-2">
      <ContextMenu>
        <ContextMenuTrigger
          aria-label="Canvas, right click for view options"
          className="grid h-40 place-items-center border border-(--merino-control-edge) bg-surface-sunken text-ui-sm text-fg-muted"
        >
          <span className="flex gap-3">
            <span>Canvas {zoom}%</span>
            {grid ? <span>Grid on</span> : null}
            {rulers ? <span>Rulers on</span> : null}
          </span>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuGroup>
            <ContextMenuLabel>Show</ContextMenuLabel>
            <ContextMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>
              Grid
            </ContextMenuCheckboxItem>
            <ContextMenuCheckboxItem checked={rulers} onCheckedChange={setRulers}>
              Rulers
            </ContextMenuCheckboxItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuGroup>
            <ContextMenuLabel>Zoom</ContextMenuLabel>
            <ContextMenuRadioGroup value={zoom} onValueChange={setZoom}>
              <ContextMenuRadioItem value="50">50%</ContextMenuRadioItem>
              <ContextMenuRadioItem value="100">100%</ContextMenuRadioItem>
              <ContextMenuRadioItem value="200">200%</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuGroup>
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `open` | `boolean` |  | ContextMenu: controlled state. Pair with onOpenChange. |
| `defaultOpen` | `boolean` |  | ContextMenu: initial state when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` |  | ContextMenu: called when it should open or close. |
| `ContextMenuContent: side` | `"top" \| "right" \| "bottom" \| "left"` | `"bottom"` | Preferred side of the pointer. Flips when there is no room. Defaults to bottom. |
| `ContextMenuSubContent: side` | `"top" \| "right" \| "bottom" \| "left"` | `"right"` | Preferred side of its trigger item. Defaults to right, and to left in right-to-left pages. |
| `align` | `"start" \| "center" \| "end"` | `"start"` | ContextMenuContent: alignment against the pointer. |
| `sideOffset` | `number` | `2` | ContextMenuContent: gap to the pointer in px. |
| `container` | `HTMLElement \| ref` |  | ContextMenuContent: mount point. Use it to inherit a themed subtree. |
| `tone` | `"default" \| "danger"` | `"default"` | ContextMenuItem: use danger for a destructive command, such as Delete file. |
| `icon` | `ReactNode` |  | ContextMenuItem and ContextMenuSubTrigger: icon before the label. Decorative: the label names the item. |
| `shortcut` | `string` |  | ContextMenuItem: key hint shown at the end, such as "Mod R": ⌘R on a Mac and Ctrl R elsewhere. It documents a shortcut; it does not create one. |
| `checked` | `boolean` |  | ContextMenuCheckboxItem: controlled state. Pair with onCheckedChange; defaultChecked starts it on. |
| `value` | `string` |  | ContextMenuRadioGroup: controlled value, with defaultValue and onValueChange; ContextMenuRadioItem: its own value. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | ContextMenuTrigger and every item: render your own element. |
| `className` | `string` |  | Every part: merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Every part: applied to its element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop on every part; ContextMenuContent's points at the menu element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Context-menu key, Shift+F10 | Opens the menu from the focused trigger area. |
| Tab | Moves focus to the trigger area; it is in the tab order. |
| ArrowDown, ArrowUp, Home, End | Moves between items, skipping disabled ones. |
| Letters | Jumps to the next item starting with the letters typed. |
| ArrowRight, ArrowLeft | Opens a nested menu; closes it again. The two swap in right-to-left pages, where it opens to the left. |
| Enter, Space | Runs the focused item and closes the menu; checkbox and radio items stay open. |
| Escape | Closes the menu and returns focus to the trigger area. |

## Accessibility

- Popup has role=menu; items are menuitem, menuitemcheckbox or menuitemradio, with aria-disabled when disabled.
- The trigger area is focusable, so a keyboard user opens the menu with the context-menu key or Shift+F10. Give it an aria-label when it has no text.
- Right click and long press are shortcuts: keep every command reachable from a visible control too.
- Focus returns to the trigger area when the menu closes.

## Motion

The popup scales from --merino-enter-scale and fades in over --merino-enter-fade with --merino-spring-enter, and leaves faster. With reduced motion there is no scale, only a short fade.

## Responsive

The menu opens at the pointer and flips to stay inside the viewport with 8 px of padding; a long press opens it on touch screens. Items reach 44 px on coarse pointers.

## Notes for AI

- Compose ContextMenu, ContextMenuTrigger, ContextMenuContent and ContextMenuItem; the trigger is the area people right click.
- Items are the dropdown menu's item parts under context names: icon, shortcut and tone="danger" work the same way.
- Never make a context menu the only route to a command; mirror it with a visible button or a dropdown menu.
- Give a trigger area without text an aria-label.

## Related

Links to read next; none of them is installed with this item.

- [Dropdown menu](https://merino-ui.com/dropdown-menu/markdown) (`dropdown-menu`)
- `command-menu`
- [Popover](https://merino-ui.com/popover/markdown) (`popover`)

# Toggle

> A button that stays on until pressed again, alone or in a group where one or several stay on.

Item `toggle`, kind component, category `actions`, free (MIT).

## When to use

- A control that applies or removes something and shows that it is applied, such as Bold or Mute.
- A small set of related options where one or several stay on, through ToggleGroup.

## When not to use

- A setting in a form; use the switch or a checkbox.
- Choosing among many values; use a select or radio group.
- A change that is saved elsewhere, such as Follow or Invite; use Latch button.

## Install

```sh
npx shadcn@latest add @merino-ui/toggle
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/toggle.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Toggle, ToggleGroup, ToggleGroupItem } from "@/components/merino-ui/toggle";

export function Controls() {
  return (
    <div className="flex items-center gap-3">
      <Toggle pressedLabel="Muted">Mute</Toggle>
      <ToggleGroup aria-label="View" defaultValue={["list"]}>
        <ToggleGroupItem value="list">List</ToggleGroupItem>
        <ToggleGroupItem value="board">Board</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
```

## Examples

### Mute

A toggle that changes its label while pressed.

```tsx
import { Toggle } from "@/components/merino-ui/toggle";

export function Example() {
  return (
    <Toggle defaultPressed pressedLabel="Muted">
      Mute
    </Toggle>
  );
}
```

### View

A controlled group where one view stays on.

```tsx
"use client";

import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/merino-ui/toggle";

export function Example() {
  const [view, setView] = useState(["list"]);
  return (
    <ToggleGroup aria-label="View" value={view} onValueChange={setView}>
      <ToggleGroupItem value="list">List</ToggleGroupItem>
      <ToggleGroupItem value="board">Board</ToggleGroupItem>
      <ToggleGroupItem value="calendar">Calendar</ToggleGroupItem>
    </ToggleGroup>
  );
}
```

### Text style

A multiple group where several styles stay on.

```tsx
import { ToggleGroup, ToggleGroupItem } from "@/components/merino-ui/toggle";

export function Example() {
  return (
    <ToggleGroup aria-label="Text style" multiple defaultValue={["bold"]}>
      <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
      <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
      <ToggleGroupItem value="underline">Underline</ToggleGroupItem>
    </ToggleGroup>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `pressed` | `boolean` |  | Controlled state of a Toggle. Pair with onPressedChange. |
| `defaultPressed` | `boolean` | `false` | Initial state of an uncontrolled Toggle. |
| `onPressedChange` | `(pressed: boolean) => void` |  | Called when a Toggle changes. |
| `pressedLabel` | `ReactNode` |  | Shown instead of the children while pressed. |
| `iconOnly` | `boolean` | `false` | Square control for an icon. Always pass aria-label. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Height from the control height tokens. On a group it sets every item. |
| `value` | `string[]` |  | ToggleGroup: controlled values of the pressed items. Pair with onValueChange. |
| `defaultValue` | `string[]` |  | ToggleGroup: initial values when uncontrolled. |
| `onValueChange` | `(value: string[]) => void` |  | ToggleGroup: called when the pressed items change. |
| `multiple` | `boolean` | `false` | ToggleGroup: lets several items stay on. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | ToggleGroup: direction of the items and of the arrow keys. |
| `aria-label` | `string` |  | ToggleGroup: required. Names the group. |
| `disabled` | `boolean` | `false` | Blocks presses and removes the control from the tab order. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLButtonElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Enter, Space | Presses the focused toggle. |
| Tab | Moves focus into the group, then out; a group is one Tab stop. |
| ArrowRight, ArrowLeft | In a group: moves focus to the item on that side, in right-to-left pages too, and loops at the ends. |
| ArrowDown, ArrowUp | In a vertical group: moves focus between items. |

## Accessibility

- A Toggle is a button with aria-pressed; a group has role group and a required aria-label.
- The on state does not rely on colour alone: it adds a border held to 3:1 against the surface.
- If the label changes with the state, keep the same action in both, such as Mute and Muted, so aria-pressed is not contradicted.

## Motion

Press scales to --merino-button-press-scale; in a group the pressed item shrinks inside a bar that stays still. Colours fade over --merino-dur-fast. With reduced motion the scale is 1.

## Responsive

Width follows the content; height follows the size token and grows to the 44 px hit target on touch devices.

## Notes for AI

- Use Toggle for one on or off control and ToggleGroup for a set; pass multiple when several may be on.
- ToggleGroup values are arrays, even in single mode.
- Do not use a toggle where a form needs a submitted value; use the switch.
- Pass aria-label on every ToggleGroup and on every iconOnly item.

## Related

Links to read next; none of them is installed with this item.

- [Switch](https://merino-ui.com/switch/markdown) (`switch`)
- [Button group](https://merino-ui.com/button-group/markdown) (`button-group`)
- [Toolbar](https://merino-ui.com/toolbar/markdown) (`toolbar`)

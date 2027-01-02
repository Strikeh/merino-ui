# Press

> Any pressable surface scales down slightly while held and springs back on release.

Item `press`, kind motion, category `motion`, free (MIT).

## When to use

- A card, tile or custom control that is clickable and should feel physical.
- Any element that should dip under a finger or cursor.

## When not to use

- The Merino UI action control, which already presses.
- Text links and rows in dense tables, where movement is distracting.

## Install

```sh
npx shadcn@latest add @merino-ui/press
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/press.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`.

Import components/merino-ui/motion/press.css in your global stylesheet, after merino-ui.css.

## Usage

```tsx
"use client";

import "@/components/merino-ui/motion/press.css";

export function Tile({ title, onOpen }: { title: string; onOpen: () => void }) {
  return (
    <button type="button" data-merino-press onClick={onOpen}>
      {title}
    </button>
  );
}
```

## Examples

### Pressable tile

A whole tile is the button, so the whole tile presses.

```tsx
import "@/components/merino-ui/motion/press.css";

export function Example() {
  return (
    <button
      type="button"
      data-merino-press
      className="w-48 rounded-card border border-hairline bg-surface p-4 text-left text-ui-sm"
    >
      Open the project
    </button>
  );
}
```

### Link that presses

A link styled as a button presses the same way.

```tsx
import "@/components/merino-ui/motion/press.css";

export function Example() {
  return (
    <a
      href="#start"
      data-merino-press
      className="inline-flex h-8 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm pointer-coarse:min-h-(--merino-hit-min)"
    >
      Get started
    </a>
  );
}
```

## API

| Name | Type | Notes |
| --- | --- | --- |
| `data-merino-press` | `attribute` | Put it on the pressable element. |
| `aria-disabled / disabled` | `attribute` | A disabled element does not press. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- The press changes only the scale; focus rings, labels and hit areas are untouched.
- Do not use press as the only sign that something happened; confirm with state or text.

## Motion

Scales to --merino-button-press-scale over --merino-button-press-in with --merino-button-press-ease while pressed, the same 0.97 over 120 ms ease-out a Button uses, and returns over --merino-dur-fast. With reduced motion (system setting or data-motion="reduced") it does not move at all.

## Responsive

Independent of width. The scale is a ratio, so large cards press by a larger distance than small buttons.

## Notes for AI

- Add data-merino-press to buttons, links and cards that are pressable. Do not add it to a Merino UI Button.
- Keep touch targets at least 24 by 24 CSS pixels; the press never shrinks the hit area.

## Related

Links to read next; none of them is installed with this item.

- [Busy button](https://merino-ui.com/busy-button/markdown) (`busy-button`)
- [Icon swap](https://merino-ui.com/icon-swap/markdown) (`icon-swap`)
- [Check draw](https://merino-ui.com/check-draw/markdown) (`check-draw`)

## Used by

Items whose own motion follows this recipe. A link only: the recipe is not part of their install.

- [Button](https://merino-ui.com/button/markdown) (`button`)
- [Async button](https://merino-ui.com/async-button/markdown) (`async-button`)
- [Button group](https://merino-ui.com/button-group/markdown) (`button-group`)
- [Copy button](https://merino-ui.com/copy-button/markdown) (`copy-button`)
- [Icon button](https://merino-ui.com/icon-button/markdown) (`icon-button`)
- [Social button](https://merino-ui.com/social-button/markdown) (`social-button`)
- [Split button](https://merino-ui.com/split-button/markdown) (`split-button`)
- [Theme toggle](https://merino-ui.com/theme-toggle/markdown) (`theme-toggle`)
- [Toggle](https://merino-ui.com/toggle/markdown) (`toggle`)
- [Toolbar](https://merino-ui.com/toolbar/markdown) (`toolbar`)
- `confirm-button`
- `selection-bar`
- [Back to top](https://merino-ui.com/back-to-top/markdown) (`back-to-top`)

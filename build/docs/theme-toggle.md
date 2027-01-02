# Theme toggle

> Chooses system, light or dark in three looks, remembers the choice and sets data-theme.

Item `theme-toggle`, kind component, category `actions`, free (MIT).

## When to use

- A header or settings control that lets a person pick light, dark or system.
- When the page follows the foundation's data-theme switch.

## When not to use

- A choice of accent or radius; those are other foundation switches.
- Server-rendered pages that must not flash; also set the attribute early with a script.

## Install

```sh
npx shadcn@latest add @merino-ui/theme-toggle
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/theme-toggle.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `icon-button`, `toggle`.

## Usage

```tsx
import { ThemeToggle } from "@/components/merino-ui/theme-toggle";

export function Header() {
  return <ThemeToggle look="icons" />;
}
```

## Examples

### Segmented

Three labelled segments with an icon each.

```tsx
import { ThemeToggle } from "@/components/merino-ui/theme-toggle";

export function Example() {
  return <ThemeToggle look="segmented" />;
}
```

### Cycle

One icon button that steps through system, light and dark.

```tsx
import { ThemeToggle } from "@/components/merino-ui/theme-toggle";

export function Example() {
  return <ThemeToggle look="cycle" />;
}
```

### Scoped preview

A controlled toggle that themes one panel, not the page.

```tsx
"use client";

import { useState } from "react";
import { ThemeToggle, type ThemeChoice } from "@/components/merino-ui/theme-toggle";

// Scoped to one panel, so the page around it keeps its own theme.
export function Example() {
  const [panel, setPanel] = useState<HTMLElement | null>(null);
  const [choice, setChoice] = useState<ThemeChoice>("dark");
  return (
    <div
      ref={setPanel}
      className="flex flex-col gap-3 rounded-card border border-hairline bg-bg p-4 text-fg"
    >
      <ThemeToggle
        look="icons"
        value={choice}
        onValueChange={setChoice}
        target={panel}
        storageKey={null}
      />
      <p className="text-ui-sm text-fg-muted">Preview in {choice}.</p>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `look` | `"segmented" \| "icons" \| "cycle"` | `"segmented"` | Three labelled segments, three icon segments, or one button. |
| `value` | `"system" \| "light" \| "dark"` |  | Controlled choice. Pair with onValueChange. |
| `defaultValue` | `"system" \| "light" \| "dark"` | `"system"` | Initial choice when uncontrolled and nothing is stored. |
| `onValueChange` | `(value) => void` |  | Called when the person picks a theme. |
| `storageKey` | `string \| null` | `"merino-theme"` | Where the choice is kept in localStorage. Null keeps nothing. |
| `target` | `HTMLElement \| null` |  | The element that receives data-theme. Defaults to the html element; null waits. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Same sizes as the button. |
| `container` | `HTMLElement \| ref` |  | Cycle look: mount point of the tooltip, to inherit a themed subtree, such as the one target themes. |
| `labels` | `Partial<ThemeToggleLabels>` |  | The words of its own, for another language: system, light, dark, group (names the three segments), cycle (current, next) and changed (current) for the cycle look. Left out, a word is English, such as "System" or "Theme: Dark. Switch to light". |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves focus into the segments, or to the cycle button. |
| ArrowRight, ArrowLeft | Segmented and icons: moves focus between the options. |
| Enter, Space | Picks the focused option, or steps the cycle button to the next theme. |

## Accessibility

- The segments are a toggle group named Theme; each icon option has its own name.
- The cycle button's name states the current theme and the next one, and a polite live region announces the change.
- System removes data-theme, so the foundation follows the system setting.

## Motion

The segments follow the toggle's press and fill; the cycle icons trade places with the icon-swap recipe. The theme itself changes at once, with no page transition. With reduced motion the scale is 1 and only fades remain.

## Responsive

The segmented look is about 280 px wide; use the icons or cycle look in a narrow header.

## Notes for AI

- Under system the attribute is removed; do not set data-theme="system".
- The first render shows the default; read the stored choice early with a script to avoid a flash.
- Pass target to theme one panel instead of the page.
- Pass storageKey={null} in previews so they remember nothing.

## Related

Links to read next; none of them is installed with this item.

- [Toggle](https://merino-ui.com/toggle/markdown) (`toggle`)
- [Icon button](https://merino-ui.com/icon-button/markdown) (`icon-button`)
- [Switch](https://merino-ui.com/switch/markdown) (`switch`)

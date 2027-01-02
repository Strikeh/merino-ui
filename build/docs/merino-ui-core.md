# Merino UI core

> Shared code every Merino UI item imports: the cn class merger, UiProvider for swapping the link and image components, FigureText for figures with rolling digits, SkipLink for the first stop of a page, the key names of a shortcut, the surface a popup takes from its opener, and the shared fold, list-detail, controllable-state, reduced-motion, error-nudge and direction hooks.

Item `merino-ui-core`, kind foundation, category `foundation`, free (MIT).

## When to use

- Never directly: installing any Merino UI item installs this once, next to the item, in the same folder.
- Import cn, UiProvider or the hooks from the core folder when you write your own component that should behave like a Merino UI item.

## When not to use

- Do not copy these files into other folders; items import them by a relative path that expects components/merino-ui/core.
- Do not edit them per project; fork the item you need instead, so updates stay mergeable.

## Install

```sh
npx shadcn@latest add @merino-ui/merino-ui-core
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/merino-ui-core.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. npm packages: `clsx`, `tailwind-merge`.

## Usage

```tsx
"use client";

import { cn, UiProvider, useControllableState } from "@/components/merino-ui/core";

export function Panel({ active }: { active: boolean }) {
  const [open, setOpen] = useControllableState({ defaultValue: false });
  return (
    <UiProvider>
      <button
        type="button"
        className={cn("p-2", active && "bg-accent")}
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Open"}
      </button>
    </UiProvider>
  );
}
```

## API

| Name | Type | Notes |
| --- | --- | --- |
| `cn` | `(...inputs: ClassValue[]) => string` | Joins class names and resolves Tailwind conflicts; knows the Merino UI token utilities. |
| `UiProvider` | `({ components?, keyNames?, children }) => JSX` | Replaces the Link and Image components items render, for example with next/link and next/image. keyNames gives the words for keys in shortcuts, such as { ctrl: "Strg", delete: "Entf" }. |
| `FigureText` | `({ text, digit: (digit) => ReactNode }) => JSX` | A formatted figure whose digits you draw as boxes, such as rolling ones, in the order the same text has on a left-to-right or a right-to-left page. Put it in a row with white-space nowrap or pre. |
| `SkipLink` | `({ to, children }) => JSX` | A link unseen until it takes focus that moves to the element whose id is to; give that element tabIndex={-1}. Put it first on the page. |
| `useFold` | `(ref?: Ref, shared?: string) => RefCallback` | The ref of a panel that folds, with the foldRows and foldContent classes: it reads the content's height before the panel moves, so a tall panel takes up to 1.4 times the time. foldTurn is the chevron's turn on the same time and foldArrives a panel put in the page already open. |
| `useListDetail` | `() => { open, show, listRef, detailRef }` | For a list beside its detail where a narrow page shows one at a time: show(true) opens the detail, show(false) goes back, and focus follows the pane that replaced the other. |
| `useControllableState` | `({ value?, defaultValue, onChange? }) => [value, setValue]` | Controlled when value is passed, uncontrolled otherwise. |
| `usePrefersReducedMotion` | `() => boolean` | True when the person asked for reduced motion; false on the server. |
| `useElementDirection` | `(inherited: "ltr" \| "rtl", ref?: Ref) => [direction, ref]` | The direction the page gives the element that takes the ref, for a Base UI DirectionProvider around a part that turns round on a right-to-left page. Pass Base UI's useDirection() as inherited, and the element's own ref when it has one. |
| `lineDirection` | `(text: ReactNode) => "ltr" \| undefined` | The dir of a span around a line that is English until a caller replaces it, so an opening digit and a closing full stop keep their place on a right-to-left page. Undefined for text with a Hebrew, Arabic or other right-to-left letter, which follows the page. |
| `scrollToFocusedItem` | `(event: FocusEvent) => void` | The onFocus of a list whose arrow keys move focus: scrolls the item that takes keyboard focus fully into view in any scroll container; a mouse press moves nothing. |
| `takeOpenerSurface` | `(popup: HTMLElement \| null, owner?: unknown) => void` | The ref of the element a popup of your own mounts in a portal: it gets the data-surface and data-glass of the region that opened it, so a menu opened on glass is glass. Pass owner for a popup placed at an anchor or one no control names: an element, a ref, a virtual element or a function returning one. |
| `moveCaretToEdge` | `(event: KeyboardEvent) => void` | The onKeyDown of a Base UI combobox input: Home and End put the caret at the start or the end of the text and scroll it into view, in every browser and on a right-to-left page too. Other keys stay with Base UI. |
| `platformScript` | `string` | An inline script for the head of a page a server renders. It marks <html> with data-platform="mac" on an Apple device before the first paint, so Kbd shows ⌘ there from the first frame. A data-platform the server set stays. |
| `ariaKeyShortcuts` | `(shortcut: string \| string[]) => string` | The aria-keyshortcuts value of a shortcut written as Kbd takes it: "Mod K" gives "Control+K Meta+K". |
| `shortcutKeys` | `(shortcut: string \| string[]) => string[]` | The keys of a shortcut written as one string: "Mod K" and "Mod+K" both give Mod and K. |
| `findableSliderInput` | `(input: HTMLInputElement \| null) => void` | The inputRef of a Base UI Slider thumb: a screen reader that asks what stands at the thumb finds the slider, and presses stay with Base UI. |
| `findableScrollingSliderInput` | `(input: HTMLInputElement \| null) => void` | findableSliderInput for a slider drawn over content a swipe should still scroll, such as a whole chart: a touch stays the page's. |
| `sliderFingerGuard` | `string` | Classes for the thumb around that input: on a touch screen a finger that lands just beside the thumb stays on what it touched, so a swipe there scrolls the page. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Holds no UI of its own; the accessibility of items is documented on each item.

## Motion

The shared fold opens over --merino-open-fold and closes over --merino-close-fold, longer for a tall panel; its content fades and comes down with it. With reduced motion (system setting or data-motion="reduced") the height changes at once, the content only fades in and a fold closes at once. usePrefersReducedMotion reads the media query for code that animates in JavaScript.

## Responsive

Not applicable.

## Notes for AI

- Do not list or install this item on its own; every component's registryDependencies already pull it.
- Imports of the form ./core resolve inside components/merino-ui; no tsconfig alias is needed.

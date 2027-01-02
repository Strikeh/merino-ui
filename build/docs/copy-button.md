# Copy button

> Copies a value, says Copied for 2 seconds, and says plainly when the clipboard refuses.

Item `copy-button`, kind component, category `actions`, free (MIT).

## When to use

- Copying a link, a code snippet, a token or an id.
- Beside text a person would otherwise select by hand.

## When not to use

- Anything that is not text; the clipboard write is text only.
- A secret that should not be shown on screen at all.

## Install

```sh
npx shadcn@latest add @merino-ui/copy-button
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/copy-button.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `button`, `icon-button`.

## Usage

```tsx
import { CopyButton } from "@/components/merino-ui/copy-button";

export function InviteLink({ url }: { url: string }) {
  return <CopyButton value={url} copyLabel="Copy link" />;
}
```

## Examples

### Invite link

A labelled copy button beside the link it copies.

```tsx
import { CopyButton } from "@/components/merino-ui/copy-button";

export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <code className="rounded-control bg-surface-sunken px-2 py-1 font-code text-ui-sm">
        merino-ui.com/invite/9d2f
      </code>
      <CopyButton value="https://merino-ui.com/invite/9d2f" copyLabel="Copy link" />
    </div>
  );
}
```

### Icon only

The same button as an icon with a tooltip inside a code block.

```tsx
import { CopyButton } from "@/components/merino-ui/copy-button";

export function Example() {
  return (
    <div className="flex items-center gap-2 rounded-control border border-(--merino-control-edge) bg-fill px-3 py-1.5">
      <code className="font-code text-ui-sm">pnpm dlx shadcn@latest add button</code>
      <CopyButton value="pnpm dlx shadcn@latest add button" iconOnly size="sm" />
    </div>
  );
}
```

### Computed value

A function that returns the text at the moment of the press.

```tsx
"use client";

import { CopyButton } from "@/components/merino-ui/copy-button";

export function Example() {
  return (
    <CopyButton
      value={() => new Date().toISOString()}
      copyLabel="Copy timestamp"
      copiedLabel="Timestamp copied"
    />
  );
}
```

### Nothing to copy

Disabled while there is no text to copy yet.

```tsx
import { CopyButton } from "@/components/merino-ui/copy-button";

export function Example() {
  return (
    <div className="flex items-center gap-3">
      <span className="text-ui-base text-fg-muted">No invite link yet</span>
      <CopyButton value="" copyLabel="Copy link" disabled />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `value` | `string \| (() => string)` |  | The text to copy, or a function that returns it at the press. |
| `copyLabel` | `string` | `"Copy"` | Label before copying. |
| `copiedLabel` | `string` | `"Copied"` | Label after a successful copy, for 2000 ms. |
| `failedLabel` | `string` | `"Could not copy"` | Label when the clipboard refuses the write. |
| `iconOnly` | `boolean` | `false` | Shows only the icon, through the icon button; the current label is its name. |
| `onCopyResult` | `(copied: boolean) => void` |  | Called after each attempt with whether the clipboard accepted it. |
| `variant` | `"primary" \| "secondary" \| "ghost" \| "destructive" \| "soft" \| "link"` | `"secondary"` | Same looks as the button. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Same sizes as the button. |
| `container` | `HTMLElement \| ref` |  | Icon only: mount point of the tooltip, to inherit a themed subtree. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Enter, Space | Copies the value. |
| Tab | Moves focus to the button. |

## Accessibility

- The visible label is the name, and the three labels share one width, so the button does not move.
- A polite live region announces Copied or Could not copy.
- The icon is decorative; the failed state also changes its text, never colour alone.

## Motion

The icon trades places with the check or the cross using the icon-swap recipe's scale, blur and fade, and the label with the text-swap recipe's rise and fade, from motion tokens. With reduced motion only the fades remain.

## Responsive

Width follows the longest of the three labels; the icon-only look is a square.

## Notes for AI

- The clipboard needs a secure context (https or localhost) and a user press.
- Pass a function as value when the text is computed or large.
- Replace the labels for other languages.
- onCopyResult is the place to track success; failure is already shown.

## Related

Links to read next; none of them is installed with this item.

- [Icon button](https://merino-ui.com/icon-button/markdown) (`icon-button`)
- [Button](https://merino-ui.com/button/markdown) (`button`)
- [Async button](https://merino-ui.com/async-button/markdown) (`async-button`)

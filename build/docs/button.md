# Button

> The action control: six looks, three sizes, a loading state that keeps the layout, and a render prop to turn it into a link.

Item `button`, kind component, category `actions`, free (MIT).

## When to use

- Any action a person triggers: submit, save, open, cancel, confirm, delete.
- Use render={<a href=... />} for a navigation that should look like a button.

## When not to use

- To switch a setting on or off; use the switch.
- For plain navigation inside text; use a link.

## Install

```sh
npx shadcn@latest add @merino-ui/button
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/button.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `kbd`. npm packages: `@base-ui/react`.

## Usage

```tsx
"use client";

import { Button } from "@/components/merino-ui/button";

export function SaveBar({ saving, onSave }: { saving: boolean; onSave: () => void }) {
  return (
    <div className="flex gap-2">
      <Button variant="primary" loading={saving} onClick={onSave}>
        Save changes
      </Button>
      <Button variant="ghost">Cancel</Button>
      <Button render={<a href="/docs" />}>Read the docs</Button>
    </div>
  );
}
```

## Examples

### Looks and sizes

Primary is the one main action of a view. Small is for dense rows, large for the main action of a page.

```tsx
import { Button } from "@/components/merino-ui/button";

export function Example() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="soft">Soft</Button>
        <Button variant="link">Link</Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="primary" size="sm">
          Small
        </Button>
        <Button variant="primary" size="md">
          Medium
        </Button>
        <Button variant="primary" size="lg">
          Large
        </Button>
      </div>
    </div>
  );
}
```

### Icons

Before the label, after it, or alone; an icon-only button needs an aria-label.

```tsx
import { Button } from "@/components/merino-ui/button";

export function Example() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M8 3v10M3 8h10" />
        </svg>
        New project
      </Button>
      <Button variant="primary">
        Continue to payment
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4 [[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:-scale-x-100"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 8h10M9 4l4 4-4 4" />
        </svg>
      </Button>
      <Button render={<a href="https://example.com/status" target="_blank" rel="noreferrer" />}>
        Service status
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4 text-fg-muted [[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:-scale-x-100"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5.5 10.5 11 5M6 5h5v5" />
        </svg>
        <span className="sr-only">(opens in a new tab)</span>
      </Button>
      <Button iconOnly aria-label="Add item">
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M8 3v10M3 8h10" />
        </svg>
      </Button>
      <Button iconOnly variant="ghost" aria-label="More actions">
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="currentColor">
          <circle cx="3" cy="8" r="1.25" />
          <circle cx="8" cy="8" r="1.25" />
          <circle cx="13" cy="8" r="1.25" />
        </svg>
      </Button>
    </div>
  );
}
```

### Loading state

A primary button that keeps its width and ignores presses while a request runs.

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/merino-ui/button";

export function Example() {
  const [saving, setSaving] = useState(false);
  return (
    <Button
      variant="primary"
      loading={saving}
      onClick={() => {
        setSaving(true);
        window.setTimeout(() => setSaving(false), 1500);
      }}
    >
      {saving ? "Saving" : "Save changes"}
    </Button>
  );
}
```

### Link that looks like a button

The render prop swaps the root element for an anchor and keeps the button styling.

```tsx
import { Button } from "@/components/merino-ui/button";

export function Example() {
  return (
    <Button variant="secondary" render={<a href="/docs/installation" />}>
      Read the installation guide
    </Button>
  );
}
```

### Full width on a phone

w-full below sm stacks the buttons with the main action last, nearest the thumb; from sm up they sit at the end.

```tsx
import { Button } from "@/components/merino-ui/button";

export function Example() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-2 sm:flex-row sm:justify-end">
      <Button className="w-full sm:w-auto">Keep editing</Button>
      <Button variant="primary" className="w-full sm:w-auto">
        Publish article
      </Button>
    </div>
  );
}
```

### Social sign-in

The Social button builds on this one and adds each provider's mark, colours and words.

Also needs `social-button`: `npx shadcn@latest add @merino-ui/social-button`.

```tsx
import { SocialButton } from "@/components/merino-ui/social-button";

export function Example() {
  return (
    <div className="flex w-full max-w-80 flex-col gap-3">
      <SocialButton provider="google" action="continue" />
      <SocialButton provider="facebook" variant="filled" action="continue" />
      <SocialButton provider="apple" variant="filled" action="continue" />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `"primary" \| "secondary" \| "ghost" \| "destructive" \| "soft" \| "link"` | `"secondary"` | Defaults to secondary. Use one primary per view. Soft is an accent-subtle fill with accent text and no border; link has no box, accent text and an underline, and keeps the press. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Defaults to md. Height comes from the control height tokens. |
| `iconOnly` | `boolean` | `false` | Square control. Always pass aria-label. |
| `loading` | `boolean` | `false` | Ignores presses, sets aria-busy, keeps focus and width. |
| `count` | `number` |  | A tabular pill after the label. It is read as part of the name, such as "Inbox 12". |
| `countTone` | `"neutral" \| "danger"` | `"neutral"` | Danger marks a count that needs attention now: red, or white with a red number on primary and destructive. A disabled button shows the neutral count. |
| `shortcut` | `string` |  | A mono key hint, such as "Mod K": ⌘K on a Mac and Ctrl K elsewhere. Sets aria-keyshortcuts. It binds no key; the caller owns the handler. |
| `disabled` | `boolean` | `false` | Blocks presses and removes the button from the tab order. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders another element, such as a link, with the button's props and hooks. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Enter, Space | Presses the button. |
| Tab | Moves focus to the button; disabled buttons are skipped. |

## Accessibility

- Native button element, so role, focus and activation come from the platform.
- Loading sets aria-busy and keeps the label in the accessibility tree.
- Icon-only buttons need an aria-label.
- Touch devices get a 44 px minimum hit area; the focus ring shows on keyboard focus only.
- A count is part of the accessible name. A shortcut is exposed through aria-keyshortcuts and its hint is hidden from the name; the button binds no key.

## Motion

Press scales to --merino-button-press-scale and colours fade over --merino-dur-fast, on every look, link included. With reduced motion the scale is 1 and the spinner stops; only colour changes remain.

## Responsive

Width follows the content; height follows the size token and grows to the 44 px hit target on touch devices.

## Notes for AI

- Use variant="primary" once per view, secondary for the rest.
- Set loading while a request runs; do not also set disabled.
- For a link that looks like a button use render, not an anchor inside a button.
- Restyle through the --merino-button-* hooks, not by editing the item.
- Use soft for a secondary call to action and link for an inline action; they are not for the one main action, which stays primary.
- Use countTone="danger" only for a count that needs attention now.
- count and shortcut are display only: the button binds no key, so add the key handler yourself.

## Related

Links to read next; none of them is installed with this item.

- [Icon button](https://merino-ui.com/icon-button/markdown) (`icon-button`)
- [Button group](https://merino-ui.com/button-group/markdown) (`button-group`)
- [Split button](https://merino-ui.com/split-button/markdown) (`split-button`)

# Separator

> A hairline that divides content, horizontal or vertical, with an optional label such as "or continue with email".

Item `separator`, kind component, category `layout`, free (MIT).

## When to use

- Dividing two groups of content that belong to the same surface.
- Splitting inline groups, such as toolbar sections or a row of links, with a vertical line.
- Offering an alternative route, such as sign in with a provider or with email, with a labelled line.

## When not to use

- Spacing alone can separate the groups; use a gap.
- A list of rows that each need a line; give the rows a border or use a table.
- Decoration with no meaning for assistive technology; use a border on the element.

## Install

```sh
npx shadcn@latest add @merino-ui/separator
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/separator.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Separator } from "@/components/merino-ui/separator";

export function SignInDivider() {
  return (
    <div className="grid gap-4">
      <button type="button">Continue with Google</button>
      <Separator label="or continue with email" />
      <input aria-label="Email address" type="email" />
    </div>
  );
}
```

## Examples

### Sign-in divider

A labelled line between a provider button and an email field.

```tsx
import { Separator } from "@/components/merino-ui/separator";

export function Example() {
  return (
    <div className="grid max-w-xs gap-4 text-ui-base text-fg">
      <button
        type="button"
        className="h-9 rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
      >
        Continue with Google
      </button>
      <Separator label="or continue with email" />
      <input
        aria-label="Email address"
        type="email"
        placeholder="you@example.com"
        className="h-9 rounded-button border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-3 pointer-coarse:min-h-(--merino-hit-min)"
      />
    </div>
  );
}
```

### Toolbar groups

A vertical line splits two groups of tools in one toolbar.

```tsx
import { Separator } from "@/components/merino-ui/separator";

export function Example() {
  return (
    <div
      role="toolbar"
      aria-label="Text formatting"
      className="flex h-9 items-center gap-2 rounded-card border border-hairline px-2 text-ui-sm text-fg"
    >
      <span>Bold</span>
      <span>Italic</span>
      <Separator orientation="vertical" className="my-2" />
      <span>Left</span>
      <span>Centre</span>
      <span>Right</span>
    </div>
  );
}
```

### Section break

A plain horizontal line between two sections of one card.

```tsx
import { Separator } from "@/components/merino-ui/separator";

export function Example() {
  return (
    <article className="grid max-w-sm gap-3 text-ui-base text-fg">
      <h3 className="font-(--merino-weight-medium)">Order 4821</h3>
      <p className="text-fg-muted">Two roasts, one grinder. Delivered on 12 March.</p>
      <Separator />
      <h3 className="font-(--merino-weight-medium)">Billing</h3>
      <p className="text-fg-muted">Paid by card ending in 4242.</p>
    </article>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Direction of the line. A vertical separator stretches to the height of its flex row. |
| `label` | `ReactNode` |  | Text centred between two lines. Horizontal only; a text label also names the separator. |
| `className` | `string` |  | Merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop that points at the root element. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Renders role=separator with aria-orientation set to horizontal or vertical.
- The line and the label text are presentational; a text label becomes the aria-label unless you pass one.
- It is never a tab stop.

## Motion

None. A separator is static, so reduced motion changes nothing.

## Responsive

A horizontal separator fills the width of its container; a vertical one fills the height of its flex row.

## Notes for AI

- A vertical separator needs a parent with a height, such as a flex row with items-center and a fixed height.
- Pass label only on a horizontal separator; keep it to a few words in sentence case.
- Use it for a real division in the content; do not stack it between every row.

## Related

Links to read next; none of them is installed with this item.

- [Card](https://merino-ui.com/card/markdown) (`card`)
- [Accordion](https://merino-ui.com/accordion/markdown) (`accordion`)
- [Tabs](https://merino-ui.com/tabs/markdown) (`tabs`)

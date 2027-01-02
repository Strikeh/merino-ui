# Button group

> Buttons joined under one frame with hairline dividers, across or down, with an optional text part.

Item `button-group`, kind component, category `actions`, free (MIT).

## When to use

- A few related actions or choices that read as one control, such as a time range or a pager.
- When a unit or a count belongs beside the buttons, through ButtonGroupText.

## When not to use

- A single choice that stays selected; use a toggle group.
- Many actions with one main; use a split button.

## Install

```sh
npx shadcn@latest add @merino-ui/button-group
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/button-group.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
import { Button } from "@/components/merino-ui/button";
import { ButtonGroup } from "@/components/merino-ui/button-group";

export function RangePicker() {
  return (
    <ButtonGroup aria-label="Time range">
      <Button>Day</Button>
      <Button>Week</Button>
      <Button>Month</Button>
    </ButtonGroup>
  );
}
```

## Examples

### Time range

Three joined buttons under one name.

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
import { Button } from "@/components/merino-ui/button";
import { ButtonGroup } from "@/components/merino-ui/button-group";

export function Example() {
  return (
    <ButtonGroup aria-label="Time range">
      <Button>Day</Button>
      <Button>Week</Button>
      <Button>Month</Button>
    </ButtonGroup>
  );
}
```

### Pager

Previous and next around a text part in tabular figures.

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
import { Button } from "@/components/merino-ui/button";
import { ButtonGroup, ButtonGroupText } from "@/components/merino-ui/button-group";

export function Example() {
  return (
    <ButtonGroup aria-label="Pagination">
      <Button>Previous</Button>
      <ButtonGroupText>Page 3 of 12</ButtonGroupText>
      <Button>Next</Button>
    </ButtonGroup>
  );
}
```

### Stacked and detached

A vertical group and a detached group with an 8 px gap.

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
import { Button } from "@/components/merino-ui/button";
import { ButtonGroup } from "@/components/merino-ui/button-group";

export function Example() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <ButtonGroup aria-label="Zoom" orientation="vertical">
        <Button>Zoom in</Button>
        <Button>Zoom out</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Share" attached={false}>
        <Button>Copy link</Button>
        <Button variant="primary">Publish</Button>
      </ButtonGroup>
    </div>
  );
}
```

### Review decision

A quiet action joined to the main one.

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
import { Button } from "@/components/merino-ui/button";
import { ButtonGroup } from "@/components/merino-ui/button-group";

export function Example() {
  return (
    <ButtonGroup aria-label="Review decision">
      <Button variant="ghost">Request changes</Button>
      <Button variant="primary">Approve</Button>
    </ButtonGroup>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `aria-label` | `string` |  | Required. Names the group for assistive technology. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Direction of the buttons. |
| `attached` | `boolean` | `true` | Joins the buttons under one frame. False gives an 8 px gap and no frame. |
| `children` | `ReactNode` |  | Buttons, and optionally ButtonGroupText. Each keeps its own look. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders another element in place of the div, such as a fieldset. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves focus through each button in turn. |

## Accessibility

- role="group" with a required aria-label names the set.
- Dividers are hidden from assistive technology.
- Every button keeps its own focus ring, raised above its neighbours.

## Motion

A pressed button shrinks to --merino-button-press-scale inside a frame and hairlines that stay still. With reduced motion the scale is 1.

## Responsive

The group is as wide as its buttons; place it in a wrapping row so a long group moves to its own line.

## Notes for AI

- Always pass aria-label.
- Use ButtonGroupText for a count, unit or page label, never for an action.
- For one choice that stays on, use ToggleGroup, not a group of buttons.
- Do not nest a group inside a group.

## Related

Links to read next; none of them is installed with this item.

- [Button](https://merino-ui.com/button/markdown) (`button`)
- [Toggle](https://merino-ui.com/toggle/markdown) (`toggle`)
- [Split button](https://merino-ui.com/split-button/markdown) (`split-button`)

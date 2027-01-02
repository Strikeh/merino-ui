# Backdrop

> A picture with a readable glass panel on it: blur, three strengths, and a solid fallback where glass would be hard to read.

Item `backdrop`, kind component, category `layout`, free (MIT).

## When to use

- A sign-in, welcome or booking panel that sits on a photo or artwork.
- A region where the parts you already use should turn to glass without copies.

## When not to use

- Long reading or dense tables; use a solid Card or the dense strength.
- A photo card whose words lie on the photo itself; use Card with CardOverlay.

## Install

```sh
npx shadcn@latest add @merino-ui/backdrop
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/backdrop.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
import { Button } from "@/components/merino-ui/button";
import { Backdrop, BackdropPanel } from "@/components/merino-ui/backdrop";

export function Welcome({ picture }: { picture: string }) {
  return (
    <Backdrop src={picture}>
      <BackdropPanel>
        <h2>Welcome back</h2>
        <Button variant="primary">Continue</Button>
      </BackdropPanel>
    </Backdrop>
  );
}
```

## Examples

### Strengths

Clear, balanced and dense panels on one picture. Balanced is the standard.

```tsx
import { Backdrop, BackdropPanel, type GlassStrength } from "@/components/merino-ui/backdrop";

const evening = new URL("./pictures/evening.webp", import.meta.url).href;

const strengths: { strength: GlassStrength; title: string; note: string }[] = [
  { strength: "clear", title: "Clear", note: "Most of the picture comes through." },
  { strength: "balanced", title: "Balanced", note: "The standard." },
  { strength: "dense", title: "Dense", note: "For long text." },
];

export function Example() {
  return (
    <Backdrop src={evening} className="max-w-3xl flex-wrap gap-4">
      {strengths.map(({ strength, title, note }) => (
        // A strength is read from the closest element that sets data-glass.
        <BackdropPanel key={strength} data-glass={strength} className="w-48 gap-1">
          <p className="font-(--merino-weight-title)">{title}</p>
          <p className="text-ui-base leading-ui-body text-fg-muted">{note}</p>
        </BackdropPanel>
      ))}
    </Backdrop>
  );
}
```

### Menus and popups

A select and a popover opened on the glass are glass too.

Also needs `button`, `popover`, `select`: `npx shadcn@latest add @merino-ui/button @merino-ui/popover @merino-ui/select`.

```tsx
import { Button } from "@/components/merino-ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/merino-ui/popover";
import { Select } from "@/components/merino-ui/select";
import { Backdrop, BackdropPanel } from "@/components/merino-ui/backdrop";

const evening = new URL("./pictures/evening.webp", import.meta.url).href;

const boats = [
  { value: "canoe", label: "Canoe" },
  { value: "kayak", label: "Kayak" },
  { value: "rowing", label: "Rowing boat" },
];

export function Example() {
  return (
    <Backdrop src={evening} className="max-w-3xl">
      <BackdropPanel>
        <Select label="Boat" options={boats} defaultValue="canoe" />
        <Popover>
          <PopoverTrigger render={<Button />}>Weather on the water</PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>Calm until dusk</PopoverTitle>
            <PopoverDescription>A light wind from the west after seven.</PopoverDescription>
          </PopoverContent>
        </Popover>
      </BackdropPanel>
    </Backdrop>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `src` | `string` |  | Backdrop: the picture behind the glass. Without one it draws a quiet plain ground. |
| `alt` | `string` | `""` | Backdrop: what the picture shows. Leave it empty for decoration. |
| `strength` | `"clear" \| "balanced" \| "dense"` |  | Backdrop: sets data-glass, how much of the picture comes through. Without it the surrounding value, balanced by default. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Backdrop: render as another element, such as a section or main. |
| `className` | `string` |  | Both parts: merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Both parts: applied to the element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop on both parts. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab, Shift+Tab | Backdrop and its panel are not tab stops; the controls inside are, in reading order. |

## Accessibility

- Backdrop and BackdropPanel have no role; give the panel's heading a level that fits the page.
- Text on the glass panel keeps 4.5:1 and marks 3:1 over any picture, in light and dark, at every strength.
- The panel turns solid without backdrop-filter, with reduced transparency, more contrast and forced colours.
- Text placed on the picture outside a panel gets no such guarantee: keep words and controls on the panel.

## Motion

Neither part animates, so reduced motion changes nothing.

## Responsive

Backdrop fills its container and is at least --merino-backdrop-height tall, 24rem unless set; a taller panel makes it taller. The panel is at most 24rem wide and narrows with the Backdrop.

## Notes for AI

- Put content in BackdropPanel; any Merino component inside turns to glass, so never restyle it for glass.
- Use one panel per group and do not nest panels: an inner card only tints, it does not blur again.
- For glass outside a Backdrop set data-surface="glass" on any element and data-pane on your own panels.
- Keep the main button variant="primary": it stays solid on glass.

## Related

Links to read next; none of them is installed with this item.

- [Card](https://merino-ui.com/card/markdown) (`card`)
- [Dialog](https://merino-ui.com/dialog/markdown) (`dialog`)

# Rise in

> Content fades up into place on the enter spring when it mounts, optionally staggered by an index, and leaves faster.

Item `rise-in`, kind motion, category `motion`, free (MIT).

## When to use

- A panel, card or list that appears when a page or section first renders.
- Staggering a short list so items arrive one after another.

## When not to use

- Content that opens from a trigger; use grow-from-trigger so it starts at the trigger.
- Items that are added to or removed from a live list; use list-enter-leave.

## Install

```sh
npx shadcn@latest add @merino-ui/rise-in
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/rise-in.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`.

Import components/merino-ui/motion/rise-in.css in your global stylesheet, after merino-ui.css.

## Usage

```tsx
import type { CSSProperties } from "react";
import "@/components/merino-ui/motion/rise-in.css";

export function Updates({ items }: { items: string[] }) {
  return (
    <ul>
      {items.map((item, index) => (
        <li
          key={item}
          data-merino-rise-in
          style={{ "--merino-rise-index": index } as CSSProperties}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
```

## Examples

### Staggered list

Each row sets its index, so the rows arrive one after another.

```tsx
import type { CSSProperties } from "react";
import "@/components/merino-ui/motion/rise-in.css";

export function Example() {
  return (
    <ul aria-label="Steps" className="flex flex-col gap-2 text-ui-sm">
      {["Install", "Import the CSS", "Add the attribute"].map((step, index) => (
        <li
          key={step}
          data-merino-rise-in
          style={{ "--merino-rise-index": index } as CSSProperties}
        >
          {step}
        </li>
      ))}
    </ul>
  );
}
```

### Single panel

One panel rises in once, with no index.

```tsx
import "@/components/merino-ui/motion/rise-in.css";

export function Example() {
  return (
    <section
      aria-label="Welcome"
      data-merino-rise-in
      className="rounded-card border border-hairline bg-surface p-4 text-ui-sm"
    >
      Welcome back. Your workspace is ready.
    </section>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `data-merino-rise-in` | `attribute` |  | Put it on the element that rises in. It plays once when the element mounts. |
| `--merino-rise-index` | `CSS variable` | `0` | Position in a stagger. Each step delays the start by half of --merino-dur-fast. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- The content is in the DOM and readable from the first frame; only opacity and position animate.
- Do not rise in content that a screen reader user needs at once, such as an error summary that takes focus.

## Motion

Fades over --merino-enter-fade and moves up on --merino-spring-enter when it mounts; with data-state="leaving" it fades and settles over --merino-exit-fade. With reduced motion (system setting or data-motion="reduced") it only fades, with no movement and no stagger.

## Responsive

Independent of width. A long stagger delays the last item; keep staggers to about six items.

## Notes for AI

- Add data-merino-rise-in to each element and set --merino-rise-index={n} in its style for a stagger.
- Import rise-in.css once, in the global stylesheet or beside the first use. Replay by remounting the element with a new key.
- Never set durations or distances yourself; the tokens carry the reduced-motion branch. To leave, set data-state="leaving" and remove the element when its animations finish.

## Related

Links to read next; none of them is installed with this item.

- [Grow from trigger](https://merino-ui.com/grow-from-trigger/markdown) (`grow-from-trigger`)
- [List enter and leave](https://merino-ui.com/list-enter-leave/markdown) (`list-enter-leave`)
- [Step forward and back](https://merino-ui.com/step-forward-back/markdown) (`step-forward-back`)

## Used by

Items whose own motion follows this recipe. A link only: the recipe is not part of their install.

- [Back to top](https://merino-ui.com/back-to-top/markdown) (`back-to-top`)
- [Dialog](https://merino-ui.com/dialog/markdown) (`dialog`)
- [Toast](https://merino-ui.com/toast/markdown) (`toast`)
- [Tooltip](https://merino-ui.com/tooltip/markdown) (`tooltip`)
- `selection-bar`
- [Alert dialog](https://merino-ui.com/alert-dialog/markdown) (`alert-dialog`)
- `unsaved-changes-bar`

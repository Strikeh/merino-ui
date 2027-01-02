# Error nudge

> A field shakes sideways once when its entry is rejected, so a failure is noticed without a pop-up.

Item `error-nudge`, kind motion, category `motion`, free (MIT).

## When to use

- A field whose entry is rejected and should be noticed at once.
- A wrong code where the person should see the rejection.

## When not to use

- Validation while typing; a nudge on every key press is hostile.
- As the only sign of an error; the message and aria-invalid carry the meaning.

## Install

```sh
npx shadcn@latest add @merino-ui/error-nudge
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/error-nudge.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`.

Import components/merino-ui/motion/error-nudge.css in your global stylesheet, after merino-ui.css.

## Usage

```tsx
import "@/components/merino-ui/motion/error-nudge.css";

export function CodeField({ invalid, attempts }: { invalid: boolean; attempts: number }) {
  return (
    <input
      aria-label="Code"
      aria-invalid={invalid}
      data-merino-nudge
      data-invalid={invalid ? "true" : undefined}
      data-nudge-alt={invalid && attempts % 2 === 0 ? "" : undefined}
    />
  );
}
```

## Examples

### Wrong password

A rejected password nudges the field and shows the reason.

```tsx
"use client";

import { useState } from "react";
import "@/components/merino-ui/motion/error-nudge.css";

export function Example() {
  const [wrong, setWrong] = useState(false);
  return (
    <form
      className="flex max-w-xs flex-col gap-2 text-ui-sm"
      onSubmit={(event) => {
        event.preventDefault();
        setWrong(true);
      }}
    >
      <label className="flex flex-col gap-1">
        Password
        <input
          type="password"
          data-merino-nudge
          data-invalid={wrong ? "true" : undefined}
          aria-invalid={wrong}
          className="h-8 rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-2 pointer-coarse:min-h-(--merino-hit-min)"
        />
      </label>
      <p role="alert">{wrong ? "Wrong password." : ""}</p>
      <button
        type="submit"
        className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
      >
        Sign in
      </button>
    </form>
  );
}
```

### Invalid on load

A field that is already invalid when it mounts nudges once and stays still.

```tsx
import "@/components/merino-ui/motion/error-nudge.css";

export function Example() {
  return (
    <label className="flex max-w-xs flex-col gap-1 text-ui-sm">
      Email
      <input
        data-merino-nudge
        data-invalid="true"
        aria-invalid="true"
        defaultValue="not-an-email"
        className="h-8 rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-2 pointer-coarse:min-h-(--merino-hit-min)"
      />
    </label>
  );
}
```

## API

| Name | Type | Notes |
| --- | --- | --- |
| `data-merino-nudge` | `attribute` | Put it on the field wrapper or input. |
| `data-invalid` | `"true"` | Set it when validation fails. It plays when the attribute appears. |
| `data-nudge-alt` | `attribute` | Toggle it on each further failure so the nudge plays again while the field stays invalid. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Always set aria-invalid and show the error text; the nudge is an extra cue, not the message.
- It plays once and never loops. With reduced motion it does not move, only dips in opacity.

## Motion

Shifts sideways by a few token distances and back over --merino-dur-slow with --merino-ease-standard. With reduced motion (system setting or data-motion="reduced") it does not move; the field dips in opacity once instead.

## Responsive

The shift is a few pixels, so it never changes the layout at narrow widths.

## Notes for AI

- Set data-invalid="true" together with aria-invalid when a submit fails, and show the error text.
- To nudge again on a second failure while still invalid, toggle data-nudge-alt.
- Do not nudge while someone types or on the first render; a blur check may.

## Related

Links to read next; none of them is installed with this item.

- [Check draw](https://merino-ui.com/check-draw/markdown) (`check-draw`)
- [Busy button](https://merino-ui.com/busy-button/markdown) (`busy-button`)
- [Text swap](https://merino-ui.com/text-swap/markdown) (`text-swap`)

## Used by

Items whose own motion follows this recipe. A link only: the recipe is not part of their install.

- [Password field](https://merino-ui.com/password-field/markdown) (`password-field`)
- [Text field](https://merino-ui.com/text-field/markdown) (`text-field`)
- [Textarea](https://merino-ui.com/textarea/markdown) (`textarea`)
- [Number field](https://merino-ui.com/number-field/markdown) (`number-field`)
- [Code field](https://merino-ui.com/code-field/markdown) (`code-field`)
- `agent-steps`
- `data-grid`

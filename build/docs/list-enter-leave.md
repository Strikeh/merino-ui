# List enter and leave

> Rows grow in when added and shrink out when removed, so the rows around them glide instead of jump.

Item `list-enter-leave` · motion · category `motion` · free (MIT)

## When to use

- A to-do list, notification list or tag list where the person adds and removes rows.
- Rows that appear because of a live update.

## When not to use

- A list that only changes order; use reorder-glide.
- A whole page or section that appears once; use rise-in.

## Install

```sh
npx shadcn@latest add @merino-ui/list-enter-leave
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/list-enter-leave.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`.

Import components/merino-ui/motion/list-enter-leave.css in your global stylesheet, after merino-ui.css.

## Usage

```tsx
"use client";

import "@/components/merino-ui/motion/list-enter-leave.css";
import { useLeaving } from "@/components/merino-ui/motion/list-enter-leave";

export function Row({
  label,
  leaving,
  onGone,
}: {
  label: string;
  leaving: boolean;
  onGone: () => void;
}) {
  const ref = useLeaving<HTMLLIElement>(leaving, onGone);
  return (
    <li
      ref={ref}
      data-merino-list-item
      data-state={leaving ? "leaving" : undefined}
      inert={leaving}
    >
      <div>{label}</div>
    </li>
  );
}
```

## Examples

### Tags that leave

Removing a tag folds it out before it is deleted.

```tsx
"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import "@/components/merino-ui/motion/list-enter-leave.css";
import { useLeaving } from "@/components/merino-ui/motion/list-enter-leave";

interface Tag {
  name: string;
  leaving: boolean;
}

function TagRow({ tag, setTags }: { tag: Tag; setTags: Dispatch<SetStateAction<Tag[]>> }) {
  const ref = useLeaving<HTMLLIElement>(tag.leaving, () =>
    setTags((current) => current.filter((t) => t.name !== tag.name)),
  );
  return (
    <li
      ref={ref}
      data-merino-list-item
      data-state={tag.leaving ? "leaving" : undefined}
      inert={tag.leaving}
    >
      <div className="flex items-center gap-2 py-1">
        {tag.name}
        <button
          type="button"
          aria-label={"Remove " + tag.name}
          className="pointer-coarse:size-(--merino-hit-min)"
          onClick={() =>
            setTags((current) =>
              current.map((t) => (t.name === tag.name ? { ...t, leaving: true } : t)),
            )
          }
        >
          x
        </button>
      </div>
    </li>
  );
}

export function Example() {
  const [tags, setTags] = useState([
    { name: "design", leaving: false },
    { name: "research", leaving: false },
  ]);
  return (
    <ul aria-label="Tags" className="flex flex-col text-ui-sm">
      {tags.map((tag) => (
        <TagRow key={tag.name} tag={tag} setTags={setTags} />
      ))}
    </ul>
  );
}
```

### Rows that arrive

Rows grow in as they are added to the end of the list.

```tsx
"use client";

import { useState } from "react";
import "@/components/merino-ui/motion/list-enter-leave.css";

export function Example() {
  const [count, setCount] = useState(1);
  return (
    <div className="flex flex-col gap-2 text-ui-sm">
      <button
        type="button"
        className="h-8 w-fit rounded-[7px] border border-border-control bg-surface px-3 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setCount((n) => n + 1)}
      >
        New message
      </button>
      <ul aria-label="Messages">
        {Array.from({ length: count }, (_, index) => (
          <li key={index} data-merino-list-item>
            <div className="py-1">Message {index + 1}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

## API

| Name | Type | Notes |
| --- | --- | --- |
| `data-merino-list-item` | `attribute` | Put it on each row wrapper. The wrapper's single child holds the row. |
| `data-state` | `"leaving"` | Set it when a row is removed. Delete the row from the list when useLeaving calls back, not on animationend: that event never fires if the exit is off or cancelled. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Remove the row's controls from the tab order as soon as it starts leaving, for example by also setting inert.
- Announce the removal through your own live region if it matters; the recipe adds no announcements.

## Motion

A new row grows from zero height and fades in over --merino-dur-base with --merino-ease-enter; a leaving row folds to zero height and fades out over --merino-dur-fast with --merino-ease-exit. This is one of two recipes that animate height. With reduced motion (system setting or data-motion="reduced") rows only fade, and the list rearranges at once.

## Responsive

Row height follows the content, so wrapping text at narrow widths needs no change.

## Notes for AI

- Wrap each row in an element with data-merino-list-item and put the row inside one child.
- On remove, set data-state="leaving" and inert, and delete the row when useLeaving calls back: it fires when the exit ends, is cancelled, or never runs.
- The row's child is clipped with overflow hidden while it animates; keep focus rings inside the row's padding.

## Related

Links to read next; none of them is installed with this item.

- [Fold open](https://merino-ui.com/fold-open/markdown) (`fold-open`)
- [Reorder glide](https://merino-ui.com/reorder-glide/markdown) (`reorder-glide`)
- [Rise in](https://merino-ui.com/rise-in/markdown) (`rise-in`)

## Used by

Items whose own motion follows this recipe. A link only: the recipe is not part of their install.

- `activity-feed`

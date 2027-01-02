# List enter and leave

> Rows grow in when added and shrink out when removed, so the rows around them glide instead of jump.

Item `list-enter-leave`, kind motion, category `motion`, free (MIT).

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

import { useState } from "react";
import "@/components/merino-ui/motion/list-enter-leave.css";
import { useLeaving } from "@/components/merino-ui/motion/list-enter-leave";

export function Row({
  label,
  still,
  leaving,
  onGone,
}: {
  label: string;
  /** True for a row that is there on the first render: it does not unfold. */
  still?: boolean;
  leaving: boolean;
  onGone: () => void;
}) {
  const ref = useLeaving<HTMLLIElement>(leaving, onGone);
  return (
    <li
      ref={ref}
      data-merino-list-item
      data-merino-list-still={still ? "" : undefined}
      data-state={leaving ? "leaving" : undefined}
      inert={leaving}
    >
      <div>
        <div>{label}</div>
      </div>
    </li>
  );
}

/** An example row stays: nothing here asks one to leave. */
const stays = () => {};

export function Messages({ first }: { first: string[] }) {
  const [addedCount, setAddedCount] = useState(0);
  const rows = [
    ...first.map((label) => ({ label, still: true })),
    ...Array.from({ length: addedCount }, (_, index) => ({
      label: `New message ${index + 1}`,
      still: false,
    })),
  ];
  return (
    <>
      <button type="button" onClick={() => setAddedCount(addedCount + 1)}>
        Add a message
      </button>
      <ul>
        {rows.map((row, id) => (
          <Row key={id} {...row} leaving={false} onGone={stays} />
        ))}
      </ul>
    </>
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
      // Every tag is there from the start: none unfolds, each still leaves.
      data-merino-list-still
      data-state={tag.leaving ? "leaving" : undefined}
      inert={tag.leaving}
    >
      <div>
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
        className="h-8 w-fit rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setCount((n) => n + 1)}
      >
        New message
      </button>
      <ul aria-label="Messages">
        {Array.from({ length: count }, (_, index) => (
          <li
            key={index}
            data-merino-list-item
            data-merino-list-still={index === 0 ? "" : undefined}
          >
            <div>
              <div className="py-1">Message {index + 1}</div>
            </div>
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
| `data-merino-list-item` | `attribute` | Put it on each row wrapper. Its single child clips; the row goes in an element inside that one. |
| `data-merino-list-still` | `attribute` | Put it on the rows that are there on the first render, so they stand still. A row added later has none and unfolds. |
| `data-state` | `"leaving"` | Set it when a row is removed. Delete the row from the list when useLeaving calls back, not on animationend: that event never fires if the exit is off or cancelled. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Remove the row's controls from the tab order as soon as it starts leaving, for example by also setting inert.
- Announce the removal through your own live region if it matters; the recipe adds no announcements.

## Motion

A new row grows from zero height over --merino-open-fold-time while what it holds fades in and moves down into place; a leaving row folds to zero height and fades out faster, over --merino-close-fold-time. This is one of two recipes that animate height. With reduced motion (system setting or data-motion="reduced") a new row only fades in and a removed row goes at once.

## Responsive

Row height follows the content, so wrapping text at narrow widths needs no change.

## Notes for AI

- Wrap each row in an element with data-merino-list-item, give it one child that clips and put the row in an element inside that child. Mark the rows of the first render with data-merino-list-still.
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
- `logbook`

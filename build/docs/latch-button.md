# Latch button

> A button that clicks in and stays in, such as Follow, Add or Invite. It saves the change, can take it back first, and keeps one width.

Item `latch-button`, kind component, category `actions`, free (MIT).

## When to use

- A change that stays on and is saved elsewhere, such as Follow, Add or Invite.
- When a mistake should be taken back before anyone hears of it.
- Rows of the same action, where a width that changes would move the row.

## When not to use

- A state that only changes the screen, such as Bold or Mute; use Toggle.
- A task that runs once and returns to rest, such as Save; use Async button.

## Install

```sh
npx shadcn@latest add @merino-ui/latch-button
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/latch-button.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `button`, `icon-button`.

## Usage

```tsx
import { useState } from "react";
import { LatchButton } from "@/components/merino-ui/latch-button";

export function FollowButton({ save }: { save: (next: boolean) => Promise<unknown> }) {
  const [following, setFollowing] = useState(false);
  return (
    <LatchButton
      subject="Noor Haddad"
      pressedLabel="Following"
      releaseLabel="Unfollow"
      pressed={following}
      onPressedChange={setFollowing}
      onAction={save}
    >
      Follow
    </LatchButton>
  );
}
```

## Examples

### Follow a person

Rows that keep one width while each follow is saved and can be taken back.

```tsx
"use client";

import { LatchButton } from "@/components/merino-ui/latch-button";

const save = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

export function Example() {
  return (
    <ul className="flex w-72 flex-col gap-2">
      {["Noor Haddad", "Mara Jensen"].map((name) => (
        <li key={name} className="flex items-center justify-between gap-4">
          <span className="text-ui-base">{name}</span>
          <LatchButton
            className="min-w-30"
            subject={name}
            pressedLabel="Following"
            releaseLabel="Unfollow"
            onAction={save}
          >
            Follow
          </LatchButton>
        </li>
      ))}
    </ul>
  );
}
```

### Add to a plan

A controlled button, with the primary look while off.

```tsx
"use client";

import { useState } from "react";
import { LatchButton } from "@/components/merino-ui/latch-button";

const save = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

export function Example() {
  const [added, setAdded] = useState(false);
  return (
    <div className="flex items-center gap-4">
      <span className="text-ui-base text-fg-muted">
        {added ? "In your plan" : "Not in your plan"}
      </span>
      <LatchButton
        variant="primary"
        subject="Harbour night walk"
        pressedLabel="Added"
        releaseLabel="Remove"
        pressed={added}
        onPressedChange={setAdded}
        onAction={save}
      >
        Add
      </LatchButton>
    </div>
  );
}
```

### Invite, sent after 5 s

The press waits before it is sent, and an invited person stays invited.

```tsx
"use client";

import { LatchButton } from "@/components/merino-ui/latch-button";

const send = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

export function Example() {
  return (
    <LatchButton subject="Tom Wells" pressedLabel="Invited" undo="press" final onAction={send}>
      Invite
    </LatchButton>
  );
}
```

### Failed and tried again

A first try that fails shows Try again; Escape puts the saved state back.

```tsx
"use client";

import { useRef } from "react";
import { LatchButton } from "@/components/merino-ui/latch-button";

export function Example() {
  const tries = useRef(0);
  return (
    <LatchButton
      subject="Noor Haddad"
      pressedLabel="Following"
      releaseLabel="Unfollow"
      onAction={() =>
        new Promise<void>((resolve, reject) =>
          // The first try fails, the next one goes through.
          setTimeout(() => (tries.current++ ? resolve() : reject(new Error("503"))), 600),
        )
      }
    >
      Follow
    </LatchButton>
  );
}
```

### Icon only

Saves an article; the label and subject name the button and its tooltip.

```tsx
"use client";

import { TooltipProvider } from "@/components/merino-ui/tooltip";
import { LatchButton } from "@/components/merino-ui/latch-button";

const save = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

const bookmark = (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    className="size-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4.5 3h7v10L8 10.5 4.5 13z" />
  </svg>
);

export function Example() {
  return (
    <TooltipProvider>
      <div
        data-pane=""
        className="flex w-72 items-center justify-between gap-4 rounded-card border border-border bg-surface-raised p-3"
      >
        <span className="text-ui-base">Calm interfaces, 8 min read</span>
        <LatchButton
          iconOnly
          icon={bookmark}
          subject="Calm interfaces"
          pressedLabel="Saved"
          releaseLabel="Remove"
          onAction={save}
        >
          Save
        </LatchButton>
      </div>
    </TooltipProvider>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `onAction` | `(next: boolean) => Promise<unknown>` |  | Required. Saves the change. Resolved is saved, rejected is failed. |
| `children` | `string` |  | The label while off, such as "Follow". |
| `pressedLabel` | `string` |  | Required. The label while on, such as "Following". |
| `releaseLabel` | `string` |  | The label while on under a returning pointer or focus, such as "Unfollow". Without it the on label stays. |
| `pressed` | `boolean` |  | The saved state, controlled. Pair with onPressedChange. |
| `defaultPressed` | `boolean` | `false` | The saved state at first, when uncontrolled. |
| `onPressedChange` | `(pressed: boolean) => void` |  | Called after onAction resolved, never at the press. |
| `subject` | `string` | `""` | Who or what it is about. Screen readers hear it after the label; it is not shown. |
| `undo` | `"release" \| "press" \| "both" \| "none"` | `"release"` | Which change waits before it is sent: turning off, turning on, both or neither. |
| `undoFor` | `number` | `5000` | How long it waits, in milliseconds. |
| `final` | `boolean` | `false` | Once on, it stays on. It keeps its place in the tab order with aria-disabled. |
| `online` | `boolean` |  | For an app that knows its own connection. Without it the browser's online and offline events count. |
| `variant` | `"secondary" \| "primary"` | `"secondary"` | The look while off. On, it lies flat in the soft look. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Same sizes as the button. |
| `iconOnly` | `boolean` | `false` | Shows only the icon; the label and subject become the name and the tooltip. |
| `icon` | `ReactNode` |  | Icon while off. A plus by default. |
| `pressedIcon` | `ReactNode` |  | Icon while on, in place of the drawn check. |
| `undoLabel` | `string` | `"Undo"` | Label while the change waits out the undo time. |
| `waitingLabel` | `string` | `"Waiting"` | Label while it waits for a connection. |
| `failedLabel` | `string` | `"Try again"` | Label after a change failed. |
| `messages` | `LatchMessages` |  | Every sentence a screen reader hears, as functions of subject, for other wording or languages. |
| `container` | `HTMLElement` |  | Where the tooltip of an icon-only button mounts. |
| `disabled` | `boolean` | `false` | Blocks presses and removes the button from the tab order. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Enter, Space | Presses the button: saves, takes a held change back or tries again. Ignored while it saves. |
| Escape | After a failure, puts the saved state back. |
| Tab | Moves focus to the button; focus stays on it through every state. |

## Accessibility

- The name is the visible label followed by subject. There is no aria-pressed, since the label already changes with the state.
- A polite live region says each result once, with the subject.
- While saving, aria-busy and aria-disabled are set and focus stays on the button.
- The label, the icon and the height all change with the state, never colour alone.

## Motion

The new label rises in when the button turns on and comes down when it turns off, the icons trade places as in the icon-swap recipe, the icon and label glide to stay centred, and the check draws itself. With reduced motion only fades remain: nothing rises, glides or spins, and the tint that runs out during Undo becomes a number that counts down.

## Responsive

Width is the longest label the button can show, so it never changes. The height grows to the 44 px hit target on touch devices.

## Notes for AI

- onAction gets the new state and must return a promise; reject it to show Try again.
- Do not set pressed at the press; set it from onPressedChange, which runs once the change is saved.
- Give every button in a list a subject, and the same min-w so the rows line up.
- An Undo held when the page is left or the button unmounts is sent at once; one waiting for a connection is dropped.

## Related

Links to read next; none of them is installed with this item.

- [Toggle](https://merino-ui.com/toggle/markdown) (`toggle`)
- [Async button](https://merino-ui.com/async-button/markdown) (`async-button`)
- [Copy button](https://merino-ui.com/copy-button/markdown) (`copy-button`)

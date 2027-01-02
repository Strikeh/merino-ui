# Dialog

> A modal dialog with focus trap, scroll lock, Escape to close and focus return, built from small parts you compose.

Item `dialog`, kind component, category `overlays`, free (MIT).

## When to use

- A task or decision that needs the person's full attention before they continue.
- Confirming a destructive action.

## When not to use

- A short message that does not need a response; use a toast.
- Content that should stay visible next to the page; use a panel or popover.

## Install

```sh
npx shadcn@latest add @merino-ui/dialog
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/dialog.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
import { Button } from "@/components/merino-ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/merino-ui/dialog";

export function RenameProject() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>Rename project</DialogTrigger>
      <DialogContent>
        <DialogTitle>Rename project</DialogTitle>
        <DialogDescription>The new name shows for everyone on the team.</DialogDescription>
        <DialogFooter>
          <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
          <DialogClose render={<Button variant="primary" />}>Save</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

## Examples

### Controlled

Open state lives in your component, so any element can open or close the dialog.

```tsx
"use client";

import { useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/merino-ui/dialog";

const button =
  "inline-flex h-(--merino-control-h-md) cursor-pointer items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)";

export function Example() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" className={button} onClick={() => setOpen(true)}>
        Remove member
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>Remove Elena Fischer?</DialogTitle>
          <DialogDescription>She loses access to all projects in this workspace.</DialogDescription>
          <DialogFooter>
            <DialogClose className={button}>Keep member</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <span className="text-ui-sm text-fg-muted" aria-live="polite">
        {open ? "Dialog open" : "Dialog closed"}
      </span>
    </div>
  );
}
```

### Form in a dialog

A large dialog with a labelled input and a submit button tied to the form by id.

```tsx
"use client";

import { useState, type FormEvent } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/merino-ui/dialog";

const button =
  "inline-flex h-(--merino-control-h-md) cursor-pointer items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)";

export function Example() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [sent, setSent] = useState<string | null>(null);

  // The browser validates the required email field before this runs, so only a valid address arrives.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");
    setError(undefined);
    setSent(typeof email === "string" ? email : null);
    setOpen(false);
  }

  return (
    <div className="grid justify-items-start gap-3">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger className={button}>Invite a teammate</DialogTrigger>
        <DialogContent size="lg">
          <DialogTitle>Invite a teammate</DialogTitle>
          <DialogDescription>
            This demo only records the invite on this page; no email is sent.
          </DialogDescription>
          <form id="invite-form" className="grid gap-2" onSubmit={onSubmit}>
            <label htmlFor="invite-email" className="text-ui-sm text-fg">
              Work email
            </label>
            <input
              id="invite-email"
              type="email"
              name="email"
              required
              onInvalid={(event) => {
                event.preventDefault();
                setError("Enter a valid work email.");
              }}
              defaultValue="amira.khoury@example.com"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "invite-error" : undefined}
              className="h-(--merino-control-h-md) rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-3 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
            />
            {error ? (
              <p id="invite-error" className="text-ui-sm text-danger-text">
                {error}
              </p>
            ) : null}
          </form>
          <DialogFooter>
            <DialogClose className={button}>Cancel</DialogClose>
            <button type="submit" form="invite-form" className={button}>
              Send invite
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {sent ? (
        <p className="text-ui-sm text-fg-muted" role="status">
          Simulated invite for {sent}; nothing was sent.
        </p>
      ) : null}
    </div>
  );
}
```

### No corner close button

showClose false hides the corner button, so the footer actions are the visible way out; Escape still closes.

```tsx
"use client";

import { useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/merino-ui/dialog";

const button =
  "inline-flex h-(--merino-control-h-md) cursor-pointer items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)";

export function Example() {
  const [choice, setChoice] = useState<string | null>(null);
  return (
    <div className="grid justify-items-start gap-3">
      <Dialog>
        <DialogTrigger className={button}>Sign out</DialogTrigger>
        <DialogContent size="sm" showClose={false}>
          <DialogTitle>Sign out of all devices?</DialogTitle>
          <DialogDescription>
            You are signed in on 3 devices. The footer buttons are the visible way out; Escape
            closes the dialog too.
          </DialogDescription>
          <DialogFooter>
            <DialogClose className={button} onClick={() => setChoice("Staying signed in.")}>
              Stay signed in
            </DialogClose>
            <DialogClose className={button} onClick={() => setChoice("Signed out of 3 devices.")}>
              Sign out
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {choice ? (
        <p className="text-ui-sm text-fg-muted" role="status">
          {choice}
        </p>
      ) : null}
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `open` | `boolean` |  | Dialog: controlled state. Pair with onOpenChange. |
| `defaultOpen` | `boolean` |  | Dialog: initial state when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` |  | Dialog: called when it should open or close. |
| `modal` | `boolean` | `true` | Dialog: defaults to true. False leaves the page interactive. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | DialogContent: maximum width. Defaults to md. |
| `showClose` | `boolean` | `true` | DialogContent: corner close button. Defaults to true. |
| `closeLabel` | `string` | `"Close"` | Name of the close button in the corner. |
| `container` | `HTMLElement \| ref` |  | DialogContent: mount point. Use it to inherit a themed subtree. |
| `initialFocus` | `boolean \| ref \| function` |  | DialogContent: element to focus on open. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | DialogTrigger and DialogClose: render your own button or link. |
| `className` | `string` |  | Every part: merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Every part: applied to its element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop on every part; DialogContent's points at the dialog element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Escape | Closes the dialog and returns focus to the trigger. |
| Tab, Shift+Tab | Cycles focus inside the dialog; it never leaves while modal. |
| Enter, Space | Opens from the trigger; presses the focused button. |

## Accessibility

- Popup has role=dialog and aria-modal, named by DialogTitle and described by DialogDescription.
- Focus moves into the dialog on open and returns to the trigger on close.
- The page behind is inert while the dialog is modal.
- Always include a DialogTitle.

## Motion

Scrim fades over --merino-enter-fade; the popup rises by --merino-enter-y and scales from --merino-enter-scale with --merino-spring-enter, and leaves faster. With reduced motion there is no scale or movement, only a short fade.

## Responsive

Full width up to its size cap with 1 rem of page margin; tall content scrolls inside the viewport. Footer buttons stack on narrow screens.

## Notes for AI

- Compose Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription and DialogFooter; the title is required for accessibility.
- Use render={<Button />} on DialogTrigger and DialogClose to reuse the button item.
- Pass container when the dialog must follow a themed subtree: portalled content is outside it otherwise.
- Control it with open and onOpenChange, or leave both off and let the trigger drive it.

## Related

Links to read next; none of them is installed with this item.

- [Drawer](https://merino-ui.com/drawer/markdown) (`drawer`)
- [Popover](https://merino-ui.com/popover/markdown) (`popover`)
- [Alert](https://merino-ui.com/alert/markdown) (`alert`)

# Alert dialog

> A modal that asks one question before an action goes ahead. Focus starts on Cancel, the confirming button names the action in Button's destructive look, and only a button or Escape closes it.

Item `alert-dialog` · component · category `overlays` · free (MIT)

## When to use

- Confirming an action that deletes or changes something and cannot be undone.
- Stopping a person from losing unsaved work by accident.

## When not to use

- A task with fields to fill in; use a dialog.
- A message that needs no answer; use a toast or an alert.

## Install

```sh
npx shadcn@latest add @merino-ui/alert-dialog
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/alert-dialog.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `button`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Button } from "@/components/merino-ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/merino-ui/alert-dialog";

export function DeleteProject({ onDelete }: { onDelete: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        Delete project
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Delete this project?</AlertDialogTitle>
        <AlertDialogDescription>
          This removes the project and its files for everyone. You cannot undo it.
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onDelete}>Delete project</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
```

## Examples

### Delete a project

A destructive confirmation with a danger icon tile, whose button reads Delete project and whose description gives the project's size.

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/merino-ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogIcon,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/merino-ui/alert-dialog";

export function Example() {
  const [projectDeleted, setProjectDeleted] = useState(false);
  return (
    <div className="flex items-center gap-3">
      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="destructive" disabled={projectDeleted} />}>
          Delete project
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogIcon>
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 6h12M8 6V4.5h4V6M5.75 6l.7 9.5h7.1l.7-9.5M8.5 9v4M11.5 9v4" />
            </svg>
          </AlertDialogIcon>
          <AlertDialogTitle>Delete Harbour redesign?</AlertDialogTitle>
          <AlertDialogDescription>
            The project and its 48 files are removed for everyone on the team. This cannot be
            undone.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => setProjectDeleted(true)}>
              Delete project
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <p className="text-ui-sm text-fg-muted" role="status">
        {projectDeleted ? "Harbour redesign deleted." : "Harbour redesign is active."}
      </p>
    </div>
  );
}
```

### Discard a draft

The cancel button says Keep editing, and the description quotes the draft that would be lost.

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/merino-ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/merino-ui/alert-dialog";

export function Example() {
  const [draft, setDraft] = useState("Quarterly update for the board");
  return (
    <div className="grid max-w-sm gap-3">
      <input
        aria-label="Draft title"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        className="h-(--merino-control-h-md) rounded-control border border-(--merino-control-edge) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-3 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
      />
      <AlertDialog>
        <AlertDialogTrigger render={<Button className="justify-self-start" />}>
          Discard draft
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Discard this draft?</AlertDialogTitle>
          <AlertDialogDescription>
            Your edits to "{draft || "Untitled"}" are lost. Keep editing to save them.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction onClick={() => setDraft("")}>Discard draft</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
```

### Wait for the action

The confirming button shows Button's loading state and the dialog stays open until the request ends; Cancel and Escape wait too.

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/merino-ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/merino-ui/alert-dialog";

const emptyTrash = () => new Promise<void>((resolve) => setTimeout(resolve, 1200));

export function Example() {
  const [open, setOpen] = useState(false);
  const [emptying, setEmptying] = useState(false);
  const [fileCount, setFileCount] = useState(23);
  return (
    <div className="flex items-center gap-3">
      <AlertDialog open={open} onOpenChange={(next) => emptying || setOpen(next)}>
        <AlertDialogTrigger render={<Button disabled={fileCount === 0} />}>
          Empty trash
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Empty the trash?</AlertDialogTitle>
          <AlertDialogDescription>
            {fileCount} files are deleted for good. Files you restore first are kept.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={emptying}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              render={<Button variant="destructive" loading={emptying} />}
              onClick={(event) => {
                // The dialog stays open until the request ends, so a failure could still be shown here.
                event.preventBaseUIHandler();
                setEmptying(true);
                void emptyTrash().then(() => {
                  setEmptying(false);
                  setFileCount(0);
                  setOpen(false);
                });
              }}
            >
              Empty trash
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <p className="text-ui-sm text-fg-muted" role="status">
        {fileCount === 0 ? "The trash is empty." : `${fileCount} files in the trash.`}
      </p>
    </div>
  );
}
```

### Controlled

Open state lives in your component, so any control can ask the question.

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/merino-ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/merino-ui/alert-dialog";

export function Example() {
  const [open, setOpen] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  return (
    <div className="flex items-center gap-3">
      <Button onClick={() => setOpen(true)}>Sign out everywhere</Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogTitle>Sign out on every device?</AlertDialogTitle>
          <AlertDialogDescription>
            You are signed out on your 3 other devices and must sign in again there.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => setSignedOut(true)}>
              Sign out everywhere
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {signedOut ? (
        <p className="text-ui-sm text-fg-muted" role="status">
          Signed out on 3 devices.
        </p>
      ) : null}
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `open` | `boolean` |  | AlertDialog: controlled state. Pair with onOpenChange. |
| `defaultOpen` | `boolean` |  | AlertDialog: initial state when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` |  | AlertDialog: called when it should open or close. |
| `size` | `"sm" \| "md"` | `"sm"` | AlertDialogContent: maximum width. Defaults to sm. |
| `initialFocus` | `boolean \| ref \| function` | `the Cancel button` | AlertDialogContent: element to focus on open. Without it, focus goes to AlertDialogCancel. |
| `container` | `HTMLElement \| ref` |  | AlertDialogContent: mount point. Use it to inherit a themed subtree. |
| `tone` | `"danger" \| "warning" \| "neutral"` | `"danger"` | AlertDialogIcon: colours the hairline tile that holds an icon above the title. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | AlertDialogTrigger, AlertDialogCancel and AlertDialogAction: render your own button or link. Without it, Cancel is Button's secondary look and the action Button's destructive look. |
| `onClick` | `(event) => void` |  | AlertDialogAction: runs the confirmed action; the dialog closes after it. |
| `className` | `string` |  | Every part: merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Every part: applied to its element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop on every part; AlertDialogContent's points at the dialog element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Escape | Closes the dialog without acting and returns focus to the trigger. |
| Tab, Shift+Tab | Cycles focus between Cancel and the confirming action; it never leaves while open. |
| Enter, Space | Opens from the trigger; presses the focused button, which starts on Cancel. |

## Accessibility

- Popup has role=alertdialog and aria-modal, named by AlertDialogTitle and described by AlertDialogDescription.
- Focus starts on Cancel, so pressing Enter right after it opens never confirms by accident.
- Pressing the backdrop does not close it and there is no corner close button: the answer is a button or Escape.
- The page behind is inert while it is open, and focus returns to the trigger when it closes.
- AlertDialogIcon is hidden from assistive technology; the title carries the meaning.
- Name the confirming button for what it does, such as Delete project, never OK or Yes.

## Motion

Scrim fades over --merino-enter-fade; the popup rises by --merino-enter-y and scales from --merino-enter-scale with --merino-spring-enter, and leaves faster. With reduced motion there is no scale or movement, only a short fade.

## Responsive

Full width up to its size cap with 1 rem of page margin; the buttons stack on narrow screens with the confirming action on top.

## Notes for AI

- Compose AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel and AlertDialogAction; AlertDialogIcon is optional and goes first in the content.
- Put AlertDialogCancel before AlertDialogAction in the footer; focus starts on Cancel by design.
- Label the action with the verb and object, such as Delete project, and ask the question in the title.
- AlertDialogAction is Button's destructive look and AlertDialogCancel its secondary look; pass render only to use another element. Use render={<Button variant="destructive" />} on the trigger of a destructive action.
- To keep the dialog open while the action runs, control open, call event.preventBaseUIHandler() in the action's onClick, pass loading to its Button through render, and close it when the work ends.
- Use a dialog, not an alert dialog, when the person must fill something in.

## Related

Links to read next; none of them is installed with this item.

- [Dialog](https://merino-ui.com/dialog/markdown) (`dialog`)
- [Popover](https://merino-ui.com/popover/markdown) (`popover`)
- [Drawer](https://merino-ui.com/drawer/markdown) (`drawer`)

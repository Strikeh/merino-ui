import { useState } from "react";
import { Button } from "../button/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "./dialog";

/** `open` starts the first dialog open, so a snapshot can capture it. */
export function Demo({ open }: { open?: boolean }) {
  const [saved, setSaved] = useState(0);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Dialog defaultOpen={open === true}>
        <DialogTrigger render={<Button />}>Rename project</DialogTrigger>
        <DialogContent>
          <DialogTitle>Rename project</DialogTitle>
          <DialogDescription>
            The new name appears in your project list and in links you have shared.
          </DialogDescription>
          <DialogFooter>
            <DialogClose render={<Button />}>Cancel</DialogClose>
            <DialogClose
              render={<Button variant="primary" />}
              onClick={() => setSaved((n) => n + 1)}
            >
              Save name
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger render={<Button />}>Small dialog</DialogTrigger>
        <DialogContent size="sm">
          <DialogTitle>Delete project?</DialogTitle>
          <DialogDescription>
            This removes the project and its files for everyone.
          </DialogDescription>
          <DialogFooter>
            <DialogClose render={<Button />}>Keep project</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <span className="text-ui-sm text-fg-muted" aria-live="polite">
        Saved {saved} times
      </span>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="dialog"]',
  hook: "--merino-dialog-shadow",
  property: "box-shadow",
  open: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="dialog-trigger"]' },
  { press: "Enter", expectVisible: '[data-slot="dialog"]' },
  // The focus trap keeps Tab inside the open dialog.
  { press: "Tab", expectFocus: '[data-slot="dialog"] :focus' },
  { press: "Tab", expectFocus: '[data-slot="dialog"] :focus' },
  { press: "Tab", expectFocus: '[data-slot="dialog"] :focus' },
  { press: "Tab", expectFocus: '[data-slot="dialog"] :focus' },
  { press: "Tab", expectFocus: '[data-slot="dialog"] :focus' },
  {
    press: "Escape",
    expectHidden: '[data-slot="dialog"]',
    expectFocus: '[data-slot="dialog-trigger"]',
  },
];

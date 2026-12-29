import { useState } from "react";
import { Button } from "../button/button";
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
} from "./alert-dialog";

const trashIcon = (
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
);

/** `open` starts the first dialog open, so a snapshot can capture it. */
export function Demo({ open }: { open?: boolean }) {
  const [deleted, setDeleted] = useState(0);
  return (
    <div className="flex min-h-80 flex-wrap content-start items-center gap-3">
      <AlertDialog defaultOpen={open === true}>
        <AlertDialogTrigger render={<Button variant="destructive" />}>
          Delete project
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogIcon>{trashIcon}</AlertDialogIcon>
          <AlertDialogTitle>Delete Harbour redesign?</AlertDialogTitle>
          <AlertDialogDescription>
            The project and its 48 files are removed for everyone on the team. This cannot be
            undone.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => setDeleted((n) => n + 1)}>
              Delete project
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog>
        <AlertDialogTrigger render={<Button />}>Discard draft</AlertDialogTrigger>
        <AlertDialogContent size="md">
          <AlertDialogTitle>Discard this draft?</AlertDialogTitle>
          <AlertDialogDescription>
            Your edits are lost. Keep editing to save them.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction>Discard draft</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <span className="text-ui-sm text-fg-muted" aria-live="polite">
        Deleted {deleted} times
      </span>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="alert-dialog"]',
  hook: "--merino-dialog-shadow",
  property: "box-shadow",
  open: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="alert-dialog-trigger"]' },
  // Focus starts on Cancel, not on the confirming action.
  {
    press: "Enter",
    expectVisible: '[data-slot="alert-dialog"]',
    expectFocus: '[data-slot="alert-dialog-cancel"]',
  },
  { press: "Tab", expectFocus: '[data-slot="alert-dialog-action"]' },
  { press: "Tab", expectFocus: '[data-slot="alert-dialog-cancel"]' },
  {
    press: "Escape",
    expectHidden: '[data-slot="alert-dialog"]',
    expectFocus: '[data-slot="alert-dialog-trigger"]',
  },
];

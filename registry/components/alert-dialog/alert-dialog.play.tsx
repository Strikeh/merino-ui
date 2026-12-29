"use client";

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
  type AlertDialogSize,
  type AlertDialogIconTone,
} from "./alert-dialog";

type Values = Record<string, string | number | boolean>;

/** Opening from the panel leaves focus on the control that did it. */
const unlessFromThePanel = (interaction: string) => interaction !== "";

function TrashIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 4.5h10M6.5 4.5v-2h3v2M4.5 4.5l.5 9h6l.5-9" />
    </svg>
  );
}

/** The one dialog the settings panel changes. */
export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  return (
    <AlertDialog open={values.open === true} onOpenChange={(open) => onChange("open", open)}>
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        Delete project
      </AlertDialogTrigger>
      <AlertDialogContent
        size={values.size as AlertDialogSize}
        initialFocus={unlessFromThePanel}
        finalFocus={unlessFromThePanel}
      >
        <AlertDialogIcon tone={values.tone as AlertDialogIconTone}>
          <TrashIcon />
        </AlertDialogIcon>
        <AlertDialogTitle>Delete Harbour redesign?</AlertDialogTitle>
        <AlertDialogDescription>
          The project and its 48 files are removed for everyone on the team.
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction>Delete project</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function snippet() {
  return { children: "…" };
}

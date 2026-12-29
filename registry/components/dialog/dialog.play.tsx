"use client";

import { Button } from "../button/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
  type DialogSize,
} from "./dialog";

type Values = Record<string, string | number | boolean>;

/** A dialog opened from the panel leaves focus on the control that opened it. */
const unlessFromThePanel = (interaction: string) => interaction !== "";

/** The one dialog the settings panel changes. */
export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  return (
    <Dialog
      open={values.open === true}
      onOpenChange={(open) => onChange("open", open)}
      modal={values.modal === true}
    >
      <DialogTrigger render={<Button />}>Rename project</DialogTrigger>
      <DialogContent
        size={values.size as DialogSize}
        showClose={values.showClose === true}
        initialFocus={unlessFromThePanel}
        finalFocus={unlessFromThePanel}
      >
        <DialogTitle>Rename project</DialogTitle>
        <DialogDescription>
          The new name appears in your project list and in links you have shared.
        </DialogDescription>
        <DialogFooter>
          <DialogClose render={<Button />}>Cancel</DialogClose>
          <DialogClose render={<Button variant="primary" />}>Save name</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function snippet() {
  return { children: "…" };
}

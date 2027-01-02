"use client";

import { useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "./dialog";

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

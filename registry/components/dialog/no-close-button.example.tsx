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
} from "./dialog";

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

"use client";

import { useState } from "react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer";

const button =
  "inline-flex h-(--merino-control-h-md) cursor-pointer items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)";

const LINK = "https://example.com/reports/q1";

export function Example() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(LINK);
      setStatus("copied");
      setOpen(false);
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div className="grid justify-items-start gap-3">
      <Drawer side="bottom" open={open} onOpenChange={setOpen}>
        <DrawerTrigger className={button} onClick={() => setStatus("idle")}>
          Share link
        </DrawerTrigger>
        <DrawerContent showClose={false}>
          <DrawerTitle>Share this report</DrawerTitle>
          <DrawerDescription>
            Anyone with the link can read the Q1 report. Copy link puts {LINK} on your clipboard and
            closes the sheet.
          </DrawerDescription>
          {status === "failed" ? (
            <p className="text-ui-sm text-danger-text" role="alert">
              Could not copy. Select the address above and copy it by hand.
            </p>
          ) : null}
          <DrawerFooter>
            <button type="button" className={button} onClick={() => void copy()}>
              Copy link
            </button>
            <DrawerClose className={button}>Done</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      {status === "copied" ? (
        <p className="text-ui-sm text-fg-muted" role="status">
          Link copied.
        </p>
      ) : null}
    </div>
  );
}

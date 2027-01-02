"use client";

import { useState } from "react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
} from "./drawer";

const button =
  "inline-flex h-(--merino-control-h-md) cursor-pointer items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)";

export function Example() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" className={button} onClick={() => setOpen(true)}>
        Order details
      </button>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent size="lg">
          <DrawerTitle>Order #4821</DrawerTitle>
          <DrawerDescription>Two items, delivered on 3 March to Rue Haute 12.</DrawerDescription>
          <DrawerFooter>
            <DrawerClose className={button}>Close</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <span className="text-ui-sm text-fg-muted" aria-live="polite">
        {open ? "Drawer open" : "Drawer closed"}
      </span>
    </div>
  );
}

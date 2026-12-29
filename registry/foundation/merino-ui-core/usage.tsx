"use client";

import { cn, UiProvider, useControllableState } from "@merino-ui/core";

export function Panel({ active }: { active: boolean }) {
  const [open, setOpen] = useControllableState({ defaultValue: false });
  return (
    <UiProvider>
      <button
        type="button"
        className={cn("p-2", active && "bg-accent")}
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Open"}
      </button>
    </UiProvider>
  );
}

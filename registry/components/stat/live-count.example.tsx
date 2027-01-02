"use client";

import { useState } from "react";
import { StatItem } from "./stat";

const yesterday = 44;

export function Example() {
  const [open, setOpen] = useState(42);
  return (
    <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
      <StatItem
        variant="outline"
        className="w-64"
        label="Open tickets"
        value={open}
        change={`-${yesterday - open}`}
        changeTone="success"
        note="since yesterday"
      />
      <button
        type="button"
        className="inline-flex h-(--merino-control-h-md) cursor-pointer items-center rounded-button border border-(--merino-control-edge) bg-fill px-(--merino-control-px-md) text-ui-base font-medium text-fg shadow-(--merino-button-shadow) outline-none hover:bg-fill-hover focus-visible:shadow-(--merino-focus-ring) aria-disabled:cursor-not-allowed aria-disabled:text-fg-disabled aria-disabled:hover:bg-fill pointer-coarse:min-h-(--merino-hit-min)"
        aria-disabled={open === 0}
        onClick={() => setOpen((n) => Math.max(0, n - 1))}
      >
        Close a ticket
      </button>
    </div>
  );
}

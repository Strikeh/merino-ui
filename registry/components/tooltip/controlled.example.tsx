"use client";

import { useState } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

export function Example() {
  const [open, setOpen] = useState(false);
  return (
    <TooltipProvider>
      <div className="flex min-h-24 items-end gap-4 px-6 pt-10">
        <Tooltip open={open} onOpenChange={setOpen}>
          <TooltipTrigger className="rounded-button border border-(--merino-control-edge) bg-piece shadow-ui-lift px-3 py-2 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)">
            Export report
          </TooltipTrigger>
          <TooltipContent side="bottom" arrow>
            Downloads a CSV of this month
          </TooltipContent>
        </Tooltip>
        <p className="text-ui-sm text-fg-muted" aria-live="polite">
          Tooltip is {open ? "open" : "closed"}.
        </p>
      </div>
    </TooltipProvider>
  );
}

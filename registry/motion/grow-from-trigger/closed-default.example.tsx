"use client";

import { useId, useState } from "react";
import "./grow-from-trigger.css";

export function Example() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setOpen((value) => !value)}
      >
        Details
      </button>
      <div
        id={panelId}
        data-merino-grow
        data-state={open ? "open" : "closed"}
        inert={!open}
        className="rounded-card border border-hairline bg-surface p-3 text-ui-sm"
      >
        Updated two hours ago.
      </div>
    </div>
  );
}

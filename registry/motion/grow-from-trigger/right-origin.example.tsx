"use client";

import { type CSSProperties, useId, useState } from "react";
import "./grow-from-trigger.css";

export function Example() {
  const [open, setOpen] = useState(true);
  const panelId = useId();
  return (
    <div className="relative flex min-h-32 justify-end">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setOpen((value) => !value)}
      >
        Share
      </button>
      <div
        id={panelId}
        data-merino-grow
        data-state={open ? "open" : "closed"}
        inert={!open}
        style={{ "--merino-grow-origin": "top right" } as CSSProperties}
        className="absolute right-0 top-full mt-2 w-44 rounded-card border border-hairline bg-surface p-3 text-ui-sm"
      >
        Anyone with the link can view.
      </div>
    </div>
  );
}

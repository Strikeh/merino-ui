"use client";

import { useId, useState } from "react";
import "./slide-from-edge.css";

export function Example() {
  const [open, setOpen] = useState(true);
  const panelId = useId();
  return (
    <div className="relative h-40 overflow-hidden rounded-card border border-hairline">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        className="m-2 h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setOpen((value) => !value)}
      >
        Toggle sheet
      </button>
      <div
        id={panelId}
        data-merino-slide
        data-edge="bottom"
        data-state={open ? "open" : "closed"}
        inert={!open}
        className="absolute inset-x-0 bottom-0 border-t border-hairline bg-surface p-3 text-ui-sm"
      >
        Choose a plan.
      </div>
    </div>
  );
}

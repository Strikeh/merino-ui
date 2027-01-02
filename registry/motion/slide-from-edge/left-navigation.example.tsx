"use client";

import { useId, useState } from "react";
import "./slide-from-edge.css";

export function Example() {
  const [open, setOpen] = useState(false);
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
        Menu
      </button>
      <nav
        id={panelId}
        aria-label="Sections"
        data-merino-slide
        data-cover=""
        data-edge="left"
        data-state={open ? "open" : "closed"}
        inert={!open}
        className="absolute inset-y-0 left-0 w-40 border-r border-hairline bg-surface p-3 text-ui-sm"
      >
        Overview
      </nav>
    </div>
  );
}

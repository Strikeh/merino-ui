"use client";

import { useState, type CSSProperties } from "react";
import "./grow-from-trigger.css";

export function Menu() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        Options
      </button>
      <div
        data-merino-grow
        data-state={open ? "open" : "closed"}
        inert={!open}
        style={{ "--merino-grow-origin": "top left" } as CSSProperties}
      >
        Rename, duplicate or archive.
      </div>
    </div>
  );
}

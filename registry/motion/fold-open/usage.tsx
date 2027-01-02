"use client";

import { useId, useState } from "react";
import "./fold-open.css";

export function Disclosure() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
      >
        More
      </button>
      <div id={panelId} data-merino-fold data-state={open ? "open" : "closed"} inert={!open}>
        <div data-merino-fold-content>
          <div>Extra details.</div>
        </div>
      </div>
    </>
  );
}

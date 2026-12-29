"use client";

import { useRef, useState } from "react";
import { useSlidingIndicator } from "./sliding-indicator";
import "./sliding-indicator.css";

export function Example() {
  const ref = useRef<HTMLDivElement>(null);
  const [view, setView] = useState("List");
  useSlidingIndicator(ref, view);
  return (
    <div
      ref={ref}
      role="group"
      aria-label="View"
      data-merino-indicator
      className="inline-flex gap-4 text-ui-sm"
    >
      {["List", "Grid"].map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={view === name}
          data-active={view === name ? "true" : "false"}
          className="h-9 pointer-coarse:min-h-(--merino-hit-min)"
          onClick={() => setView(name)}
        >
          {name}
        </button>
      ))}
      <span data-part="indicator" aria-hidden="true" className="text-accent-text" />
    </div>
  );
}

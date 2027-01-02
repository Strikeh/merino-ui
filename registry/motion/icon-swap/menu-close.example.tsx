"use client";

import { useState } from "react";
import "./icon-swap.css";

export function Example() {
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      aria-label={open ? "Close menu" : "Open menu"}
      aria-expanded={open}
      className="inline-flex size-8 items-center justify-center rounded-button border border-(--merino-control-edge) bg-fill pointer-coarse:size-(--merino-hit-min)"
      onClick={() => setOpen((value) => !value)}
    >
      <span data-merino-icon-swap data-state={open ? "b" : "a"} aria-hidden="true">
        <span data-icon="a">=</span>
        <span data-icon="b">x</span>
      </span>
    </button>
  );
}

"use client";

import { useState } from "react";
import "./icon-swap.css";

export function Example() {
  const [playing, setPlaying] = useState(false);
  return (
    <button
      type="button"
      aria-label={playing ? "Pause" : "Play"}
      className="inline-flex h-8 items-center gap-2 rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm pointer-coarse:min-h-(--merino-hit-min)"
      onClick={() => setPlaying((value) => !value)}
    >
      <span data-merino-icon-swap data-state={playing ? "b" : "a"} aria-hidden="true">
        <span data-icon="a">Play</span>
        <span data-icon="b">Pause</span>
      </span>
    </button>
  );
}

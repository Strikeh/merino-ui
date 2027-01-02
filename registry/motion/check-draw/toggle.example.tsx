"use client";

import { useState } from "react";
import "./check-draw.css";

export function Example() {
  const [done, setDone] = useState(false);
  return (
    <div className="flex items-center gap-3 text-ui-sm">
      <button
        type="button"
        aria-pressed={done}
        className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setDone((value) => !value)}
      >
        Mark done
      </button>
      <span data-merino-check data-state={done ? "on" : "off"} aria-hidden="true">
        <span data-part="short" />
        <span data-part="long" />
      </span>
      {done ? "Done" : "Open"}
    </div>
  );
}

"use client";

import { useRef, useState } from "react";
import { useDragGlide } from "./drag-glide";
import "./drag-glide.css";

const bounds = { minX: -160, maxX: 0, minY: -80, maxY: 0 };

export function Example() {
  const ref = useRef<HTMLDivElement>(null);
  const [{ x, y }, setPosition] = useState({ x: 0, y: 0 });
  const glide = useDragGlide(ref, { axis: "both", bounds, onMove: setPosition });
  const reset = () => {
    glide.setPosition({ x: 0, y: 0 });
    setPosition({ x: 0, y: 0 });
  };
  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-2">
      <div
        ref={ref}
        className="h-40 w-full touch-none overflow-hidden rounded-card border border-hairline bg-surface-sunken"
      >
        <p
          className="w-max p-6 text-ui-sm text-fg"
          style={{ translate: `${x + 80}px ${y + 40}px` }}
        >
          Drag this floor plan
        </p>
      </div>
      <button
        type="button"
        className="rounded-button border border-(--merino-control-edge) bg-fill px-3 py-1.5 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)"
        onClick={reset}
      >
        Reset view
      </button>
    </div>
  );
}

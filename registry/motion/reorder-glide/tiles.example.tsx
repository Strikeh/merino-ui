"use client";

import { useRef, useState } from "react";
import { useReorderGlide } from "./reorder-glide";
import "./reorder-glide.css";

export function Example() {
  const ref = useRef<HTMLDivElement>(null);
  const [tiles, setTiles] = useState(["A", "B", "C", "D"]);
  useReorderGlide(ref, tiles);
  return (
    <div className="flex flex-col gap-2 text-ui-sm">
      <button
        type="button"
        className="h-8 w-fit rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setTiles((list) => [...list.slice(1), list[0] ?? ""])}
      >
        Rotate
      </button>
      <div ref={ref} data-merino-glide className="flex w-32 flex-wrap gap-2">
        {tiles.map((tile) => (
          <span
            key={tile}
            data-glide-key={tile}
            className="size-14 rounded-card border border-hairline p-2"
          >
            {tile}
          </span>
        ))}
      </div>
    </div>
  );
}

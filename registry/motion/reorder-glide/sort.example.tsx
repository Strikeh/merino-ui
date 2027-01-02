"use client";

import { useRef, useState } from "react";
import { useReorderGlide } from "./reorder-glide";
import "./reorder-glide.css";

export function Example() {
  const ref = useRef<HTMLUListElement>(null);
  const [asc, setAsc] = useState(true);
  const names = asc ? ["Ada", "Grace", "Linus"] : ["Linus", "Grace", "Ada"];
  useReorderGlide(ref, names);
  return (
    <div className="flex flex-col gap-2 text-ui-sm">
      <button
        type="button"
        className="h-8 w-fit rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setAsc((value) => !value)}
      >
        {asc ? "Sort Z to A" : "Sort A to Z"}
      </button>
      <ul ref={ref} aria-label="Names" data-merino-glide className="flex flex-col gap-1">
        {names.map((name) => (
          <li key={name} data-glide-key={name}>
            {name}
          </li>
        ))}
      </ul>
    </div>
  );
}

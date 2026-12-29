"use client";

import { useState } from "react";
import "./list-enter-leave.css";

export function Example() {
  const [count, setCount] = useState(1);
  return (
    <div className="flex flex-col gap-2 text-ui-sm">
      <button
        type="button"
        className="h-8 w-fit rounded-[7px] border border-border-control bg-surface px-3 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setCount((n) => n + 1)}
      >
        New message
      </button>
      <ul aria-label="Messages">
        {Array.from({ length: count }, (_, index) => (
          <li key={index} data-merino-list-item>
            <div className="py-1">Message {index + 1}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

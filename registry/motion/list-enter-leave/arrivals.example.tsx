"use client";

import { useState } from "react";
import "./list-enter-leave.css";

export function Example() {
  const [count, setCount] = useState(1);
  return (
    <div className="flex flex-col gap-2 text-ui-sm">
      <button
        type="button"
        className="h-8 w-fit rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setCount((n) => n + 1)}
      >
        New message
      </button>
      <ul aria-label="Messages">
        {Array.from({ length: count }, (_, index) => (
          <li
            key={index}
            data-merino-list-item
            data-merino-list-still={index === 0 ? "" : undefined}
          >
            <div>
              <div className="py-1">Message {index + 1}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

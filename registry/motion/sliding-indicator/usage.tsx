"use client";

import { useRef, useState } from "react";
import { useSlidingIndicator } from "./sliding-indicator";
import "./sliding-indicator.css";

export function Sections({ names }: { names: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(names[0]);
  useSlidingIndicator(ref, active);
  return (
    <div ref={ref} data-merino-indicator>
      {names.map((name) => (
        <button
          type="button"
          key={name}
          aria-pressed={name === active}
          data-active={name === active ? "true" : "false"}
          onClick={() => setActive(name)}
        >
          {name}
        </button>
      ))}
      <span data-part="indicator" aria-hidden="true" />
    </div>
  );
}

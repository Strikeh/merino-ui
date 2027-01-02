"use client";

import { useRef } from "react";
import { BackToTop } from "./back-to-top";

const entries = Array.from({ length: 12 }, (_, index) => `Week ${index + 1}: 38 parcels shipped`);

export function Example() {
  const log = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={log}
      role="region"
      aria-label="Shipping log"
      // A scrolling region must be reachable by keyboard, so it can scroll without a mouse.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="h-56 w-72 overflow-y-auto rounded-card border border-hairline bg-surface"
    >
      <ul className="grid gap-2 p-3 text-ui-sm">
        {entries.map((entry) => (
          <li key={entry}>{entry}</li>
        ))}
      </ul>
      <BackToTop
        target={log}
        tone="neutral"
        showAfter={80}
        className="sticky right-auto bottom-3 ms-auto me-3 mb-3 flex"
      />
    </div>
  );
}

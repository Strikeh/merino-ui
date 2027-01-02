"use client";

import { useState } from "react";
import { Spinner } from "./spinner";

export function Example() {
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-3 rounded-card border border-hairline bg-surface py-2 ps-4 pe-2 text-ui-base text-fg">
      <span>Exchange rates</span>
      <button
        type="button"
        aria-label="Update exchange rates"
        aria-busy={busy}
        className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-button border border-(--merino-control-edge) bg-fill text-fg hover:bg-fill-hover pointer-coarse:size-(--merino-hit-min)"
        onClick={() => {
          setBusy(true);
          setTimeout(() => setBusy(false), 1800);
        }}
      >
        {/* The icon and the spinner share a 16 px box, so the button never changes size. */}
        <span className="flex size-4 items-center justify-center">
          {busy ? (
            <Spinner />
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M13 8a5 5 0 1 1-1.5-3.6M13 2.5V5h-2.5" />
            </svg>
          )}
        </span>
      </button>
      <span role="status" className="sr-only">
        {busy ? "Updating exchange rates" : ""}
      </span>
    </div>
  );
}

"use client";

import { useState } from "react";
import { IconButton } from "../icon-button/icon-button";
import { Indicator } from "./indicator";

export function Example() {
  const [unread, setUnread] = useState(5);
  return (
    <div className="flex flex-col items-center gap-4">
      {/* At 0 the indicator is hidden, and the button stays where it was. */}
      <Indicator count={unread} label={`${unread} unread notifications`} tone="danger">
        <IconButton label="Notifications" variant="secondary" onClick={() => setUnread(0)}>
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
            <path d="M4 6.5a4 4 0 0 1 8 0c0 3 1.5 4.5 1.5 4.5h-11S4 9.5 4 6.5Z" />
            <path d="M6.5 13.5a1.6 1.6 0 0 0 3 0" />
          </svg>
        </IconButton>
      </Indicator>
      <button
        type="button"
        className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setUnread((count) => count + 1)}
      >
        Receive a notification
      </button>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Indicator } from "../indicator/indicator";
import { IconButton } from "./icon-button";

export function Example() {
  const [unread, setUnread] = useState(3);
  return (
    <div className="flex items-center gap-3">
      <Indicator count={unread} label={`${unread} unread`} tone="danger">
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
            <path d="M4 7a4 4 0 0 1 8 0c0 3 1 4 1.5 4.5h-11C3 11 4 10 4 7ZM6.5 13.5a1.6 1.6 0 0 0 3 0" />
          </svg>
        </IconButton>
      </Indicator>
      <span className="text-ui-sm text-fg-muted">
        {unread > 0 ? "Press the bell to mark them read." : "All read."}
      </span>
    </div>
  );
}

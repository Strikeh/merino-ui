"use client";

import { useState } from "react";
import { Toggle } from "@base-ui/react/toggle";
import { IconButton } from "./icon-button";

export function Example() {
  const [favourite, setFavourite] = useState(true);
  return (
    <div className="w-full flex max-w-xs items-center justify-between gap-3 rounded-card border border-hairline bg-surface py-2 ps-4 pe-2 text-ui-base text-fg">
      <span>Atlas redesign</span>
      <IconButton
        label="Favourite"
        render={<Toggle pressed={favourite} onPressedChange={setFavourite} />}
        className="data-pressed:text-accent-text"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4"
          fill={favourite ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          <path d="m8 2 1.8 3.7 4.1.6-3 2.9.7 4.1L8 11.4l-3.6 1.9.7-4.1-3-2.9 4.1-.6L8 2Z" />
        </svg>
      </IconButton>
    </div>
  );
}

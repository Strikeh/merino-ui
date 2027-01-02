"use client";

import { useRef } from "react";
import { usePrefersReducedMotion } from "@merino-ui/core";
import { IconButton } from "../icon-button/icon-button";
import { ScrollArea } from "./scroll-area";

const lines = [
  ["9:02:11", "Checked out release 4.2"],
  ["9:02:14", "Installed 812 packages"],
  ["9:02:39", "Types checked, no errors"],
  ["9:03:20", "1,204 tests passed"],
  ["9:03:58", "Built the shop in 38 s"],
  ["9:04:06", "Uploaded 96 files"],
  ["9:04:09", "Moved prices to the new table"],
  ["9:04:21", "Warmed up three servers"],
  ["9:04:30", "Sent 10% of visitors to 4.2"],
  ["9:09:30", "No new errors in 5 min"],
  ["9:09:31", "Sent everyone to 4.2"],
] as const;

/** The button reads data-overflow-y-end off the area before it, so it shows only while lines are left. */
export function Example() {
  const log = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  const showNewest = () => {
    log.current?.scrollTo({
      top: log.current.scrollHeight,
      behavior: reduced ? "auto" : "smooth",
    });
    // The button goes away at the end and would take the focus with it.
    log.current?.focus({ preventScroll: true });
  };

  return (
    <div className="relative w-full max-w-96">
      <ScrollArea
        aria-label="Release log"
        viewportRef={log}
        className="peer h-60 rounded-card border border-hairline bg-surface"
      >
        <ol className="grid gap-2.5 p-4 text-ui-sm">
          {lines.map(([time, text]) => (
            <li key={time} className="flex gap-4">
              <time className="shrink-0 text-fg-muted tabular-nums">{time}</time>
              <span>{text}</span>
            </li>
          ))}
        </ol>
      </ScrollArea>
      <IconButton
        label="Go to the newest line"
        variant="secondary"
        size="sm"
        className="invisible absolute end-4 bottom-3 opacity-0 [transition:opacity_var(--merino-dur-base),visibility_var(--merino-dur-base)] peer-data-overflow-y-end:visible peer-data-overflow-y-end:opacity-100"
        onClick={showNewest}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4 shrink-0 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5]"
        >
          <path d="M8 3v10M4 9l4 4 4-4" />
        </svg>
      </IconButton>
    </div>
  );
}

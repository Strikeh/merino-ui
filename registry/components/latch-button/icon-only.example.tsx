"use client";

import { TooltipProvider } from "../tooltip/tooltip";
import { LatchButton } from "./latch-button";

const save = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

const bookmark = (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    className="size-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4.5 3h7v10L8 10.5 4.5 13z" />
  </svg>
);

export function Example() {
  return (
    <TooltipProvider>
      <div
        data-pane=""
        className="flex w-72 items-center justify-between gap-4 rounded-card border border-border bg-surface-raised p-3"
      >
        <span className="text-ui-base">Calm interfaces, 8 min read</span>
        <LatchButton
          iconOnly
          icon={bookmark}
          subject="Calm interfaces"
          pressedLabel="Saved"
          releaseLabel="Remove"
          onAction={save}
        >
          Save
        </LatchButton>
      </div>
    </TooltipProvider>
  );
}

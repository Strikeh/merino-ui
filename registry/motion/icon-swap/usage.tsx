"use client";

import "./icon-swap.css";

export function CopyButton({ copied, onCopy }: { copied: boolean; onCopy: () => void }) {
  return (
    <button type="button" aria-label={copied ? "Copied" : "Copy"} onClick={onCopy}>
      <span data-merino-icon-swap data-state={copied ? "b" : "a"} aria-hidden="true">
        <span data-icon="a">Copy</span>
        <span data-icon="b">Done</span>
      </span>
    </button>
  );
}

import { useState } from "react";
import "./icon-swap.css";

const trigger =
  "inline-flex h-8 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)";

function Copy() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <rect x="5" y="5" width="8" height="8" rx="1.5" />
      <path d="M3 10.5V4a1 1 0 0 1 1-1h6.5" />
    </svg>
  );
}

function Check() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  );
}

export function Demo() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      data-demo-trigger
      aria-label={copied ? "Copied" : "Copy link"}
      className={trigger + " gap-2"}
      onClick={() => setCopied((value) => !value)}
    >
      <span
        data-merino-icon-swap
        data-demo-subject
        data-state={copied ? "b" : "a"}
        aria-hidden="true"
      >
        <span data-icon="a">
          <Copy />
        </span>
        <span data-icon="b">
          <Check />
        </span>
      </span>
      {copied ? "Copied" : "Copy link"}
    </button>
  );
}

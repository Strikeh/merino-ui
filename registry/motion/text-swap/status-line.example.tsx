"use client";

import { useState } from "react";
import { TextSwap } from "./text-swap";
import "./text-swap.css";

export function Example() {
  const [step, setStep] = useState(0);
  const labels = ["Uploading", "Processing", "Done"];
  return (
    <div className="flex items-center gap-3 text-ui-sm">
      <button
        type="button"
        className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setStep((n) => (n + 1) % labels.length)}
      >
        Next status
      </button>
      <span aria-live="polite">
        <TextSwap text={labels[step] ?? ""} />
      </span>
    </div>
  );
}

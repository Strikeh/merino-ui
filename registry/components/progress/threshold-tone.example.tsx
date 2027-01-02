"use client";

import { useState } from "react";
import { Progress, type ProgressTone } from "./progress";

function toneFor(percent: number): ProgressTone {
  if (percent >= 90) return "danger";
  if (percent >= 70) return "warning";
  return "accent";
}

export function Example() {
  const [percent, setPercent] = useState(55);
  return (
    <div className="grid max-w-md gap-3">
      <Progress label="API quota" value={percent} tone={toneFor(percent)} showValue />
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setPercent((p) => (p >= 100 ? 55 : Math.min(100, p + 15)))}
      >
        Simulate 15% more usage
      </button>
    </div>
  );
}

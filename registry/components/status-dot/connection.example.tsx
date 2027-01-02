"use client";

import { useState } from "react";
import { StatusDot, type StatusDotTone } from "./status-dot";

const states: Array<{ text: string; tone: StatusDotTone }> = [
  { text: "Connected", tone: "success" },
  { text: "Reconnecting", tone: "warning" },
  { text: "Disconnected", tone: "danger" },
];

export function Example() {
  const [step, setStep] = useState(0);
  const state = states[step] ?? states[0]!;
  return (
    <div className="flex w-full max-w-sm flex-wrap items-center justify-between gap-3 rounded-card border border-hairline bg-surface py-2 ps-4 pe-2 text-ui-base text-fg">
      {/* The live region announces each new state; the dot repeats it in colour. */}
      <p role="status" className="flex items-center gap-2">
        <StatusDot tone={state.tone} label={state.text} aria-hidden="true" />
        {state.text}
      </p>
      <button
        type="button"
        className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg hover:bg-fill-hover pointer-coarse:h-(--merino-hit-min)"
        onClick={() => setStep((value) => (value + 1) % states.length)}
      >
        Change connection
      </button>
    </div>
  );
}

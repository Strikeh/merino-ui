"use client";

import { useState } from "react";
import { TimeField } from "./time-field";

export function Example() {
  const [start, setStart] = useState<string | null>("09:30");
  return (
    <div className="grid max-w-sm gap-3">
      <TimeField label="Start time" locale="en-GB" value={start} onValueChange={setStart} />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {start === null ? "No time chosen." : `Stored as ${start}`}
      </p>
    </div>
  );
}

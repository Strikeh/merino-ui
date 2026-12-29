"use client";

import { useState } from "react";
import { Calendar } from "./calendar";

export function Example() {
  const [day, setDay] = useState<string | null>("2026-12-24");
  return (
    <div className="grid w-fit gap-3">
      <Calendar today="2026-12-21" value={day} onValueChange={setDay} aria-label="Delivery day" />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {day === null ? "No delivery day chosen." : `Delivery on ${day}`}
      </p>
    </div>
  );
}

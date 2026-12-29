"use client";

import { useState } from "react";
import { Slider } from "./slider";

export function Example() {
  const [committed, setCommitted] = useState<readonly number[]>([200, 800]);
  return (
    <div className="grid max-w-md gap-3">
      <Slider
        label="Rent per month"
        showValue
        min={0}
        max={2000}
        step={50}
        minStepsBetweenValues={2}
        defaultValue={[200, 800]}
        thumbLabels={["Minimum rent", "Maximum rent"]}
        onValueCommitted={(next) => setCommitted(Array.isArray(next) ? next : [Number(next)])}
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        Searching apartments from {committed[0]} to {committed[1]} dollars.
      </p>
    </div>
  );
}

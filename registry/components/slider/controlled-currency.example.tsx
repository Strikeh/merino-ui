"use client";

import { useState } from "react";
import { Slider } from "./slider";

export function Example() {
  const [budget, setBudget] = useState(1500);
  return (
    <div className="grid max-w-md gap-3">
      <Slider
        label="Monthly budget"
        showValue
        min={500}
        max={5000}
        step={100}
        largeStep={500}
        value={budget}
        onValueChange={(next) => setBudget(typeof next === "number" ? next : (next[0] ?? 0))}
        format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
      />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        About {Math.round(budget / 30)} euros per day.
      </p>
    </div>
  );
}

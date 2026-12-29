"use client";

import { useState } from "react";
import { NumberField } from "./number-field";

export function Example() {
  const [price, setPrice] = useState<number | null>(19.5);
  return (
    <div className="grid max-w-sm gap-3">
      <NumberField
        label="Monthly price"
        value={price}
        onValueChange={setPrice}
        min={0}
        step={0.5}
        format={{ style: "currency", currency: "EUR" }}
        error={price === null ? "Enter a price." : undefined}
      />
      <p className="text-ui-sm text-fg-muted">
        {price === null ? "No price set" : `${price.toFixed(2)} per month`}
      </p>
    </div>
  );
}

"use client";

import { useState } from "react";
import { NumberField } from "./number-field";

export function Example() {
  const [discount, setDiscount] = useState<number | null>(0.15);
  return (
    <div className="w-full max-w-sm">
      <NumberField
        label="Discount"
        value={discount}
        onValueChange={setDiscount}
        min={0}
        max={1}
        step={0.05}
        format={{ style: "percent", maximumFractionDigits: 0 }}
        description={`A €200 order costs €${(200 * (1 - (discount ?? 0))).toFixed(2)}.`}
        error={(discount ?? 0) > 0.3 ? "Over 30% needs a manager's approval." : undefined}
      />
    </div>
  );
}

"use client";

import { useState } from "react";
import { Radio, RadioGroup } from "./radio-group";

const prices: Record<string, string> = { monthly: "$12.00 per month", yearly: "$120.00 per year" };

export function Example() {
  const [billing, setBilling] = useState("monthly");
  return (
    <div className="grid max-w-md gap-3">
      <RadioGroup
        legend="Billing period"
        description="Yearly billing saves two months."
        value={billing}
        onValueChange={setBilling}
      >
        <Radio value="monthly" label="Monthly" description="Cancel at any time." />
        <Radio value="yearly" label="Yearly" description="Paid once, renews each year." />
      </RadioGroup>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        You will pay {prices[billing]}.
      </p>
    </div>
  );
}

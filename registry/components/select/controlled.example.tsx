"use client";

import { useState } from "react";
import { Select } from "./select";

const currencies = [
  { value: "eur", label: "Euro (EUR)" },
  { value: "usd", label: "US dollar (USD)" },
  { value: "gbp", label: "Pound sterling (GBP)" },
];

export function Example() {
  const [currency, setCurrency] = useState<string | null>("eur");
  return (
    <div className="grid max-w-sm gap-3">
      <Select
        label="Invoice currency"
        options={currencies}
        value={currency}
        onValueChange={setCurrency}
      />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        Selected: {currencies.find((c) => c.value === currency)?.label ?? "none"}
      </p>
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-piece px-3 shadow-ui-lift text-ui-base text-fg hover:bg-[color-mix(in_oklab,var(--merino-piece),var(--merino-fg)_4%)] pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setCurrency(null)}
      >
        Clear selection
      </button>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Select } from "./select";

const countries = [
  { value: "be", label: "Belgium" },
  { value: "pt", label: "Portugal" },
  { value: "ca", label: "Canada" },
];

export function Example() {
  const [country, setCountry] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  return (
    <form
      className="grid max-w-sm gap-3"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
      }}
    >
      <Select
        label="Shipping country"
        placeholder="Choose a country"
        options={countries}
        value={country}
        onValueChange={setCountry}
        description="Taxes are calculated from this."
        error={submitted && country === null ? "Choose a country to continue." : undefined}
      />
      <button
        type="submit"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-piece px-3 shadow-ui-lift text-ui-base text-fg hover:bg-[color-mix(in_oklab,var(--merino-piece),var(--merino-fg)_4%)] pointer-coarse:min-h-(--merino-hit-min)"
      >
        Continue
      </button>
    </form>
  );
}

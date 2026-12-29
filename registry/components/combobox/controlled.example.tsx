"use client";

import { useState } from "react";
import { Combobox } from "./combobox";

const cities = [
  { value: "lis", label: "Lisbon" },
  { value: "ams", label: "Amsterdam" },
  { value: "bru", label: "Brussels" },
  { value: "vie", label: "Vienna" },
];

export function Example() {
  const [city, setCity] = useState<string | null>("ams");
  return (
    <div className="grid max-w-sm gap-3">
      <Combobox label="Destination" options={cities} value={city} onValueChange={setCity} />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {city === null ? "No destination chosen." : `Chosen code: ${city}`}
      </p>
    </div>
  );
}

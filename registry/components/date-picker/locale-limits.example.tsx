"use client";

import { DatePicker } from "./date-picker";

export function Example() {
  return (
    <div className="w-full max-w-sm">
      <DatePicker
        label="Afhaaldatum"
        description="Typ 24/12/2026 of kies een dag. Zondag is gesloten."
        locale="nl-BE"
        today="2026-12-21"
        min="2026-12-21"
        max="2027-01-31"
        isDateDisabled={(iso) => new Date(`${iso}T00:00:00Z`).getUTCDay() === 0}
        defaultValue="2026-12-24"
      />
    </div>
  );
}

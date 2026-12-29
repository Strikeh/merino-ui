"use client";

import { Calendar } from "./calendar";

function closedOnWeekend(iso: string) {
  return [0, 6].includes(new Date(`${iso}T00:00:00Z`).getUTCDay());
}

export function Example() {
  return (
    <div className="w-fit max-w-full overflow-x-auto">
      <Calendar
        today="2026-05-20"
        months={2}
        min="2026-06-01"
        max="2026-09-30"
        isDateDisabled={closedOnWeekend}
        defaultFocusedDate="2026-06-01"
        aria-label="Arrival day"
      />
    </div>
  );
}

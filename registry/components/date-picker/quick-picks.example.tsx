"use client";

import { DatePicker } from "./date-picker";

function nextMonday(today: string) {
  const date = new Date(`${today}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + ((8 - date.getUTCDay()) % 7 || 7));
  return date.toISOString().slice(0, 10);
}

function tomorrow(today: string) {
  const date = new Date(`${today}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

export function Example() {
  return (
    <div className="w-full max-w-sm">
      <DatePicker
        label="Send reminder on"
        today="2026-12-21"
        quickPicks={[
          { label: "Today", date: (today) => today },
          { label: "Tomorrow", date: tomorrow },
          { label: "Next Monday", date: nextMonday },
        ]}
      />
    </div>
  );
}

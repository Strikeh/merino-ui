"use client";

import { TimeField } from "./time-field";

export function Example() {
  return (
    <div className="grid max-w-sm gap-4">
      <TimeField
        label="Appointment"
        description="Slots every 30 minutes; type any time to use another."
        step={30}
        hourCycle={12}
        locale="en-US"
        defaultValue="14:30"
      />
    </div>
  );
}

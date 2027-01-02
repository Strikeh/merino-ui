"use client";

import { useState } from "react";
import { Meter } from "./meter";

export function Example() {
  const [seats, setSeats] = useState(6);
  return (
    <div className="grid max-w-md gap-3">
      <Meter
        label="Seats"
        value={seats}
        max={10}
        valueText={`${seats} of 10 seats`}
        tone={seats >= 9 ? "warning" : "accent"}
      />
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setSeats((n) => (n >= 10 ? 6 : n + 1))}
      >
        Invite a teammate
      </button>
    </div>
  );
}

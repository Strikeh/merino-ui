"use client";

import { useState } from "react";
import { NumberTick } from "./number-tick";
import "./number-tick.css";

export function Example() {
  const [seats, setSeats] = useState(3);
  return (
    <div className="flex items-center gap-3 text-ui-sm">
      <button
        type="button"
        className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setSeats((n) => n + 1)}
      >
        Add seat
      </button>
      <span className="text-xl">
        <NumberTick value={seats * 1249} locale="de-DE" /> per year
      </span>
    </div>
  );
}

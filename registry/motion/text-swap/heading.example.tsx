"use client";

import { useState } from "react";
import { TextSwap } from "./text-swap";
import "./text-swap.css";

export function Example() {
  const [plan, setPlan] = useState("Monthly");
  return (
    <div className="flex flex-col gap-2 text-ui-sm">
      <div className="flex gap-2">
        {["Monthly", "Yearly"].map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={plan === name}
            className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
            onClick={() => setPlan(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <h3 className="text-lg font-semibold">
        <TextSwap text={plan + " billing"} />
      </h3>
    </div>
  );
}

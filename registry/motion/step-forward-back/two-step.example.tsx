"use client";

import { useEffect, useRef, useState } from "react";
import "./step-forward-back.css";

export function Example() {
  const [second, setSecond] = useState(false);
  const [travel, setTravel] = useState<"forward" | "back">();
  const panel = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (travel) panel.current?.focus();
  }, [second, travel]);
  return (
    <div className="flex flex-col gap-2 text-ui-sm">
      <div className="overflow-hidden">
        <p
          ref={panel}
          tabIndex={-1}
          key={String(second)}
          data-merino-step
          data-direction={travel}
          className="outline-none"
        >
          {second ? "Step 2: choose a plan" : "Step 1: your details"}
        </p>
      </div>
      <button
        type="button"
        className="h-8 w-fit rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => {
          setTravel(second ? "back" : "forward");
          setSecond((value) => !value);
        }}
      >
        {second ? "Back" : "Next"}
      </button>
    </div>
  );
}

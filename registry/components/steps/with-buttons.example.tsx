"use client";

import { useState } from "react";
import { Steps } from "./steps";

const steps = [{ label: "Account" }, { label: "Workspace" }, { label: "Invite team" }];

export function Example() {
  const [current, setCurrent] = useState(0);
  const buttonClass =
    "inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover disabled:text-fg-disabled pointer-coarse:min-h-(--merino-hit-min)";
  return (
    <div className="grid w-full max-w-xl gap-5">
      <Steps label="Workspace setup" steps={steps} current={current} />
      <div className="flex gap-2">
        <button
          type="button"
          className={buttonClass}
          disabled={current === 0}
          onClick={() => setCurrent((n) => n - 1)}
        >
          Back
        </button>
        <button
          type="button"
          className={buttonClass}
          disabled={current === steps.length - 1}
          onClick={() => setCurrent((n) => n + 1)}
        >
          Continue
        </button>
      </div>
    </div>
  );
}

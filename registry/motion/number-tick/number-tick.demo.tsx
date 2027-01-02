import { useState } from "react";
import { NumberTick } from "./number-tick";
import "./number-tick.css";

const trigger =
  "inline-flex h-8 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)";

export function Demo() {
  const [value, setValue] = useState(1284);
  return (
    <div className="flex max-w-xs flex-col gap-3 text-fg">
      <p className="text-3xl font-semibold">
        <NumberTick value={value} data-demo-subject />
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          data-demo-trigger
          className={trigger}
          onClick={() => setValue((n) => n + 37)}
        >
          Add 37
        </button>
        <button
          type="button"
          className={trigger}
          onClick={() => setValue((n) => Math.max(0, n - 500))}
        >
          Subtract 500
        </button>
      </div>
    </div>
  );
}

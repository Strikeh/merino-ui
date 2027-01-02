import { useState } from "react";
import "./check-draw.css";

const trigger =
  "inline-flex h-8 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)";

export function Demo() {
  const [saved, setSaved] = useState(false);
  return (
    <div className="flex max-w-xs flex-col gap-3 text-ui-sm text-fg">
      <button
        type="button"
        data-demo-trigger
        className={trigger}
        onClick={() => setSaved((value) => !value)}
      >
        {saved ? "Undo" : "Save"}
      </button>
      <p className="flex items-center gap-2">
        <span
          data-merino-check
          data-demo-subject
          data-state={saved ? "on" : "off"}
          aria-hidden="true"
          className="text-success-text"
        >
          <span data-part="short" />
          <span data-part="long" />
        </span>
        {saved ? "Saved" : "Not saved yet"}
      </p>
    </div>
  );
}

import { useState } from "react";
import { TextSwap } from "./text-swap";
import "./text-swap.css";

const trigger =
  "inline-flex h-8 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)";

export function Demo() {
  const [saved, setSaved] = useState(false);
  return (
    <div className="flex max-w-xs flex-col gap-3 text-ui-sm text-fg">
      <p aria-live="polite" className="text-lg">
        <TextSwap text={saved ? "All changes saved" : "Unsaved changes"} data-demo-subject />
      </p>
      <button
        type="button"
        data-demo-trigger
        className={trigger}
        onClick={() => setSaved((value) => !value)}
      >
        {saved ? "Edit again" : "Save"}
      </button>
    </div>
  );
}

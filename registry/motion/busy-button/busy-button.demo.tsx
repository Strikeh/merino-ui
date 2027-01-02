import { useState } from "react";
import "./busy-button.css";

const trigger =
  "inline-flex h-8 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)";

export function Demo() {
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex max-w-xs flex-col gap-3 text-ui-sm text-fg">
      <button
        type="button"
        data-merino-busy
        data-demo-trigger
        data-demo-subject
        aria-busy={busy}
        aria-disabled={busy}
        className={trigger + " justify-center"}
        onClick={() => setBusy(true)}
      >
        <span data-part="label">Save changes</span>
        <span data-part="dots" aria-hidden="true">
          <span data-part="dot" />
          <span data-part="dot" />
          <span data-part="dot" />
        </span>
      </button>
      <button type="button" className={trigger} onClick={() => setBusy(false)}>
        Finish saving
      </button>
      <p role="status">{busy ? "Saving" : "Idle"}</p>
    </div>
  );
}

"use client";

import { useState } from "react";
import "./busy-button.css";

export function Example() {
  const [busy, setBusy] = useState(false);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setBusy(true);
      }}
    >
      <button
        type="submit"
        data-merino-busy
        aria-busy={busy}
        aria-disabled={busy}
        onClick={(event) => {
          // aria-disabled alone does not stop a click, so a repeat press would submit twice.
          if (busy) event.preventDefault();
        }}
        className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm pointer-coarse:min-h-(--merino-hit-min)"
      >
        <span data-part="label">Send invite</span>
        <span data-part="dots" aria-hidden="true">
          <span data-part="dot" />
          <span data-part="dot" />
          <span data-part="dot" />
        </span>
      </button>
    </form>
  );
}

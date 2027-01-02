"use client";

import { useState } from "react";
import "./skeleton-reveal.css";

export function Example() {
  const [ready, setReady] = useState(false);
  return (
    <div className="flex max-w-xs flex-col gap-2 text-ui-sm">
      <button
        type="button"
        className="h-8 w-fit rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setReady(true)}
      >
        Load
      </button>
      <section
        aria-label="Order"
        aria-busy={!ready}
        data-merino-reveal
        data-state={ready ? "ready" : "loading"}
      >
        <div
          data-part="placeholder"
          aria-hidden="true"
          className="h-10 rounded-card bg-surface-active"
        />
        <p data-part="content" inert={!ready}>
          Order 1042 ships tomorrow.
        </p>
      </section>
    </div>
  );
}

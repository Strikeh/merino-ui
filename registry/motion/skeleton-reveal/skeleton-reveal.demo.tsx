import { useState } from "react";
import "./skeleton-reveal.css";

const trigger =
  "inline-flex h-8 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)";

export function Demo() {
  const [ready, setReady] = useState(false);
  return (
    <div className="flex max-w-xs flex-col gap-3 text-ui-sm text-fg">
      <button
        type="button"
        data-demo-trigger
        className={trigger}
        onClick={() => setReady((value) => !value)}
      >
        {ready ? "Load again" : "Finish loading"}
      </button>
      <section
        aria-label="Profile"
        aria-busy={!ready}
        data-merino-reveal
        data-demo-subject
        data-state={ready ? "ready" : "loading"}
        className="rounded-card border border-hairline bg-surface p-4"
      >
        <div data-part="placeholder" aria-hidden="true" className="flex flex-col gap-2">
          <div className="h-4 w-1/2 rounded-sm bg-surface-active" />
          <div className="h-4 w-full rounded-sm bg-surface-active" />
        </div>
        <div data-part="content" inert={!ready}>
          <p className="font-medium">Mara Jensen</p>
          <p className="text-fg-muted">Product designer, Ghent</p>
        </div>
      </section>
    </div>
  );
}

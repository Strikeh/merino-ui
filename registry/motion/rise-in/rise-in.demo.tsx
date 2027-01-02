import { useState, type CSSProperties } from "react";
import "./rise-in.css";

const trigger =
  "inline-flex h-8 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)";
const card = "rounded-card border border-hairline bg-surface px-4 py-3 text-ui-sm text-fg";

export function Demo() {
  const [run, setRun] = useState(0);
  const [leaving, setLeaving] = useState(false);
  return (
    <div className="flex max-w-md flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          data-demo-trigger
          className={trigger}
          onClick={() => {
            setLeaving(false);
            setRun((n) => n + 1);
          }}
        >
          Replay
        </button>
        <button type="button" data-demo-leave className={trigger} onClick={() => setLeaving(true)}>
          Dismiss
        </button>
      </div>
      <ul key={run} aria-label="Activity" className="flex flex-col gap-2">
        {["Draft saved", "Review requested", "Ready to publish"].map((label, index) => (
          <li
            key={label}
            data-merino-rise-in
            data-demo-subject
            data-state={leaving ? "leaving" : undefined}
            style={{ "--merino-rise-index": index } as CSSProperties}
            className={card}
          >
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

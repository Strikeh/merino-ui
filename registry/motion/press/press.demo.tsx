import { useState } from "react";
import "./press.css";

export function Demo() {
  const [count, setCount] = useState(0);
  return (
    <div className="flex max-w-xs flex-col gap-3">
      <button
        type="button"
        data-merino-press
        data-demo-trigger
        data-demo-subject
        className="rounded-card border border-hairline bg-surface p-4 text-left text-ui-sm text-fg"
        onClick={() => setCount((n) => n + 1)}
      >
        Press this card
      </button>
      <button
        type="button"
        data-merino-press
        disabled
        className="rounded-card border border-hairline bg-surface p-4 text-left text-ui-sm text-fg-muted"
      >
        Disabled cards stay still
      </button>
      <p role="status" className="text-ui-sm text-fg-muted">
        Pressed {count} times
      </p>
    </div>
  );
}

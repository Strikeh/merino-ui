import { useId, useState } from "react";
import "./error-nudge.css";

const trigger =
  "inline-flex h-8 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)";

export function Demo() {
  const [failures, setFailures] = useState(0);
  const panelId = useId();
  const invalid = failures > 0;
  return (
    <form
      className="flex max-w-xs flex-col gap-2 text-ui-sm text-fg"
      onSubmit={(event) => {
        event.preventDefault();
        setFailures((n) => n + 1);
      }}
    >
      <label className="flex flex-col gap-1">
        Code
        <input
          data-merino-nudge
          data-demo-subject
          data-invalid={invalid ? "true" : undefined}
          data-nudge-alt={failures % 2 === 0 && invalid ? "" : undefined}
          aria-invalid={invalid}
          aria-describedby={panelId}
          className="h-8 rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-2 pointer-coarse:min-h-(--merino-hit-min)"
        />
      </label>
      <p id={panelId} role="alert" className="min-h-5 text-danger-text">
        {invalid ? "That code is not valid." : ""}
      </p>
      <button type="submit" data-demo-trigger className={trigger}>
        Check code
      </button>
    </form>
  );
}

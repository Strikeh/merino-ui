import { useId, useState } from "react";
import "./fold-open.css";

const trigger =
  "inline-flex h-8 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)";

export function Demo() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className="flex max-w-md flex-col gap-2">
      <button
        type="button"
        data-demo-trigger
        aria-expanded={open}
        aria-controls={panelId}
        className={trigger}
        onClick={() => setOpen((value) => !value)}
      >
        Shipping details
      </button>
      <div
        id={panelId}
        data-merino-fold
        data-demo-subject
        data-state={open ? "open" : "closed"}
        inert={!open}
      >
        <div data-merino-fold-content>
          <p className="rounded-card border border-hairline bg-surface p-3 text-ui-sm text-fg">
            Orders placed before noon ship the same day. Tracking arrives by email.
          </p>
        </div>
      </div>
      <p className="text-ui-sm text-fg-muted">This line moves as the panel folds.</p>
    </div>
  );
}

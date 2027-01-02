import { type CSSProperties, useId, useState } from "react";
import "./grow-from-trigger.css";

const trigger =
  "inline-flex h-8 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)";

export function Demo() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className="relative inline-block">
      <button
        type="button"
        data-demo-trigger
        aria-expanded={open}
        aria-controls={panelId}
        className={trigger}
        onClick={() => setOpen((value) => !value)}
      >
        Options
      </button>
      <div
        id={panelId}
        data-merino-grow
        data-demo-subject
        data-state={open ? "open" : "closed"}
        inert={!open}
        style={{ "--merino-grow-origin": "top left" } as CSSProperties}
        className="absolute left-0 top-full z-10 mt-2 w-48 rounded-card border border-hairline bg-surface p-3 text-ui-sm text-fg shadow-lg"
      >
        Rename, duplicate or archive this project.
      </div>
    </div>
  );
}

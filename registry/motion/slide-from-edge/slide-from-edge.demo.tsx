import { useState } from "react";
import "./slide-from-edge.css";

const trigger =
  "inline-flex h-8 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)";
const edges = ["left", "right", "top", "bottom"] as const;
type Edge = (typeof edges)[number];

const place: Record<Edge, string> = {
  left: "inset-y-0 left-0 w-1/2",
  right: "inset-y-0 right-0 w-1/2",
  top: "inset-x-0 top-0 h-1/2",
  bottom: "inset-x-0 bottom-0 h-1/2",
};

export function Demo() {
  const [edge, setEdge] = useState<Edge>("right");
  const [open, setOpen] = useState(false);
  return (
    <div className="flex max-w-md flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {edges.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={edge === name}
            className={trigger}
            onClick={() => setEdge(name)}
          >
            {name}
          </button>
        ))}
        <button
          type="button"
          data-demo-trigger
          className={trigger + " min-w-28 justify-center"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close panel" : "Open panel"}
        </button>
      </div>
      {/* On touch the two rows of buttons grow by 24 px. The panel's box gives those up, so the demo still
          fits the 240 px a gallery tile has for it. */}
      <div className="relative h-32 overflow-hidden rounded-card border border-hairline bg-surface-sunken pointer-coarse:h-26">
        <aside
          aria-label="Filters"
          data-merino-slide
          data-demo-subject
          data-edge={edge}
          data-state={open ? "open" : "closed"}
          inert={!open}
          className={
            "absolute border border-hairline bg-surface p-3 text-ui-sm text-fg " + place[edge]
          }
        >
          Filters
        </aside>
      </div>
    </div>
  );
}

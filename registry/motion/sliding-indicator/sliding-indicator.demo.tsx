import { useRef, useState } from "react";
import { useSlidingIndicator } from "./sliding-indicator";
import "./sliding-indicator.css";

const sections = ["Overview", "Activity", "Settings"] as const;

export function Demo() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<(typeof sections)[number]>("Overview");
  useSlidingIndicator(ref, active);
  return (
    <div
      ref={ref}
      data-merino-indicator
      data-demo-subject
      role="group"
      aria-label="Sections"
      className="flex gap-4 border-b border-hairline text-ui-sm"
    >
      {sections.map((name) => (
        <button
          key={name}
          type="button"
          data-active={active === name ? "true" : "false"}
          aria-pressed={active === name}
          data-demo-trigger={name === "Settings" ? "" : undefined}
          className="h-9 text-fg pointer-coarse:min-h-(--merino-hit-min)"
          onClick={() => setActive(name)}
        >
          {name}
        </button>
      ))}
      <span data-part="indicator" aria-hidden="true" className="text-accent-text" />
    </div>
  );
}

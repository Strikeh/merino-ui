import type { CSSProperties } from "react";
import "./rise-in.css";

export function Example() {
  return (
    <ul aria-label="Steps" className="flex flex-col gap-2 text-ui-sm">
      {["Install", "Import the CSS", "Add the attribute"].map((step, index) => (
        <li
          key={step}
          data-merino-rise-in
          style={{ "--merino-rise-index": index } as CSSProperties}
        >
          {step}
        </li>
      ))}
    </ul>
  );
}

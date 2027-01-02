import { useRef, useState } from "react";
import { useReorderGlide } from "./reorder-glide";
import "./reorder-glide.css";

const trigger =
  "inline-flex h-8 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)";

export function Demo() {
  const ref = useRef<HTMLUListElement>(null);
  const [names, setNames] = useState(["Ada", "Grace", "Linus", "Margaret"]);
  useReorderGlide(ref, names);
  return (
    <div className="flex max-w-xs flex-col gap-3 text-ui-sm text-fg">
      <button
        type="button"
        data-demo-trigger
        className={trigger}
        onClick={() => setNames((list) => [...list].reverse())}
      >
        Reverse order
      </button>
      <ul
        ref={ref}
        aria-label="People"
        data-merino-glide
        data-demo-subject
        className="flex flex-col gap-2"
      >
        {names.map((name) => (
          <li
            key={name}
            data-glide-key={name}
            className="rounded-card border border-hairline bg-surface px-3 py-2"
          >
            {name}
          </li>
        ))}
      </ul>
    </div>
  );
}

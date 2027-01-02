import { useRef, useState } from "react";
import { useDragGlide } from "./drag-glide";
import "./drag-glide.css";

const glazes = ["Chalk", "Charcoal", "Sea glass", "Rust", "Plum", "Moss"];
const STEP = 112;
const bounds = { minX: -STEP * (glazes.length - 2), maxX: 0 };

export function Demo() {
  const glazeRow = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(0);
  const glide = useDragGlide(glazeRow, {
    bounds,
    snap: (target) => ({ x: Math.round(target.x / STEP) * STEP, y: 0 }),
    onMove: (position) => setX(position.x),
  });
  const next = () => {
    const to = x <= bounds.minX ? 0 : x - STEP;
    glide.setPosition({ x: to, y: 0 });
    setX(to);
  };

  return (
    <div className="flex w-full max-w-xs flex-col items-start gap-3">
      <div ref={glazeRow} data-demo-subject className="w-full touch-pan-y overflow-hidden">
        <ul
          aria-label="Glaze colours"
          className="flex w-max gap-2 duration-(--merino-dur-slow) ease-(--merino-ease-standard) [transition-property:translate] in-data-[merino-gliding]:transition-none in-data-[motion=reduced]:transition-none motion-reduce:transition-none"
          style={{ translate: `${x}px 0` }}
        >
          {glazes.map((name) => (
            <li
              key={name}
              className="flex h-24 w-26 items-end rounded-card border border-hairline bg-surface-sunken p-3 text-ui-sm text-fg"
            >
              {name}
            </li>
          ))}
        </ul>
      </div>
      <button
        type="button"
        data-demo-trigger
        onClick={next}
        className="rounded-button border border-(--merino-control-edge) bg-fill px-3 py-1.5 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)"
      >
        Next colour
      </button>
    </div>
  );
}

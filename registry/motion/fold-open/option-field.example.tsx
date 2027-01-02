"use client";

import { useState } from "react";
import "./fold-open.css";

export function Example() {
  const [gift, setGift] = useState(false);
  return (
    <div className="flex max-w-sm flex-col gap-2 text-ui-sm">
      <label className="flex items-center gap-2 pointer-coarse:min-h-(--merino-hit-min)">
        <input type="checkbox" checked={gift} onChange={(event) => setGift(event.target.checked)} />
        This is a gift
      </label>
      <div data-merino-fold data-state={gift ? "open" : "closed"} inert={!gift}>
        <div data-merino-fold-content>
          <label className="flex flex-col gap-1">
            Message
            <input className="h-8 rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-2 pointer-coarse:min-h-(--merino-hit-min)" />
          </label>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { ResizablePanel, ResizablePanels } from "./resizable-panels";

export function Example() {
  const [sizes, setSizes] = useState<number[]>([50, 50]);
  return (
    <div className="grid max-w-xl gap-3 text-ui-sm">
      <div className="h-40 overflow-hidden rounded-card border border-hairline">
        <ResizablePanels sizes={sizes} onSizesChange={setSizes}>
          <ResizablePanel label="Original" minSize={20} className="p-3">
            Original
          </ResizablePanel>
          <ResizablePanel label="Translation" minSize={20} className="p-3">
            Translation
          </ResizablePanel>
        </ResizablePanels>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          className="h-8 rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
          onClick={() => setSizes([50, 50])}
        >
          Reset to half and half
        </button>
        <p className="self-center text-fg-muted" aria-live="polite">
          {sizes.map((size) => `${Math.round(size)}%`).join(" / ")}
        </p>
      </div>
    </div>
  );
}

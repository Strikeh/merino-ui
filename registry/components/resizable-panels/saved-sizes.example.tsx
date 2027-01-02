"use client";

import { useState } from "react";
import { ResizablePanel, ResizablePanels } from "./resizable-panels";

const key = "merino-example-sizes";

function readSizes(): number[] {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null");
    if (Array.isArray(saved) && saved.every((size) => typeof size === "number")) return saved;
  } catch {
    // An unreadable value falls back to the default split.
  }
  return [30, 70];
}

export function Example() {
  const [sizes] = useState(readSizes);
  return (
    <div className="h-48 max-w-xl overflow-hidden rounded-card border border-hairline text-ui-sm">
      <ResizablePanels
        defaultSizes={sizes}
        onSizesCommit={(next) => window.localStorage.setItem(key, JSON.stringify(next))}
      >
        <ResizablePanel label="Projects" minSize={15} className="p-3">
          Projects
        </ResizablePanel>
        <ResizablePanel label="Details" minSize={30} className="p-3">
          Details open here and keep their width next time.
        </ResizablePanel>
      </ResizablePanels>
    </div>
  );
}

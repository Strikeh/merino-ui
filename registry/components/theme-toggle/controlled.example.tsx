"use client";

import { useState } from "react";
import { ThemeToggle, type ThemeChoice } from "./theme-toggle";

// Scoped to one panel, so the page around it keeps its own theme.
export function Example() {
  const [panel, setPanel] = useState<HTMLElement | null>(null);
  const [choice, setChoice] = useState<ThemeChoice>("dark");
  return (
    <div
      ref={setPanel}
      className="flex flex-col gap-3 rounded-card border border-hairline bg-bg p-4 text-fg"
    >
      <ThemeToggle
        look="icons"
        value={choice}
        onValueChange={setChoice}
        target={panel}
        storageKey={null}
      />
      <p className="text-ui-sm text-fg-muted">Preview in {choice}.</p>
    </div>
  );
}

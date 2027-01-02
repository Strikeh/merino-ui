"use client";

import { useState } from "react";
import { LatchButton } from "./latch-button";

const save = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

export function Example() {
  const [added, setAdded] = useState(false);
  return (
    <div className="flex items-center gap-4">
      <span className="text-ui-base text-fg-muted">
        {added ? "In your plan" : "Not in your plan"}
      </span>
      <LatchButton
        variant="primary"
        subject="Harbour night walk"
        pressedLabel="Added"
        releaseLabel="Remove"
        pressed={added}
        onPressedChange={setAdded}
        onAction={save}
      >
        Add
      </LatchButton>
    </div>
  );
}

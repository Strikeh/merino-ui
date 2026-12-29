"use client";

import { useState } from "react";
import { Switch } from "./switch";

export function Example() {
  const [autoSave, setAutoSave] = useState(true);
  return (
    <div className="grid max-w-md gap-3">
      <Switch
        label="Auto-save drafts"
        description="Store your work every thirty seconds."
        checked={autoSave}
        onCheckedChange={setAutoSave}
      />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {autoSave
          ? "Drafts are saved automatically."
          : "Drafts are saved only when you press Save."}
      </p>
    </div>
  );
}

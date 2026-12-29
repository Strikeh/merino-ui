"use client";

import { useState } from "react";
import { Switch } from "./switch";

export function Example() {
  const [on, setOn] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function change(next: boolean) {
    setSaving(true);
    setError("");
    await new Promise((resolve) => setTimeout(resolve, 1200));
    // The pretend server lets the page go online and refuses to take it offline.
    if (next) setOn(true);
    else setError("The page has visitors. Try again tonight.");
    setSaving(false);
  }

  return (
    <div className="w-full grid max-w-md gap-2">
      <Switch
        label="Public page"
        description={saving ? "Saving." : on ? "Anyone can see it." : "Only your team sees it."}
        checked={on}
        onCheckedChange={(next) => void change(next)}
        disabled={saving}
      />
      <p className="text-ui-sm text-danger-text" role="alert">
        {error}
      </p>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Button } from "./button";

export function Example() {
  const [saving, setSaving] = useState(false);
  return (
    <Button
      variant="primary"
      loading={saving}
      onClick={() => {
        setSaving(true);
        window.setTimeout(() => setSaving(false), 1500);
      }}
    >
      {saving ? "Saving" : "Save changes"}
    </Button>
  );
}

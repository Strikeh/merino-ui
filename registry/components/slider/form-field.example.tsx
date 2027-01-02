"use client";

import { useState } from "react";
import { Slider } from "./slider";

export function Example() {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <form
      className="grid max-w-md gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const entry = new FormData(event.currentTarget).get("quality");
        setSent(typeof entry === "string" ? entry : "");
      }}
    >
      <Slider
        label="Export quality"
        name="quality"
        showValue
        size="lg"
        min={10}
        max={100}
        step={10}
        defaultValue={80}
      />
      <button
        type="submit"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
      >
        Export photos
      </button>
      <p className="text-ui-sm text-fg-muted" role="status">
        {sent === null ? "Nothing exported yet" : `Exported at quality ${sent}`}
      </p>
    </form>
  );
}

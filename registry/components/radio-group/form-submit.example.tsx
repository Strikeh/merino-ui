"use client";

import { useState } from "react";
import { Radio, RadioGroup } from "./radio-group";

export function Example() {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <form
      className="grid max-w-md gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const entry = new FormData(event.currentTarget).get("delivery");
        setSent(typeof entry === "string" ? entry : "");
      }}
    >
      <RadioGroup
        legend="Delivery speed"
        name="delivery"
        defaultValue="standard"
        orientation="horizontal"
      >
        <Radio value="standard" label="Standard" />
        <Radio value="express" label="Express" />
        <Radio value="pickup" label="Pickup" />
      </RadioGroup>
      <button
        type="submit"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
      >
        Place order
      </button>
      <p className="text-ui-sm text-fg-muted" role="status">
        {sent === null ? "Nothing submitted yet" : `Submitted delivery=${sent}`}
      </p>
    </form>
  );
}

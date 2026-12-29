"use client";

import { useState } from "react";
import { Field, FieldControl } from "./field";

const limit = 40;

export function Example() {
  const [headline, setHeadline] = useState("Small team, careful work");
  const over = headline.length - limit;
  return (
    <div className="w-full max-w-md">
      <Field
        label="Profile headline"
        description={
          <span className="tabular-nums">
            {headline.length} of {limit} characters
          </span>
        }
        error={over > 0 ? `Remove ${over} ${over === 1 ? "character" : "characters"}.` : undefined}
      >
        <FieldControl
          value={headline}
          onValueChange={setHeadline}
          className="h-(--merino-control-h-md) w-full rounded-control border border-(--merino-control-edge) bg-(--merino-field-bg) px-(--merino-control-px-md) text-fg shadow-(--merino-field-shadow) data-invalid:border-danger data-invalid:[--merino-field-shadow:none] pointer-coarse:min-h-(--merino-hit-min)"
        />
      </Field>
    </div>
  );
}

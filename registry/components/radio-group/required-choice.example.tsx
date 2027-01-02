"use client";

import { useState } from "react";
import { Radio, RadioGroup } from "./radio-group";

export function Example() {
  const [role, setRole] = useState("");
  const [checked, setChecked] = useState(false);
  const invalid = checked && role === "";
  return (
    <div className="grid max-w-md gap-3">
      <RadioGroup
        legend="Workspace role"
        description={invalid ? "Choose a role before inviting." : "Admins can manage billing."}
        invalid={invalid}
        value={role}
        onValueChange={setRole}
      >
        <Radio value="viewer" label="Viewer" />
        <Radio value="editor" label="Editor" />
        <Radio value="admin" label="Admin" disabled />
      </RadioGroup>
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setChecked(true)}
      >
        Invite Dana
      </button>
    </div>
  );
}

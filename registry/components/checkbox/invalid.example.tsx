"use client";

import { useState } from "react";
import { Checkbox } from "./checkbox";

export function Example() {
  const [accepted, setAccepted] = useState(false);
  return (
    <div className="grid max-w-md gap-2">
      <Checkbox
        label="I accept the terms of service"
        description={accepted ? "Thank you." : "You must accept to create the account."}
        invalid={!accepted}
        checked={accepted}
        onCheckedChange={setAccepted}
      />
    </div>
  );
}

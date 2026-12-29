"use client";

import { CodeField } from "./code-field";

export function Example() {
  return (
    <div className="max-w-sm">
      <CodeField
        label="Invite code"
        length={5}
        validationType="alphanumeric"
        normalizeValue={(value) => value.toUpperCase()}
        description="Letters and numbers, as written in your email."
      />
    </div>
  );
}

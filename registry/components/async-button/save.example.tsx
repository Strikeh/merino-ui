"use client";

import { AsyncButton } from "./async-button";

export function Example() {
  return (
    <AsyncButton
      variant="primary"
      pendingLabel="Saving"
      successLabel="Saved"
      onAction={() => new Promise((resolve) => setTimeout(resolve, 1200))}
    >
      Save changes
    </AsyncButton>
  );
}

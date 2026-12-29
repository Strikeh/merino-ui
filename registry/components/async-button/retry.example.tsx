"use client";

import { AsyncButton } from "./async-button";

export function Example() {
  return (
    <AsyncButton
      onAction={() =>
        new Promise((_, reject) => setTimeout(() => reject(new Error("Network error")), 800))
      }
    >
      Sync now
    </AsyncButton>
  );
}

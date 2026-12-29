"use client";

import { CopyButton } from "./copy-button";

export function Example() {
  return (
    <CopyButton
      value={() => new Date().toISOString()}
      copyLabel="Copy timestamp"
      copiedLabel="Timestamp copied"
    />
  );
}

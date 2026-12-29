"use client";

import { useEffect, useRef } from "react";
import { AsyncButton } from "./async-button";

export const coverWidth = 248;

export function Cover() {
  const ref = useRef<HTMLButtonElement>(null);
  // The press starts work that never ends, so the still holds the busy state.
  useEffect(() => {
    ref.current?.click();
  }, []);
  return (
    <AsyncButton
      ref={ref}
      variant="primary"
      size="lg"
      onAction={() => new Promise(() => undefined)}
      pendingLabel="Publishing"
      successLabel="Published"
    >
      Publish site
    </AsyncButton>
  );
}

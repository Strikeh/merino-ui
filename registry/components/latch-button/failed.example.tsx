"use client";

import { useRef } from "react";
import { LatchButton } from "./latch-button";

export function Example() {
  const tries = useRef(0);
  return (
    <LatchButton
      subject="Noor Haddad"
      pressedLabel="Following"
      releaseLabel="Unfollow"
      onAction={() =>
        new Promise<void>((resolve, reject) =>
          // The first try fails, the next one goes through.
          setTimeout(() => (tries.current++ ? resolve() : reject(new Error("503"))), 600),
        )
      }
    >
      Follow
    </LatchButton>
  );
}

"use client";

import { LatchButton } from "./latch-button";

const save = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

export function Example() {
  return (
    <ul className="flex w-72 flex-col gap-2">
      {["Noor Haddad", "Mara Jensen"].map((name) => (
        <li key={name} className="flex items-center justify-between gap-4">
          <span className="text-ui-base">{name}</span>
          <LatchButton
            className="min-w-30"
            subject={name}
            pressedLabel="Following"
            releaseLabel="Unfollow"
            onAction={save}
          >
            Follow
          </LatchButton>
        </li>
      ))}
    </ul>
  );
}

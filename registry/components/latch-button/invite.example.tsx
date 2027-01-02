"use client";

import { LatchButton } from "./latch-button";

const send = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

export function Example() {
  return (
    <LatchButton subject="Tom Wells" pressedLabel="Invited" undo="press" final onAction={send}>
      Invite
    </LatchButton>
  );
}

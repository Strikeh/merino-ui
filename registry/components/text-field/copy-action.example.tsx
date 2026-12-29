"use client";

import { CopyButton } from "../copy-button/copy-button";
import { TextField } from "./text-field";

const link = "https://example.com/invite/7Qm2";

export function Example() {
  return (
    <div className="w-full flex max-w-md items-end gap-2">
      <TextField label="Invite link" value={link} readOnly className="min-w-0 flex-1" />
      <CopyButton value={link} copyLabel="Copy link" variant="secondary" iconOnly />
    </div>
  );
}

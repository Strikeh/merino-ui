"use client";

import { useState } from "react";
import { IconButton } from "../icon-button/icon-button";
import { PromptField, type PromptFile } from "./prompt-field";

const attached: PromptFile[] = [
  { id: "brief", name: "launch-brief.pdf" },
  { id: "sheet", name: "q1-numbers.csv" },
];

export function AttachIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path d="M8 3v10M3 8h10" />
    </svg>
  );
}

export function Demo() {
  const [files, setFiles] = useState(attached);
  const [lastSent, setLastSent] = useState("");
  const [busy, setBusy] = useState(false);
  const [notes, setNotes] = useState(0);
  const [replying, setReplying] = useState(true);
  return (
    <div className="grid max-w-xl gap-4">
      <PromptField
        files={files}
        onRemoveFile={(id) => setFiles((list) => list.filter((file) => file.id !== id))}
        busy={busy}
        onStop={() => setBusy(false)}
        onSubmit={(value) => {
          setLastSent(value);
          setFiles([]);
          setBusy(true);
        }}
        tools={
          <IconButton
            label="Attach a file"
            size="sm"
            tooltip={false}
            onClick={() => {
              setNotes(notes + 1);
              setFiles([...files, { id: `added-${notes}`, name: `notes-${notes + 1}.txt` }]);
            }}
          >
            <AttachIcon />
          </IconButton>
        }
      />
      <p className="text-ui-sm text-fg-muted">
        {lastSent === "" ? "Nothing sent yet." : `Sent: ${lastSent}`}
      </p>
      <PromptField
        label="Reply"
        defaultValue="Shorten the second paragraph."
        busy={replying}
        onStop={() => setReplying(false)}
        onSubmit={() => setReplying(true)}
      />
      <PromptField label="Closed thread" placeholder="This thread is closed" disabled />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="prompt-field"]',
  hook: "--merino-field-bg",
  property: "background-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[aria-label="Remove launch-brief.pdf"]' },
  {
    press: "Enter",
    expectHidden: '[aria-label="Remove launch-brief.pdf"]',
    expectFocus: '[aria-label="Remove q1-numbers.csv"]',
  },
  { press: "Tab", expectFocus: '[data-slot="prompt-field-input"]' },
  { press: "Tab", expectFocus: '[aria-label="Attach a file"]' },
];

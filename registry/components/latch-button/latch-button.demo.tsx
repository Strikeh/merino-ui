"use client";

import { Avatar, AvatarFallback } from "../avatar/avatar";
import { LatchButton } from "./latch-button";

// The save asks the browser, so turning the network off shows the waiting state.
const save = () =>
  new Promise<void>((resolve, reject) =>
    setTimeout(() => (navigator.onLine ? resolve() : reject(new Error("offline"))), 600),
  );

export function Demo() {
  return (
    <div
      data-pane=""
      className="flex w-full max-w-md flex-col divide-y divide-border rounded-card border border-border bg-surface-raised px-4"
    >
      <div className="flex items-center gap-3 py-3">
        <Avatar>
          <AvatarFallback>HW</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 text-ui-base">
          <div className="font-medium">Harbour night walk</div>
          <div className="text-ui-sm text-fg-muted">Thursday, 19:30</div>
        </div>
        <LatchButton
          className="min-w-30"
          subject="Harbour night walk"
          pressedLabel="Added"
          releaseLabel="Remove"
          onAction={save}
        >
          Add
        </LatchButton>
      </div>
      <div className="flex items-center gap-3 py-3">
        <Avatar>
          <AvatarFallback>NH</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 text-ui-base">
          <div className="font-medium">Noor Haddad</div>
          <div className="text-ui-sm text-fg-muted">Leads the walk</div>
        </div>
        <LatchButton
          className="min-w-30"
          subject="Noor Haddad"
          pressedLabel="Following"
          releaseLabel="Unfollow"
          defaultPressed
          onAction={save}
        >
          Follow
        </LatchButton>
      </div>
      <div className="flex items-center gap-3 py-3">
        <Avatar>
          <AvatarFallback>TW</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 text-ui-base">
          <div className="font-medium">Tom Wells</div>
          <div className="text-ui-sm text-fg-muted">Came along in October</div>
        </div>
        <LatchButton
          className="min-w-30"
          subject="Tom Wells"
          pressedLabel="Invited"
          undo="press"
          final
          onAction={save}
          icon={<EnvelopeIcon />}
        >
          Invite
        </LatchButton>
      </div>
    </div>
  );
}

function EnvelopeIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="3.5" width="12" height="9" rx="2" />
      <path d="m2.6 5 5.4 4 5.4-4" />
    </svg>
  );
}

export const themeProbe = {
  selector: '[data-slot="latch-button"][data-state="off"]',
  hook: "--merino-button-secondary-bg",
  property: "background-color",
  accent: false,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="latch-button"][data-state="off"]' },
  {
    press: "Tab",
    expectFocus: '[data-slot="latch-button"][data-state="on"]',
  },
  {
    press: "Enter",
    expectAttr: {
      selector: '[data-slot="latch-button"]:focus',
      name: "data-state",
      value: "undo",
    },
  },
];

"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { TooltipProvider } from "../tooltip/tooltip";
import { BackToTop, type BackToTopTone } from "./back-to-top";

const releases = [
  ["2.6", "Invoices export to CSV and to the bank's own format."],
  ["2.5", "The date picker keeps its month when you reopen it."],
  ["2.4", "Search finds customers by their VAT number."],
  ["2.3", "Reports open on the period you looked at last."],
  ["2.2", "The invoice list loads twice as fast on large accounts."],
  ["2.1", "A dark theme that follows the system setting."],
  ["2.0", "Workspaces, so one account can run several companies."],
  ["1.9", "Pin the reports you open most to the sidebar."],
  ["1.8", "Keyboard shortcuts for the actions you repeat."],
] as const;

/** A scrolling panel that starts at a share of its range, so the ring shows that share. */
function Panel({
  label,
  share,
  tone,
  children,
}: {
  label: string;
  share: number;
  tone: BackToTopTone;
  children: ReactNode;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = (el.scrollHeight - el.clientHeight) * share;
  }, [share]);
  return (
    <div
      ref={scroller}
      role="region"
      aria-label={label}
      // A scrolling region must be reachable by keyboard, so it can scroll without a mouse.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="h-64 overflow-y-auto rounded-card border border-hairline bg-surface"
    >
      <div className="grid gap-4 p-4 text-ui-sm text-fg">{children}</div>
      <BackToTop
        target={scroller}
        showAfter={40}
        tone={tone}
        className="sticky right-auto bottom-3 ms-auto me-3 mb-3 flex"
      />
    </div>
  );
}

export function Demo() {
  return (
    <TooltipProvider>
      <div className="grid max-w-2xl gap-6 md:grid-cols-2">
        <Panel label="Release notes" share={0.4} tone="accent">
          {releases.map(([version, note]) => (
            <p key={version}>
              <strong className="font-medium">{version}</strong> {note}
            </p>
          ))}
        </Panel>
        <Panel label="Release notes, neutral ring" share={1} tone="neutral">
          {releases.map(([version, note]) => (
            <p key={version}>
              <strong className="font-medium">{version}</strong> {note}
            </p>
          ))}
        </Panel>
      </div>
    </TooltipProvider>
  );
}

export const themeProbe = {
  selector: '[data-slot="back-to-top-fill"]',
  hook: "--merino-track-on",
  property: "stroke",
  accent: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[aria-label="Release notes"]' },
  { press: "Tab", expectFocus: '[data-slot="back-to-top"][data-tone="accent"]' },
  { press: "Enter", expectFocus: '[aria-label="Release notes"]' },
];

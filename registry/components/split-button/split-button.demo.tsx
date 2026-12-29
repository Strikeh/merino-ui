import { useState } from "react";
import * as Menu from "../dropdown-menu/dropdown-menu";
import { SplitButton } from "./split-button";

/** `open` starts the first menu open, so a snapshot can capture it. */
export function Demo({ open }: { open?: boolean }) {
  const [last, setLast] = useState("Nothing yet");
  return (
    <div className="flex min-h-64 flex-col items-start gap-6">
      <div className="flex flex-wrap items-start gap-4">
        <SplitButton
          variant="primary"
          defaultMenuOpen={open === true}
          onClick={() => setLast("Published")}
          menu={
            <>
              <Menu.DropdownMenuItem onClick={() => setLast("Published and notified")}>
                Publish and notify
              </Menu.DropdownMenuItem>
              <Menu.DropdownMenuItem onClick={() => setLast("Scheduled")}>
                Schedule
              </Menu.DropdownMenuItem>
              <Menu.DropdownMenuSeparator />
              <Menu.DropdownMenuItem tone="danger" onClick={() => setLast("Draft deleted")}>
                Delete draft
              </Menu.DropdownMenuItem>
            </>
          }
        >
          Publish
        </SplitButton>
        <SplitButton
          menu={
            <>
              <Menu.DropdownMenuItem>Copy as Markdown</Menu.DropdownMenuItem>
              <Menu.DropdownMenuItem>Copy as HTML</Menu.DropdownMenuItem>
            </>
          }
        >
          Copy page
        </SplitButton>
      </div>
      <p className="text-ui-sm text-fg-muted">Last action: {last}</p>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="split-button"][data-variant="primary"]',
  hook: "--merino-button-primary-bg",
  property: "background-color",
  accent: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="split-button-main"]' },
  { press: "Tab", expectFocus: '[data-slot="split-button-trigger"]' },
  { press: "Enter", expectVisible: '[data-slot="dropdown-menu"]' },
  { press: "Escape", expectHidden: '[data-slot="dropdown-menu"]' },
];

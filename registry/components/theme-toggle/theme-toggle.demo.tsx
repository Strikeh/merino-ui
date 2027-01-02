import { useState } from "react";
import { ThemeToggle, type ThemeChoice } from "./theme-toggle";

// The demo themes its own panel, not the page, so the playground's theme switch stays in charge.
export function Demo() {
  const [panel, setPanel] = useState<HTMLElement | null>(null);
  const [choice, setChoice] = useState<ThemeChoice>("system");
  const shared = { value: choice, onValueChange: setChoice, target: panel, storageKey: null };
  return (
    <div
      ref={setPanel}
      className="flex flex-col items-start gap-6 rounded-card border border-hairline bg-bg p-6 text-fg"
    >
      <ThemeToggle look="segmented" {...shared} />
      <ThemeToggle look="icons" {...shared} />
      <ThemeToggle look="cycle" {...shared} />
      <p className="text-ui-sm text-fg-muted">
        Choice: <span className="text-fg">{choice}</span>. This panel follows it; the page does not.
      </p>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="toggle-group-item"][data-pressed]',
  hook: "--merino-piece",
  property: "background-color",
};

export const keyboardPath = [
  {
    press: "Tab",
    expectFocus:
      '[data-slot="theme-toggle"][data-look="segmented"] [data-slot="toggle-group-item"]',
  },
  {
    press: "ArrowRight",
    expectFocus:
      '[data-slot="theme-toggle"][data-look="segmented"] [data-slot="toggle-group-item"]:nth-of-type(2)',
  },
];

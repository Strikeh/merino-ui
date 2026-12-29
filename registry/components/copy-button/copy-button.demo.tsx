import { TooltipProvider } from "../tooltip/tooltip";
import { CopyButton } from "./copy-button";

export function Demo() {
  return (
    <TooltipProvider>
      <div className="flex flex-col items-start gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <CopyButton value="https://merino-ui.com/invite/9d2f" copyLabel="Copy link" />
          <CopyButton value="pnpm dlx shadcn@latest add button" variant="primary" />
          <CopyButton value="pnpm dlx shadcn@latest add button" variant="soft" size="sm" />
          <CopyButton value="9d2f-7a41" iconOnly />
          <CopyButton value="9d2f-7a41" iconOnly variant="secondary" />
          <CopyButton value="" disabled />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <CopyButton
            value={() => new Date().toISOString()}
            copyLabel="Copy timestamp"
            copiedLabel="Timestamp copied"
          />
        </div>
      </div>
    </TooltipProvider>
  );
}

export const themeProbe = {
  selector: '[data-slot="copy-button"][data-variant="secondary"]',
  hook: "--merino-button-secondary-bg",
  property: "background-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="copy-button"]' },
  { press: "Tab", expectFocus: '[data-slot="copy-button"][data-variant="primary"]' },
];

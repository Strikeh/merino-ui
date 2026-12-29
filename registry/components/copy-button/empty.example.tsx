import { CopyButton } from "./copy-button";

export function Example() {
  return (
    <div className="flex items-center gap-3">
      <span className="text-ui-base text-fg-muted">No invite link yet</span>
      <CopyButton value="" copyLabel="Copy link" disabled />
    </div>
  );
}

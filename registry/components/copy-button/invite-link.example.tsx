import { CopyButton } from "./copy-button";

export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <code className="rounded-control bg-surface-sunken px-2 py-1 font-code text-ui-sm">
        merino-ui.com/invite/9d2f
      </code>
      <CopyButton value="https://merino-ui.com/invite/9d2f" copyLabel="Copy link" />
    </div>
  );
}

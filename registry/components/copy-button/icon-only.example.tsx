import { CopyButton } from "./copy-button";

export function Example() {
  return (
    <div className="flex items-center gap-2 rounded-control border border-(--merino-control-edge) bg-fill px-3 py-1.5">
      <code className="font-code text-ui-sm">pnpm dlx shadcn@latest add button</code>
      <CopyButton value="pnpm dlx shadcn@latest add button" iconOnly size="sm" />
    </div>
  );
}

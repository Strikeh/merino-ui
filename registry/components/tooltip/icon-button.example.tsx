import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

export function Example() {
  return (
    <TooltipProvider delay={200}>
      <div className="flex min-h-24 items-end gap-3 px-6 pt-10">
        {["Edit", "Duplicate"].map((action) => (
          <Tooltip key={action}>
            <TooltipTrigger
              aria-label={action}
              className="inline-flex size-9 items-center justify-center rounded-button border border-(--merino-control-edge) bg-piece shadow-ui-lift text-fg pointer-coarse:size-(--merino-hit-min)"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <circle cx="8" cy="8" r="5" />
              </svg>
            </TooltipTrigger>
            <TooltipContent>{action}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}

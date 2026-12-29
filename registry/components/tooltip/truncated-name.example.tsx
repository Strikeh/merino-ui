import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

const files = [
  "Annual report 2026, final version for the board.pdf",
  "Supplier agreement Harbour and Co, signed copy.pdf",
];

export function Example() {
  return (
    <TooltipProvider>
      <ul className="w-64 max-w-full divide-y divide-border-subtle rounded-card border border-border bg-surface text-ui-base text-fg">
        {files.map((file) => (
          <li key={file} className="flex">
            <Tooltip>
              {/* The full name stays in the link, so screen readers never get the cut one. */}
              <TooltipTrigger
                render={<a href="#file" />}
                className="block min-w-0 flex-1 truncate px-3 py-2.5 hover:bg-surface-hover pointer-coarse:py-3"
              >
                {file}
              </TooltipTrigger>
              <TooltipContent>{file}</TooltipContent>
            </Tooltip>
          </li>
        ))}
      </ul>
    </TooltipProvider>
  );
}

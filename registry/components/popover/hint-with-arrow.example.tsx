import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "./popover";

export function Example() {
  return (
    <div className="flex min-h-32 items-end">
      <Popover>
        <PopoverTrigger
          aria-label="About the billing cycle"
          className="inline-flex h-9 items-center justify-center rounded-button border border-border bg-surface px-3 text-ui-base text-fg hover:bg-surface-hover pointer-coarse:size-(--merino-hit-min)"
        >
          ?
        </PopoverTrigger>
        <PopoverContent size="lg" side="top" sideOffset={12} arrow>
          <PopoverTitle>Billing cycle</PopoverTitle>
          <PopoverDescription>
            Invoices are issued on the first of each month and cover the previous 30 days of usage.
          </PopoverDescription>
        </PopoverContent>
      </Popover>
    </div>
  );
}

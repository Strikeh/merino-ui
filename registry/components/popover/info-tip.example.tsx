import { Popover, PopoverContent, PopoverDescription, PopoverTrigger } from "./popover";

export function Example() {
  return (
    <div className="grid max-w-sm gap-1.5">
      <div className="flex items-center gap-1.5">
        <label htmlFor="billing-email" className="text-ui-base font-medium text-fg">
          Billing email
        </label>
        <Popover>
          <PopoverTrigger
            openOnHover
            delay={200}
            aria-label="About the billing email"
            className="inline-flex size-5 cursor-pointer items-center justify-center rounded-full text-fg-muted hover:bg-surface-hover hover:text-fg pointer-coarse:size-(--merino-hit-min)"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <circle cx="8" cy="8" r="6.25" />
              <path d="M8 7.5v3.5M8 5v.01" />
            </svg>
          </PopoverTrigger>
          <PopoverContent size="sm" side="top" arrow>
            <PopoverDescription>
              Invoices and receipts go to this address. It can differ from your sign-in email.
            </PopoverDescription>
          </PopoverContent>
        </Popover>
      </div>
      <input
        id="billing-email"
        type="email"
        defaultValue="accounts@acme.example"
        className="h-9 rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-3 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
      />
    </div>
  );
}

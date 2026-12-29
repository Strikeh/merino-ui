import { Button } from "./button";

export function Example() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M8 3v10M3 8h10" />
        </svg>
        New project
      </Button>
      <Button variant="primary">
        Continue to payment
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4 [[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:-scale-x-100"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 8h10M9 4l4 4-4 4" />
        </svg>
      </Button>
      <Button render={<a href="https://example.com/status" target="_blank" rel="noreferrer" />}>
        Service status
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4 text-fg-muted [[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:-scale-x-100"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5.5 10.5 11 5M6 5h5v5" />
        </svg>
        <span className="sr-only">(opens in a new tab)</span>
      </Button>
      <Button iconOnly aria-label="Add item">
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M8 3v10M3 8h10" />
        </svg>
      </Button>
      <Button iconOnly variant="ghost" aria-label="More actions">
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="currentColor">
          <circle cx="3" cy="8" r="1.25" />
          <circle cx="8" cy="8" r="1.25" />
          <circle cx="13" cy="8" r="1.25" />
        </svg>
      </Button>
    </div>
  );
}

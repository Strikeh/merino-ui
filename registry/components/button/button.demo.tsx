import { Button, type ButtonVariant } from "./button";

const variants: ButtonVariant[] = ["primary", "secondary", "ghost", "destructive", "soft", "link"];
const sizes = ["sm", "md", "lg"] as const;

function PlusIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
    >
      <path d="M8 3v10M3 8h10" />
    </svg>
  );
}

function ArrowIcon() {
  return (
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
  );
}

function OpensElsewhereIcon() {
  return (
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
  );
}

export function Demo() {
  return (
    <div className="flex flex-col gap-6">
      {sizes.map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-3">
          {variants.map((variant) => (
            <Button key={variant} variant={variant} size={size}>
              {variant === "destructive"
                ? "Delete project"
                : `${variant[0]?.toUpperCase()}${variant.slice(1)} action`}
            </Button>
          ))}
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="primary">
          <PlusIcon />
          New project
        </Button>
        <Button iconOnly aria-label="Add item">
          <PlusIcon />
        </Button>
        <Button variant="primary" loading>
          Saving
        </Button>
        <Button variant="secondary" disabled>
          Unavailable
        </Button>
        <Button variant="primary" disabled>
          Unavailable
        </Button>
        <Button variant="ghost" render={<a href="#docs" />}>
          Read the docs
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button count={12}>Inbox</Button>
        <Button variant="soft" count={3}>
          Reviews
        </Button>
        <Button variant="primary" shortcut="Mod K">
          Search
        </Button>
        <Button shortcut="Mod S">Save draft</Button>
        <Button variant="link" render={<a href="#docs" />}>
          Read the changelog
        </Button>
        <Button variant="link" count={1204}>
          All comments
        </Button>
        <Button variant="soft" disabled>
          Soft unavailable
        </Button>
        <Button variant="link" disabled>
          Link unavailable
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="primary">
          Continue to payment
          <ArrowIcon />
        </Button>
        <Button variant="soft" size="lg">
          Start the tour
          <ArrowIcon />
        </Button>
        <Button render={<a href="#status" />}>
          Service status
          <OpensElsewhereIcon />
        </Button>
      </div>
      <div className="flex flex-col gap-2 border-t border-hairline pt-6 sm:flex-row sm:justify-end">
        <Button className="w-full sm:w-auto">Keep editing</Button>
        <Button variant="primary" className="w-full sm:w-auto">
          Publish article
        </Button>
      </div>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="button"][data-variant="primary"]:not([data-disabled])',
  hook: "--merino-button-primary-bg",
  property: "background-color",
  accent: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="button"][data-variant="primary"][data-size="sm"]' },
  { press: "Tab", expectFocus: '[data-slot="button"][data-variant="secondary"][data-size="sm"]' },
];

import { IconButton } from "./icon-button";

export function Example() {
  return (
    <IconButton label="Add item" variant="secondary" tooltip={false}>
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
    </IconButton>
  );
}

import { IconButton } from "./icon-button";

export function Example() {
  return (
    <div className="flex items-center gap-1">
      <IconButton label="Edit page" shortcut="E">
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          <path d="m10.5 2.5 3 3L5 14H2v-3l8.5-8.5Z" />
        </svg>
      </IconButton>
      <IconButton label="Duplicate page">
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
          <path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" />
        </svg>
      </IconButton>
    </div>
  );
}

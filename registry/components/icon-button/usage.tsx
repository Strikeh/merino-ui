import { IconButton } from "./icon-button";

export function RowActions() {
  return (
    <IconButton label="Edit page" shortcut="E" onClick={() => console.log("edit")}>
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="currentColor">
        <path d="m10.5 2.5 3 3L5 14H2v-3l8.5-8.5Z" />
      </svg>
    </IconButton>
  );
}

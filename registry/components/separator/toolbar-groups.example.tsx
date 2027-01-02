import { Separator } from "./separator";

export function Example() {
  return (
    <div
      role="toolbar"
      aria-label="Text formatting"
      className="flex h-9 items-center gap-2 rounded-card border border-hairline px-2 text-ui-sm text-fg"
    >
      <span>Bold</span>
      <span>Italic</span>
      <Separator orientation="vertical" className="my-2" />
      <span>Left</span>
      <span>Centre</span>
      <span>Right</span>
    </div>
  );
}

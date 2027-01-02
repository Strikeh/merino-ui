import { ScrollArea } from "./scroll-area";

export function ChangeLog() {
  return (
    <ScrollArea
      aria-label="Release notes"
      className="h-48 w-80 rounded-card border border-hairline"
    >
      <ul className="grid gap-2 p-3 text-ui-sm">
        <li>2.4 adds CSV export.</li>
        <li>2.3 fixes the date picker on Safari.</li>
        <li>2.2 speeds up the invoice list.</li>
        <li>2.1 adds dark mode.</li>
      </ul>
    </ScrollArea>
  );
}

import { ScrollArea } from "./scroll-area";

const notes = [
  ["2.6", "Adds CSV export"],
  ["2.5", "Speeds up the list"],
  ["2.4", "Adds dark mode"],
  ["2.3", "Fixes the date picker"],
  ["2.2", "Adds team roles"],
  ["2.1", "Adds French"],
] as const;

export function Cover() {
  return (
    <ScrollArea
      aria-label="Release notes"
      className="h-[148px] w-[272px] rounded-[14px] border border-border bg-surface-raised shadow-ui-lg"
    >
      <ul className="grid gap-3.5 p-4">
        {notes.map(([version, text]) => (
          <li key={version} className="flex gap-3.5">
            <span className="font-medium tabular-nums">{version}</span>
            <span className="text-fg-muted">{text}</span>
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}

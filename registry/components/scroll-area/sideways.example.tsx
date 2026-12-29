import { ScrollArea } from "./scroll-area";

const tags = ["Roasters", "Grinders", "Filters", "Kettles", "Scales", "Mugs", "Beans", "Servers"];

export function Example() {
  return (
    <ScrollArea
      orientation="horizontal"
      aria-label="Categories"
      className="w-full max-w-sm rounded-card border border-border bg-surface text-ui-sm text-fg"
    >
      <ul className="flex w-max gap-6 p-4">
        {tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
    </ScrollArea>
  );
}

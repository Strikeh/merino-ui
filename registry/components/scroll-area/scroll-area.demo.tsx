import { ScrollArea } from "./scroll-area";

const notes = [
  "2.4 adds CSV export for invoices.",
  "2.3 fixes the date picker on Safari.",
  "2.2 speeds up the invoice list.",
  "2.1 adds a dark mode.",
  "2.0 introduces workspaces.",
  "1.9 lets you pin favourite reports.",
  "1.8 adds keyboard shortcuts.",
  "1.7 improves search ranking.",
  "1.6 adds two-factor sign-in.",
  "1.5 supports bank import.",
];

const tags = ["Roasters", "Grinders", "Filters", "Kettles", "Scales", "Mugs", "Beans", "Servers"];

export function Demo() {
  return (
    <div className="grid max-w-md gap-8 text-ui-sm text-fg">
      <ScrollArea
        aria-label="Release notes"
        className="h-48 rounded-card border border-border bg-surface"
      >
        <ul className="grid gap-3 p-4">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </ScrollArea>
      <ScrollArea
        orientation="horizontal"
        aria-label="Categories"
        className="rounded-card border border-border bg-surface"
      >
        <ul className="flex w-max gap-6 p-4">
          {tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="scroll-area"]',
  hook: "--merino-border",
  property: "border-top-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="scroll-area-viewport"]' },
  {
    press: "End",
    expectAttr: {
      selector: '[data-slot="scroll-area-viewport"]',
      name: "data-overflow-y-start",
      value: "",
    },
  },
];

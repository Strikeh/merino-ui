import { ScrollArea, type ScrollAreaOrientation } from "./scroll-area";

const releases = ["2.4", "2.3", "2.2", "2.1", "2.0", "1.9", "1.8", "1.7", "1.6", "1.5"];
const tags = ["Roasters", "Grinders", "Filters", "Kettles", "Scales", "Mugs", "Beans", "Servers"];

type Values = Record<string, string | number | boolean>;

/** The one scrolling box the settings panel changes. */
export function Play({ values }: { values: Values }) {
  const orientation = values.orientation as ScrollAreaOrientation;
  return (
    <ScrollArea
      key={orientation}
      aria-label="Release notes"
      orientation={orientation}
      fade={values.fade === true}
      className="h-48 w-full max-w-72 rounded-card border border-border bg-surface text-ui-sm text-fg"
    >
      {orientation === "horizontal" ? (
        <ul className="flex h-47 w-max items-center gap-6 px-4">
          {tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      ) : (
        <ul className={`grid gap-3 p-4 ${orientation === "both" ? "w-max" : ""}`}>
          {releases.map((version) => (
            <li key={version}>
              {version} adds CSV export
              {orientation === "both" ? ", bank import and a faster invoice list." : "."}
            </li>
          ))}
        </ul>
      )}
    </ScrollArea>
  );
}

export function snippet() {
  return { children: "…" };
}

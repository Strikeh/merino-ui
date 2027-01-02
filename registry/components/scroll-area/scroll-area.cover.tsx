import { ScrollArea } from "./scroll-area";

const sources = [
  ["Courier rates", "4 quotes", "meadow", "M2.5 3.5h11v9h-11zM2.5 6.5h11M2.5 9.5h11M6.5 6.5v6"],
  ["Late parcels", "6 quotes", "iris", "M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z"],
  ["Box sizes", "3 quotes", "cobalt", "M4 2.5h5l3 3v8H4zM9 2.5v3h3M6 8.5h4M6 11h4"],
  [
    "Saturday map",
    "2 quotes",
    "ember",
    "M8 14c3-3 4.5-5.2 4.5-7.2a4.5 4.5 0 0 0-9 0C3.5 8.8 5 11 8 14z",
  ],
  ["Depot call", "7 quotes", "rose", "M3 6.5v3M5.5 4.5v7M8 2.5v11M10.5 5v6M13 6.5v3"],
  ["Returns", "5 quotes", "meadow", "M2.5 3.5h11v9h-11zM2.5 6.5h11M2.5 9.5h11M6.5 6.5v6"],
] as const;

/* The box is what the drawing measures: without this it takes the first source's icon. */
export const drawingPart = '[class*="shadow-ui-lg"]';

export function Cover() {
  return (
    <div className="w-[272px] overflow-hidden rounded-[14px] border border-hairline bg-surface-raised shadow-ui-lg">
      <ScrollArea aria-label="Sources" className="h-[124px]">
        <ul className="grid gap-2.5 p-3.5">
          {sources.map(([title, quotes, hue, icon]) => (
            <li key={title} className="flex items-center gap-3">
              <span
                data-accent={hue}
                className="grid size-7 place-items-center rounded-piece bg-accent-subtle text-accent-text"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="size-3.5 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.25]"
                >
                  <path d={icon} />
                </svg>
              </span>
              <span className="flex-1 font-medium">{title}</span>
              <span className="text-fg-muted tabular-nums">{quotes}</span>
            </li>
          ))}
        </ul>
      </ScrollArea>
      <ScrollArea orientation="horizontal" aria-label="Files" className="border-t border-hairline">
        <ul className="flex w-max gap-1.5 px-3.5 py-3 text-ui-xs font-medium">
          {["rates.csv", "box-sizes.pdf", "saturday.png", "call.m4a"].map((file) => (
            <li key={file} className="rounded-button border border-hairline px-2 py-1">
              {file}
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  );
}

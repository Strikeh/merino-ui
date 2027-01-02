import { cn } from "@merino-ui/core";
import { ScrollArea } from "./scroll-area";

const shops = ["Ghent", "Antwerp", "Leuven", "Bruges", "Namur", "Liège", "Online"];

const stock = [
  ["Hand grinder", 12, 8, 3, 0, 5, 7, 64],
  ["Pour-over kettle", 6, 9, 4, 2, 0, 3, 41],
  ["Paper filters", 140, 96, 88, 52, 47, 61, 820],
  ["Glass server", 7, 0, 6, 4, 3, 2, 35],
  ["Brew scale", 11, 14, 5, 6, 2, 0, 58],
  ["Travel mug", 23, 31, 18, 12, 9, 15, 204],
  ["Milk jug", 9, 6, 0, 3, 4, 5, 47],
  ["Cleaning brush", 34, 27, 19, 16, 11, 13, 150],
] as const;

const head = "h-10 border-b border-hairline px-3 font-medium";

/** What stays put would fade too, so the fade is off and the scrollbars show that there is more. */
export function Example() {
  return (
    <ScrollArea
      orientation="both"
      fade={false}
      scrollbar="always"
      aria-label="Stock by shop"
      className="h-56 w-full max-w-md rounded-card border border-hairline bg-surface"
      viewportClassName="scroll-ps-40 scroll-pt-10"
    >
      <table className="w-max border-separate border-spacing-0 pe-2 pb-3 text-ui-sm text-fg">
        <thead className="sticky top-0 z-2 bg-surface">
          <tr>
            <th
              scope="col"
              className={cn(head, "sticky start-0 z-1 w-40 border-e bg-surface ps-4 text-start")}
            >
              In stock
            </th>
            {shops.map((shop) => (
              <th key={shop} scope="col" className={cn(head, "min-w-20 text-end")}>
                {shop}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {stock.map(([item, ...counts]) => (
            <tr key={item}>
              {/* On a scaled screen a pinned cell can end between two pixels. The line of its own colour under
                  it keeps what scrolls behind from showing there. */}
              <th
                scope="row"
                className="sticky start-0 z-1 h-9 border-e border-hairline bg-surface ps-4 pe-3 text-start font-normal shadow-[0_1px_0_var(--merino-surface)]"
              >
                {item}
              </th>
              {counts.map((count, shop) => (
                <td
                  key={shops[shop]}
                  className={cn(
                    "px-3 text-end tabular-nums",
                    count === 0 && "font-medium text-danger-text",
                  )}
                >
                  {count}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollArea>
  );
}

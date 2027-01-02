"use client";

import { useState } from "react";
import { cn } from "@merino-ui/core";
import { ScrollArea } from "./scroll-area";

const days = [
  { day: "Mon", date: 11, free: 3 },
  { day: "Tue", date: 12, free: 1 },
  { day: "Wed", date: 13, free: 0 },
  { day: "Thu", date: 14, free: 4 },
  { day: "Fri", date: 15, free: 2 },
  { day: "Mon", date: 18, free: 6 },
  { day: "Tue", date: 19, free: 0 },
  { day: "Wed", date: 20, free: 5 },
  { day: "Thu", date: 21, free: 2 },
  { day: "Fri", date: 22, free: 4 },
] as const;

/** The row stops at a day: snap classes go on the viewport and the days, as on any scroller. */
export function Example() {
  const [chosen, setChosen] = useState<number>(12);
  return (
    <ScrollArea
      orientation="horizontal"
      aria-label="Days in January"
      className="w-full max-w-96 rounded-card border border-hairline bg-surface text-ui-sm text-fg"
      viewportClassName="snap-x"
    >
      {/* The room under the days is the scrollbar's. */}
      <ul className="flex w-max gap-2 p-4 pb-5">
        {days.map(({ day, date, free }) => (
          <li key={date} className="snap-start">
            <button
              type="button"
              aria-pressed={date === chosen}
              disabled={free === 0}
              onClick={() => setChosen(date)}
              className={cn(
                "grid w-18 justify-items-center gap-0.5 rounded-control border border-transparent py-2.5 disabled:text-fg-disabled",
                "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
                date === chosen
                  ? "bg-accent text-accent-fg"
                  : "bg-fill enabled:hover:bg-fill-hover",
              )}
            >
              <span className="text-ui-xs">{day}</span>
              <span className="text-ui-lg font-semibold tabular-nums">{date}</span>
              <span className="text-ui-xs">{free === 0 ? "Full" : `${free} free`}</span>
            </button>
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}

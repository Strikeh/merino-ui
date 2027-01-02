"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "../button/button";
import { ScrollArea } from "./scroll-area";

const stops = [
  ["Bakery Vermeer", "Ghent"],
  ["Café Lumen", "Aalst"],
  ["Hotel Astor", "Brussels"],
  ["The Corner Desk", "Mechelen"],
  ["Studio Marlo", "Antwerp"],
  ["Library café", "Lier"],
  ["Bistro Noor", "Leuven"],
  ["Tea room Elm", "Tienen"],
] as const;

/** A max height instead of a height: the box is as tall as its rows until it reaches it. */
export function Example() {
  const [count, setCount] = useState(3);
  const route = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (route.current) route.current.scrollTop = route.current.scrollHeight;
  }, [count]);

  return (
    <div className="grid w-full max-w-80 gap-3">
      <ScrollArea
        aria-label="Stops on the route"
        viewportRef={route}
        className="max-h-52 rounded-card border border-hairline bg-surface"
      >
        <ol className="divide-y divide-hairline text-ui-sm">
          {stops.slice(0, count).map(([name, town]) => (
            <li key={name} className="flex justify-between gap-4 px-4 py-2.5">
              <span className="truncate font-medium">{name}</span>
              <span className="text-fg-muted">{town}</span>
            </li>
          ))}
        </ol>
      </ScrollArea>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="secondary"
          disabled={count === stops.length}
          onClick={() => setCount(count + 1)}
        >
          Add a stop
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={count === 1}
          onClick={() => setCount(count - 1)}
        >
          Take one off
        </Button>
      </div>
    </div>
  );
}

import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Toggle } from "../toggle/toggle";
import { Card, CardDescription, CardFacts, CardMedia, CardOverlay, CardTitle } from "./card";

const photo = new URL("./pictures/horse.webp", import.meta.url).href;

export function Example() {
  return (
    <Card className="w-full max-w-xs">
      <CardMedia ratio="4/5">
        <img src={photo} alt="A horse in the morning mist" />
        <CardOverlay side="top">
          <Badge>Fed yesterday</Badge>
          <Toggle iconOnly aria-label="Save">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-4.5 fill-none stroke-current stroke-[1.6] in-data-pressed:fill-current"
            >
              <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" />
            </svg>
          </Toggle>
        </CardOverlay>
        <CardOverlay>
          <div className="grid justify-items-start gap-1">
            <CardTitle>Morning round</CardTitle>
            <CardDescription>Hay first, then water. Count them twice at the gate.</CardDescription>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <CardFacts
              items={[
                { label: "Time", value: "40 min" },
                { label: "Horses", value: "12" },
                { label: "Weather", value: "Dry" },
              ]}
            />
            <Button variant="primary">Start</Button>
          </div>
        </CardOverlay>
      </CardMedia>
    </Card>
  );
}

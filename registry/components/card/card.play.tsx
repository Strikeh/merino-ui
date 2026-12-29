import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Toggle } from "../toggle/toggle";
import {
  Card,
  CardDescription,
  CardFacts,
  CardHeader,
  CardMedia,
  CardOverlay,
  CardTitle,
  type CardLayout,
  type CardMediaFrame,
  type CardPadding,
  type CardVariant,
} from "./card";

type Values = Record<string, string | number | boolean>;

const photo = new URL("./pictures/pottery.webp", import.meta.url).href;

/** The one card the settings panel changes. */
export function Play({ values }: { values: Values }) {
  const interactive = values.interactive === true;
  const layout = values.layout as CardLayout;
  return (
    <Card
      className={layout === "side" ? "w-[34rem] max-w-full" : "w-72 max-w-full"}
      variant={values.variant as CardVariant}
      padding={values.padding as CardPadding}
      layout={layout}
      interactive={interactive}
      // A card that takes presses is a link, and a link holds no controls, so those step aside.
      {...(interactive ? { render: <a href="#glaze-day" /> } : null)}
    >
      <CardHeader>
        <CardTitle>Glaze day</CardTitle>
        <CardDescription>Three glazes, one kiln and tea while it warms.</CardDescription>
      </CardHeader>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <CardFacts
          items={[
            { label: "Time", value: "3 hours" },
            { label: "To take home", value: "2 mugs" },
          ]}
        />
        {interactive ? null : <Button variant="primary">Join</Button>}
      </div>
      <CardMedia frame={values.frame as CardMediaFrame} ratio="16/13">
        <img src={photo} alt="Stoneware bowls and a mug on a shelf above a potter's wheel" />
        <CardOverlay side="top">
          <Badge>Next: Saturday</Badge>
          {interactive ? null : (
            <Toggle iconOnly aria-label="Save">
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="size-4.5 fill-none stroke-current stroke-[1.6] in-data-pressed:fill-current"
              >
                <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" />
              </svg>
            </Toggle>
          )}
        </CardOverlay>
      </CardMedia>
    </Card>
  );
}

const samples: Record<string, string> = {
  outline: "border-border bg-surface",
  raised: "border-border-subtle bg-surface shadow-ui-sm",
  ghost: "border-transparent",
};

/** How the panel draws a look: a small card with two lines. */
export function Sample({ value }: { prop: string; value: string | number }) {
  return (
    <span
      className={`grid h-6 w-10 content-center gap-1 rounded-control border px-1.5 ${samples[value]}`}
    >
      <span className="h-0.5 w-5 bg-fg" />
      <span className="h-0.5 w-7 bg-fg-subtle" />
    </span>
  );
}

export function snippet() {
  return { children: "…" };
}

import { Button } from "../button/button";
import {
  Card,
  CardAction,
  CardDescription,
  CardFacts,
  CardHeader,
  CardMedia,
  CardProgress,
  CardTitle,
} from "./card";

const photo = new URL("./pictures/bird.webp", import.meta.url).href;

export function Example() {
  return (
    <Card className="w-full max-w-xs">
      <CardMedia frame="inset" ratio="16/10">
        <img src={photo} alt="A great tit on a bare branch before misty hills" />
      </CardMedia>
      <CardHeader>
        <CardTitle>Birds by ear</CardTitle>
        <CardDescription>A field guide in nine parts</CardDescription>
        <CardAction className="flex flex-col items-end gap-1">
          <CardProgress value={6} max={9} label="6 of 9 parts read" />
          <span aria-hidden="true" className="text-ui-xs text-fg-muted tabular-nums">
            6 of 9 read
          </span>
        </CardAction>
      </CardHeader>
      <CardFacts
        className="justify-between border-t border-border-subtle pt-3"
        items={[
          { label: "Last read", value: "Yesterday" },
          { label: "A part", value: "12 min" },
          { label: "Pages left", value: "48" },
        ]}
      />
      <Button variant="primary" size="lg" className="w-full">
        Continue reading
      </Button>
    </Card>
  );
}

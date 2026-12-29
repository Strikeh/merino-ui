import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardLink,
  CardMedia,
  CardOverlay,
  CardTitle,
  CardAction,
} from "./card";

const photo = new URL("./pictures/wall-gate.webp", import.meta.url).href;

export function Example() {
  return (
    <Card className="w-full max-w-xs">
      <CardMedia frame="inset" ratio={1}>
        <img src={photo} alt="A gate between two stone walls" />
        <CardOverlay side="top">
          <Badge>Countryside</Badge>
          <Badge>Dogs welcome</Badge>
          <Badge
            icon={
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="m12 3 2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z" />
              </svg>
            }
          >
            <span className="sr-only">Rated </span>4.8
          </Badge>
        </CardOverlay>
      </CardMedia>
      <CardHeader>
        <CardTitle>
          <CardLink href="#gate-cottage">Gate cottage</CardLink>
        </CardTitle>
        <CardDescription>12 to 16 May · Two guests</CardDescription>
        <CardAction>
          <Badge>Last one left</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="text-fg-muted">
        Stone walls, a wood stove and forty sheep next door.
      </CardContent>
      <CardFooter className="justify-between">
        <p className="text-ui-lg font-(--merino-weight-title) tabular-nums">
          €84 <span className="text-ui-sm font-normal text-fg-muted">a night</span>
        </p>
        <Button variant="primary">Book</Button>
      </CardFooter>
    </Card>
  );
}

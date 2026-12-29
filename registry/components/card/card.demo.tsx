import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFacts,
  CardFooter,
  CardHeader,
  CardLink,
  CardMedia,
  CardOverlay,
  CardProgress,
  CardTitle,
} from "./card";

const photo = new URL("./pictures/pottery.webp", import.meta.url).href;
const pasture = new URL("./pictures/rain.webp", import.meta.url).href;

const cover =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 120"><rect width="320" height="120" fill="#7a8aa6"/><circle cx="240" cy="40" r="46" fill="#a9b6cc"/><path d="M0 120 90 50l70 70z" fill="#5c6b86"/></svg>',
  );

export function Demo() {
  return (
    <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Team plan</CardTitle>
          <CardDescription>Ten seats, billed yearly.</CardDescription>
          <CardAction>
            <Badge tone="success" dot>
              Active
            </Badge>
          </CardAction>
        </CardHeader>
        <CardContent>
          Includes every component, updates for a year and priority support.
        </CardContent>
        <CardFooter>
          <Button variant="primary">Manage plan</Button>
          <Button>View invoices</Button>
        </CardFooter>
      </Card>
      <Card variant="raised" padding="lg">
        <CardHeader>
          <CardTitle as="h2">Raised, large padding</CardTitle>
          <CardDescription>The shadow lifts it off the page.</CardDescription>
        </CardHeader>
        <CardContent>Use it for the one card that deserves attention.</CardContent>
      </Card>
      <Card variant="ghost" padding="sm">
        <CardHeader>
          <CardTitle as="h4">Ghost, small padding</CardTitle>
          <CardDescription>No border, no fill.</CardDescription>
        </CardHeader>
      </Card>
      <Card padding="none" render={<a href="#release-notes" />} interactive>
        <CardMedia>
          <img src={cover} alt="" height={120} />
        </CardMedia>
        <div className="flex flex-col gap-1 p-(--merino-card-pad)">
          <CardTitle>Release notes</CardTitle>
          <CardDescription>What changed in this version.</CardDescription>
        </div>
      </Card>
      {(["melt", "shade"] as const).map((ground) => (
        <Card key={ground}>
          <CardMedia frame="inset" ratio="1">
            <img src={photo} alt="" />
            <CardOverlay side="top">
              <Badge>For beginners</Badge>
              <Badge>6 places</Badge>
            </CardOverlay>
            <CardOverlay ground={ground}>
              <div>
                <CardTitle>Throw a bowl, {ground}</CardTitle>
                <CardDescription>One Saturday at the wheel.</CardDescription>
              </div>
              <CardFacts
                items={[
                  { label: "Time", value: "1 day" },
                  { label: "Price", value: "€65" },
                ]}
              />
              <Button>Reserve a wheel</Button>
            </CardOverlay>
          </CardMedia>
        </Card>
      ))}
      <Card layout="side" className="sm:col-span-2">
        <CardMedia frame="inset" ratio="16/9">
          <img src={pasture} alt="" />
        </CardMedia>
        <CardHeader>
          <CardTitle>
            <CardLink href="#north-pasture">North pasture</CardLink>
          </CardTitle>
          <CardDescription>Open to walkers from April.</CardDescription>
        </CardHeader>
        <CardProgress value={6} max={9} label="6 of 9 parts read" />
        <CardFooter>
          <Button>Directions</Button>
        </CardFooter>
      </Card>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="card"][data-variant="outline"]',
  hook: "--merino-card-border",
  property: "border-top-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: 'button[data-slot="button"]:focus' },
  { press: "Tab", expectFocus: 'button[data-slot="button"]:focus' },
  { press: "Tab", expectFocus: 'a[data-slot="card"]:focus' },
  { press: "Tab", expectFocus: 'button[data-slot="button"]:focus' },
  { press: "Tab", expectFocus: 'button[data-slot="button"]:focus' },
  { press: "Tab", expectFocus: 'a[data-slot="card-link"]:focus' },
];

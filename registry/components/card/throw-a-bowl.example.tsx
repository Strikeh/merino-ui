import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Card, CardDescription, CardMedia, CardOverlay, CardTitle } from "./card";

const photo = new URL("./pictures/pottery.webp", import.meta.url).href;

export function Example() {
  return (
    <Card className="w-full max-w-xs">
      <CardMedia ratio="3/4">
        <img src={photo} alt="Stoneware bowls and a mug on a shelf above a potter's wheel" />
        <CardOverlay>
          <div className="grid justify-items-start gap-1">
            <div className="flex items-baseline justify-between gap-3">
              <CardTitle>Throw a bowl</CardTitle>
              <Badge>€65</Badge>
            </div>
            <CardDescription>
              One Saturday at the wheel. What you make goes home with you.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Badge>For beginners</Badge>
            <Badge>6 places</Badge>
          </div>
          <Button variant="primary" size="lg" className="w-full">
            Reserve a wheel
          </Button>
        </CardOverlay>
      </CardMedia>
    </Card>
  );
}

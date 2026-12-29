import { Button } from "../button/button";
import { Card, CardDescription, CardMedia, CardOverlay, CardTitle } from "./card";

export const coverWidth = 448;

const photo = new URL("./pictures/pottery.webp", import.meta.url).href;

export function Cover() {
  return (
    <Card variant="raised" className="w-[240px] shadow-ui-lg">
      <CardMedia frame="inset" ratio="1">
        <img src={photo} alt="" />
        <CardOverlay>
          <div>
            <CardTitle>Throw a bowl</CardTitle>
            <CardDescription>One Saturday at the wheel.</CardDescription>
          </div>
          <Button size="sm" variant="primary" className="w-full">
            Reserve a wheel
          </Button>
        </CardOverlay>
      </CardMedia>
    </Card>
  );
}

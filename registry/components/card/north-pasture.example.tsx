import { Button } from "../button/button";
import { Card, CardDescription, CardLink, CardMedia, CardOverlay, CardTitle } from "./card";

const photo = new URL("./pictures/rain.webp", import.meta.url).href;

export function Example() {
  return (
    <Card className="w-full max-w-xs">
      <CardMedia frame="inset" ratio={1}>
        <img src={photo} alt="Green hills under rain" />
        <CardOverlay>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <div>
              <CardTitle>
                <CardLink href="#north-pasture">North pasture</CardLink>
              </CardTitle>
              <CardDescription>Yorkshire Dales</CardDescription>
            </div>
            <Button>
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="size-4 fill-none stroke-current stroke-[1.6]"
              >
                <path d="M20 4 4 11l7 2 2 7z" />
              </svg>
              Directions
            </Button>
          </div>
        </CardOverlay>
      </CardMedia>
    </Card>
  );
}

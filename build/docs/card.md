# Card

> A surface that groups related content: header, photo, content and footer parts, words and chips on a photo, facts, progress, three looks, link or button behaviour and a link that the whole card follows.

Item `card`, kind component, category `layout`, free (MIT).

## When to use

- Grouping related content, such as a plan, a project or a summary, on its own surface.
- A teaser for a place, a course or a product, with its photo above, below, beside or behind the words.
- A clickable teaser that leads to a page: put a CardLink in its title.

## When not to use

- A whole page section; use plain layout with headings.
- Content that must interrupt the person; use a dialog or an alert.
- A card inside a card; flatten it with the ghost variant or a divider.

## Install

```sh
npx shadcn@latest add @merino-ui/card
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/card.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
import { Button } from "@/components/merino-ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/merino-ui/card";

export function PlanCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Team plan</CardTitle>
        <CardDescription>Ten seats, billed yearly.</CardDescription>
      </CardHeader>
      <CardContent>Includes every component and priority support.</CardContent>
      <CardFooter>
        <Button variant="primary">Choose plan</Button>
      </CardFooter>
    </Card>
  );
}
```

## Examples

### Looks

Outline by default, raised for the card that matters, ghost inside another surface, and a card that is one link.

```tsx
import { Card, CardContent, CardDescription, CardHeader, CardLink, CardTitle } from "@/components/merino-ui/card";

export function Example() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Outline</CardTitle>
          <CardDescription>A thin border.</CardDescription>
        </CardHeader>
      </Card>
      <Card variant="raised" padding="lg">
        <CardHeader>
          <CardTitle>Raised</CardTitle>
          <CardDescription>Honey sold this month</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-ui-2xl font-(--merino-weight-title) tabular-nums">486 kg</p>
        </CardContent>
      </Card>
      <Card variant="ghost" padding="none">
        <CardHeader>
          <CardTitle>Ghost</CardTitle>
          <CardDescription>No border, no fill and no padding.</CardDescription>
        </CardHeader>
      </Card>
      <Card interactive>
        <CardHeader>
          <CardTitle>
            <CardLink href="#walking-guide">Link card</CardLink>
          </CardTitle>
          <CardDescription>The whole card follows the link in its title.</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
```

### Morning round

The photo fills the card: chips on top, words, facts and a button on it.

Also needs `badge`, `button`, `toggle`: `npx shadcn@latest add @merino-ui/badge @merino-ui/button @merino-ui/toggle`.

```tsx
import { Badge } from "@/components/merino-ui/badge";
import { Button } from "@/components/merino-ui/button";
import { Toggle } from "@/components/merino-ui/toggle";
import { Card, CardDescription, CardFacts, CardMedia, CardOverlay, CardTitle } from "@/components/merino-ui/card";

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
```

### Gate cottage

A framed photo with tags and a rating, then title, price and a button that keeps its own press.

Also needs `badge`, `button`: `npx shadcn@latest add @merino-ui/badge @merino-ui/button`.

```tsx
import { Badge } from "@/components/merino-ui/badge";
import { Button } from "@/components/merino-ui/button";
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
} from "@/components/merino-ui/card";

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
        <CardDescription>12 to 16 May, two guests</CardDescription>
        <CardAction>
          <Badge>Last one left</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="text-fg-muted">
        Stone walls, a wood stove and four horses next door.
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
```

### Throw a bowl

Melt, the default ground, blurs the photo into its own colour under the words. ground="shade" keeps it sharp.

Also needs `badge`, `button`: `npx shadcn@latest add @merino-ui/badge @merino-ui/button`.

```tsx
import { Badge } from "@/components/merino-ui/badge";
import { Button } from "@/components/merino-ui/button";
import { Card, CardDescription, CardMedia, CardOverlay, CardTitle } from "@/components/merino-ui/card";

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
```

### Birds by ear

Progress as a line with dots to come, and a row of facts.

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
import { Button } from "@/components/merino-ui/button";
import {
  Card,
  CardAction,
  CardDescription,
  CardFacts,
  CardHeader,
  CardMedia,
  CardProgress,
  CardTitle,
} from "@/components/merino-ui/card";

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
        className="justify-between border-t border-hairline pt-3"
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
```

### North pasture

A small framed place: the card follows its title, and Directions stays a button of its own.

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
import { Button } from "@/components/merino-ui/button";
import { Card, CardDescription, CardLink, CardMedia, CardOverlay, CardTitle } from "@/components/merino-ui/card";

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
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `"outline" \| "raised" \| "ghost"` | `"outline"` | Card: hairline, shadow, or neither. Defaults to outline. |
| `padding` | `"none" \| "sm" \| "md" \| "lg"` | `"md"` | Card: inner space scaled from --merino-card-pad. Defaults to md. |
| `interactive` | `boolean` | `false` | Card: adds hover and press states. Pair it with a CardLink, or with render={<a href="…" />} on a card without controls. |
| `layout` | `"stack" \| "side"` | `"stack"` | Card: side puts CardMedia beside the other parts, first child at the start and last child at the end, and stacks them under 420 px of the card's own width. |
| `frame` | `"edge" \| "inset"` | `"edge"` | CardMedia: edge runs to the border; inset stands 6 px inside it with a corner 6 px smaller. |
| `ratio` | `number \| string` |  | CardMedia: width over height, such as 1 or "16/10". The picture fills the box, which grows with the words on it. |
| `side` | `"bottom" \| "top"` | `"bottom"` | CardOverlay: the edge of the photo it lies on; bottom for words, top for chips and buttons. |
| `ground` | `"melt" \| "shade" \| "none"` | `"melt" at the bottom, "none" at the top` | CardOverlay: melt blurs and darkens the photo under the words, shade darkens it, none leaves it bare. |
| `items` | `{ label: string; value: ReactNode }[]` |  | CardFacts: the values, each over its label. |
| `value` | `number` |  | CardProgress: how many are done. |
| `max` | `number` |  | CardProgress: how many there are; more than 20 are drawn in proportion. |
| `label` | `string` |  | CardProgress: the spoken text, such as "6 of 9 parts read". Defaults to "6 of 9". |
| `as` | `"h2" \| "h3" \| "h4"` | `"h3"` | CardTitle: heading level. Defaults to h3. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Card and CardLink: render as a link or another element, such as the router's Link; their hooks are kept. |
| `className` | `string` |  | Every part: merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Card: applied to the root element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop on every part; Card's points at the root. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab, Shift+Tab | A plain card is not a tab stop. A link or button card, a CardLink and each control on the card are. |
| Enter | Follows a link card or a CardLink; Space or Enter presses a button. |

## Accessibility

- A plain card has no role; give CardTitle a heading level that fits the page outline.
- A CardLink is named by its own text, and its press area covers the card. A button beside it is a separate control with its own press.
- A card rendered as a link is one link: keep its text short and put no links or buttons inside.
- Words on a CardOverlay keep 4.5:1 and marks 3:1 over any photo with melt or shade; the ground turns solid for reduced transparency, more contrast and forced colours. With ground="none", put only chips and buttons there: they bring their own fill.
- CardFacts is a description list that reads each label before its value. CardProgress is an image named by label.
- Give a photo that says something an alt text, and an empty one if the words already say it.
- Focus shows on :focus-visible through the foundation's [data-slot] rule; coarse pointers get 44 px targets.

## Motion

Interactive cards fade their background and border over --merino-dur-fast and scale down to --merino-press-scale while pressed. A photo with a ratio or words on it zooms to --merino-photo-zoom while the pointer is on the card. With reduced motion both scales are 1 and only colour changes.

## Responsive

A card fills its container. layout="side" stacks under 420 px of the card's own width. Header actions stay in the right column; footers and facts wrap; words on a photo make the photo taller instead of being cut.

## Notes for AI

- Compose Card with CardHeader (CardTitle, CardDescription, CardAction), CardMedia, CardContent and CardFooter; every part is optional. CardOverlay goes inside CardMedia; CardFacts, CardProgress and CardLink go anywhere in the card.
- For a clickable card put <CardLink href="/path"> inside CardTitle, and add interactive for the hover states. Buttons on the card keep their own press.
- Words on a photo: <CardMedia ratio="4/5"><img … /><CardOverlay>…</CardOverlay></CardMedia>. Make that media the card's only child and it fills the card.
- Keep the default ground for words; use ground="shade" when the lower part of the photo must stay sharp. Button and Badge inside an overlay need no colour classes.
- CardMedia cancels the card's padding; put it first or last. Without a ratio or an overlay, give the image an explicit height or aspect ratio.
- layout="side" needs a width from its container; do not place it in a shrink-to-fit box.
- The photo values are foundation tokens (--merino-photo-*); override them there, not per card.

## Related

Links to read next; none of them is installed with this item.

- [Badge](https://merino-ui.com/badge/markdown) (`badge`)
- [Dialog](https://merino-ui.com/dialog/markdown) (`dialog`)
- [Empty state](https://merino-ui.com/empty-state/markdown) (`empty-state`)

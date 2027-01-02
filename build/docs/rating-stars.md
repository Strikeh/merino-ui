# Rating stars

> A rating from 0 to 5 as five soft stars, half stars included, in three sizes and colours, read out as one sentence.

Item `rating-stars`, kind component, category `data-display`, free (MIT).

## When to use

- The average rating of a product, a service or a place, beside its name or its review count.
- The rating one person gave, above their review.

## When not to use

- Asking someone for a rating; use a radio group with five choices.
- Something nobody has rated yet; write "No reviews yet" instead of five empty stars.
- A level that is no opinion, such as storage used; use a meter.

## Install

```sh
npx shadcn@latest add @merino-ui/rating-stars
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/rating-stars.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`.

## Usage

```tsx
import { RatingStars } from "@/components/merino-ui/rating-stars";

export function ProductRating({ average }: { average: number }) {
  return <RatingStars rating={average} showValue />;
}
```

## Examples

### Score and review count

showValue writes the number, and a link leads to the reviews it comes from.

```tsx
import { RatingStars } from "@/components/merino-ui/rating-stars";

export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <RatingStars rating={4.5} showValue />
      <a
        href="#reviews"
        className="inline-flex items-center text-ui-sm text-accent-text underline underline-offset-2 pointer-coarse:min-h-(--merino-hit-min)"
      >
        2,431 reviews
      </a>
    </div>
  );
}
```

### Reviews

The small size beside each name, with half a star where someone gave one.

Also needs `avatar`: `npx shadcn@latest add @merino-ui/avatar`.

```tsx
import { Avatar, AvatarFallback } from "@/components/merino-ui/avatar";
import { RatingStars } from "@/components/merino-ui/rating-stars";

const reviews = [
  {
    name: "Ines Okafor",
    initials: "IO",
    rating: 5,
    text: "We moved every invoice over in an afternoon, and nobody asked for the old tool back.",
  },
  {
    name: "Tomás Rey",
    initials: "TR",
    rating: 3.5,
    text: "Fast and clear. I still miss a way to split one payment over two projects.",
  },
];

export function Example() {
  return (
    <ul className="w-full max-w-lg divide-y divide-hairline">
      {reviews.map((review) => (
        <li key={review.name} className="flex gap-3 py-4 first:pt-0 last:pb-0">
          <Avatar>
            <AvatarFallback>{review.initials}</AvatarFallback>
          </Avatar>
          <div className="grid min-w-0 gap-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
              <span className="text-ui-base font-medium text-fg">{review.name}</span>
              <RatingStars rating={review.rating} size="sm" />
            </div>
            <p className="max-w-prose text-ui-base leading-ui-body text-fg-muted">{review.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
```

### Rating breakdown

The average beside a meter for each number of stars.

Also needs `card`, `meter`: `npx shadcn@latest add @merino-ui/card @merino-ui/meter`.

```tsx
import { Card } from "@/components/merino-ui/card";
import { Meter } from "@/components/merino-ui/meter";
import { RatingStars } from "@/components/merino-ui/rating-stars";

const shares = [
  { stars: 5, share: 68 },
  { stars: 4, share: 21 },
  { stars: 3, share: 7 },
  { stars: 2, share: 3 },
  { stars: 1, share: 1 },
];

export function Example() {
  return (
    <Card
      padding="lg"
      className="w-full max-w-lg gap-6 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="grid justify-items-start gap-2">
        <p className="font-display text-ui-4xl leading-none font-semibold text-fg">4.5</p>
        <RatingStars rating={4.5} precision="exact" />
        <p className="text-ui-sm text-fg-muted">1,204 reviews</p>
      </div>
      <ul className="grid w-full gap-2 sm:max-w-64">
        {shares.map(({ stars, share }) => (
          <li
            key={stars}
            className="grid grid-cols-[0.75rem_1fr_2.25rem] items-center gap-3 text-ui-sm text-fg-muted tabular-nums"
          >
            <span aria-hidden="true">{stars}</span>
            <Meter aria-label={`${stars}-star reviews`} value={share} tone="warning" />
            <span aria-hidden="true" className="text-end">
              {share}%
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
```

### Half or exact

4.7 fills to the nearest half, or with precision="exact" to seven tenths of the last star.

```tsx
import { RatingStars } from "@/components/merino-ui/rating-stars";

export function Example() {
  return (
    <dl className="grid grid-cols-[auto_auto] items-center justify-start gap-x-6 gap-y-3 text-ui-base text-fg-muted">
      <dt>Nearest half</dt>
      <dd>
        <RatingStars rating={4.7} size="lg" showValue />
      </dd>
      <dt>Exact share</dt>
      <dd>
        <RatingStars rating={4.7} precision="exact" size="lg" showValue />
      </dd>
    </dl>
  );
}
```

### Another language

label and locale translate the sentence and the number; in Arabic the stars fill from the right.

```tsx
import { RatingStars } from "@/components/merino-ui/rating-stars";

export function Example() {
  return (
    <div className="grid justify-items-start gap-4">
      <RatingStars
        rating={3.5}
        showValue
        locale="nl"
        lang="nl"
        label="Beoordeeld met 3,5 van de 5 sterren"
      />
      {/* On a right-to-left page the stars fill from the right. */}
      <div dir="rtl" lang="ar">
        <RatingStars rating={3.5} showValue label="التقييم 3.5 من 5" />
      </div>
    </div>
  );
}
```

### Sizes and colours

Three sizes, the three tones, and a text colour class for any other colour.

```tsx
import { RatingStars } from "@/components/merino-ui/rating-stars";

export function Example() {
  return (
    <div className="grid justify-items-start gap-4">
      <RatingStars rating={4.5} size="sm" />
      <RatingStars rating={4.5} tone="accent" />
      <RatingStars rating={4.5} tone="neutral" />
      <RatingStars
        rating={4.5}
        size="lg"
        className="text-(--merino-success-mark,var(--merino-success))"
      />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `rating` | `number` |  | The rating, from 0 to 5. A number outside that range counts as its nearest end. |
| `precision` | `"half" \| "exact"` | `"half"` | Fills the last star by halves, or to the exact share; the number keeps one decimal. Defaults to half. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Star size: 12, 16 or 20 px. Defaults to md. |
| `tone` | `"gold" \| "accent" \| "neutral"` | `"gold"` | Colour of the filled stars; a text colour class sets any other. Defaults to gold. |
| `showValue` | `boolean` | `false` | Writes the rating as a number after the stars. Defaults to false. |
| `label` | `string` |  | What a screen reader says in place of "Rated 3.5 out of 5", for a page in another language. |
| `locale` | `string` | `"en"` | Language the number is written in, such as "nl" for 3,5. Defaults to en, as the sentence is. |
| `className` | `string` |  | Merged last on the root, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root. |
| `ref` | `Ref<HTMLSpanElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- The root has role=img with one name, "Rated 3.5 out of 5", so a screen reader says a sentence and not five pictures.
- The number after the stars is part of that picture and is not read a second time.
- It is not a tab stop.

## Motion

None: the stars show a rating and do not move. Reduced motion changes nothing.

## Responsive

Keeps its size and never wraps. On a right-to-left page the stars fill from the right.

## Notes for AI

- It only shows a rating; for input use a radio group.
- Pass the real average, such as 4.3, and let precision decide how it is drawn; do not round it first.
- On a page in another language pass label as the whole sentence, and locale when showValue is on.
- Stars alone do not say how many people rated; put the review count beside them.

## Related

Links to read next; none of them is installed with this item.

- [Rating badge](https://merino-ui.com/rating-badge/markdown) (`rating-badge`)
- [Meter](https://merino-ui.com/meter/markdown) (`meter`)
- [Stat](https://merino-ui.com/stat/markdown) (`stat`)

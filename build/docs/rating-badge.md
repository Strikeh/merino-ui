# Rating badge

> An award badge: stars, a title and a review count between two laurel branches, plain or in a card, in three sizes.

Item `rating-badge`, kind component, category `data-display`, free (MIT).

## When to use

- An award or a rating on a landing page, near the title or the sign-up button.
- A row of two to four awards under a hero.

## When not to use

- The rating of each product in a list; use rating-stars, which take one line.
- A status, category or count beside a name; use a badge.
- An award or a number you cannot point to.

## Install

```sh
npx shadcn@latest add @merino-ui/rating-badge
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/rating-badge.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `rating-stars`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { RatingBadge } from "@/components/merino-ui/rating-badge";

export function ReviewsBadge({ count }: { count: string }) {
  return <RatingBadge title="Best design tool" description={`${count} reviews`} rating={4.5} />;
}
```

## Examples

### Above a headline

The small badge over a landing page's title and its main button.

Also needs `button`: `npx shadcn@latest add @merino-ui/button`.

```tsx
import { Button } from "@/components/merino-ui/button";
import { RatingBadge } from "@/components/merino-ui/rating-badge";

export function Example() {
  return (
    <div className="grid justify-items-center gap-5 text-center">
      <RatingBadge title="Best invoicing app" description="2,000+ reviews" size="sm" />
      <h3 className="max-w-md font-display text-ui-4xl leading-ui-title font-semibold tracking-ui-title text-balance text-fg">
        Send the invoice before the coffee is cold
      </h3>
      <Button variant="primary" size="lg" render={<a href="#start" />}>
        Start for free
      </Button>
    </div>
  );
}
```

### A row of awards

Grey laurels keep three badges quiet, and the row wraps on a phone.

```tsx
import { RatingBadge } from "@/components/merino-ui/rating-badge";

const awards = [
  { title: "Best support", description: "Spring 2026", rating: 5 },
  { title: "Easiest setup", description: "860 reviews", rating: 4.5 },
  { title: "Top value", description: "2,000+ reviews", rating: 5 },
];

export function Example() {
  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
      {awards.map((award) => (
        <li key={award.title}>
          <RatingBadge {...award} size="sm" laurelTone="neutral" />
        </li>
      ))}
    </ul>
  );
}
```

### A link to the reviews

render makes the whole raised card one link; its title is underlined under the pointer.

```tsx
import { RatingBadge } from "@/components/merino-ui/rating-badge";

export function Example() {
  return (
    <RatingBadge
      variant="raised"
      rating={4.5}
      title="Loved by finance teams"
      description="Read all 1,204 reviews"
      render={<a href="#reviews" />}
    />
  );
}
```

### Colours

tone colours the stars and laurelTone the branches.

```tsx
import { RatingBadge, type RatingBadgeProps } from "@/components/merino-ui/rating-badge";

const colours: Pick<RatingBadgeProps, "tone" | "laurelTone">[] = [
  { tone: "gold", laurelTone: "gold" },
  { tone: "gold", laurelTone: "neutral" },
  { tone: "accent", laurelTone: "accent" },
];

export function Example() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
      {colours.map((colour) => (
        <RatingBadge
          key={`${colour.tone} ${colour.laurelTone}`}
          {...colour}
          title="Best design tool"
          description="2,000+ reviews"
        />
      ))}
    </div>
  );
}
```

### Without laurels

Stars and text in a small outlined card, for a sidebar or a footer.

```tsx
import { RatingBadge } from "@/components/merino-ui/rating-badge";

export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-5">
      <RatingBadge
        variant="outline"
        size="sm"
        laurels={false}
        rating={4.5}
        title="4.5 on average"
        description="1,204 reviews"
      />
      <RatingBadge
        variant="outline"
        size="sm"
        laurels={false}
        tone="accent"
        title="Editors' choice"
        description="Spring 2026"
      />
    </div>
  );
}
```

### Right to left

In Arabic half a star fills from the right, and the branches still bow around the text.

```tsx
import { RatingBadge } from "@/components/merino-ui/rating-badge";

export function Example() {
  return (
    <div dir="rtl" lang="ar">
      <RatingBadge
        rating={4.5}
        ratingLabel="التقييم 4.5 من 5"
        title="أفضل أداة تصميم"
        description="أكثر من 2,000 تقييم"
      />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `title` | `ReactNode` |  | What was won or rated, such as "Best design tool". |
| `description` | `ReactNode` |  | The line under the title, such as "2,000+ reviews". |
| `rating` | `number` | `5` | The rating, from 0 to 5, drawn to the nearest half star. Defaults to 5. |
| `ratingLabel` | `string` |  | What a screen reader says in place of "Rated 5 out of 5", for a page in another language. |
| `variant` | `"plain" \| "outline" \| "raised"` | `"plain"` | Plain has no frame, outline draws a hairline card, raised a card with a shadow. Defaults to plain. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Size of the text, the stars and the laurels together. Defaults to md. |
| `tone` | `"gold" \| "accent" \| "neutral"` | `"gold"` | Colour of the stars. Defaults to gold. |
| `laurels` | `boolean` | `true` | Draws a laurel branch on either side. Defaults to true. |
| `laurelTone` | `"gold" \| "accent" \| "neutral"` | `"gold"` | Colour of the laurels. Defaults to gold. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Render another element, such as <a href>, keeping the badge's hooks and classes. |
| `className` | `string` |  | Merged last on the root, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab, Enter | Only when rendered as a link: Tab focuses it and Enter follows it. A plain badge is not a tab stop. |

## Accessibility

- The stars are one picture named "Rated 4.5 out of 5"; the title and the review count follow as text.
- The laurels are decoration and hidden from assistive technology.
- Rendered as a link, its name is the rating, the title and the review count, and it shows the foundation's focus ring.

## Motion

None: the badge does not move. Reduced motion changes nothing.

## Responsive

As wide as its text, up to its container; a long title wraps between the laurels.

## Notes for AI

- Use only an award or a rating the product really has, and name where it comes from in description or link to it.
- The title is plain text; pass a heading element as title where it belongs in the page outline.
- On a page in another language translate title and description, and pass ratingLabel as the whole sentence.
- For stars without a title use rating-stars.

## Related

Links to read next; none of them is installed with this item.

- [Rating stars](https://merino-ui.com/rating-stars/markdown) (`rating-stars`)
- [Badge](https://merino-ui.com/badge/markdown) (`badge`)
- [Stat](https://merino-ui.com/stat/markdown) (`stat`)

# Short read

> Text as long as the reader's time: a slider shows the marked sentences that fit, and the words that stay glide to their new place.

Item `short-read`, kind component, category `signature`, free (MIT).

## When to use

- Articles, release notes, guides and help pages whose readers have more or less time.
- Content from a CMS or MDX where a writer can mark what matters most, without a second version of the text.

## When not to use

- Terms, safety, medical or legal text, where a reader must see every sentence.
- One extra detail behind one link or heading; use collapsible or accordion.
- Summaries that need new wording; the piece only leaves sentences out and never rewrites.

## Install

```sh
npx shadcn@latest add @merino-ui/short-read
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/short-read.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `button`, `slider`. npm packages: `@base-ui/react`.

## Usage

```tsx
"use client";

import { Read, ShortRead } from "@/components/merino-ui/short-read";

export function Article() {
  return (
    <ShortRead onValueChange={(value) => console.log(value)}>
      <h2>Why the evening sky turns red</h2>
      <p>
        <Read level={1}>Sunlight loses its blue on the long way through the air.</Read>{" "}
        <Read level={2}>Air scatters blue light far more than red.</Read>{" "}
        <Read level={3}>Near sunset the light crosses much more air.</Read>
      </p>
      <ul>
        <li data-read="2">Stay twenty minutes after sunset.</li>
        <li data-read="3">Choose an evening with thin, high clouds.</li>
      </ul>
    </ShortRead>
  );
}
```

## Examples

### Release note with code

A code block and numbered steps: each list keeps its numbers while items are left out.

```tsx
import { Read, ShortRead } from "@/components/merino-ui/short-read";

export function Example() {
  return (
    // Room for the whole text, so the page stays put when the start time shortens it after load.
    <ShortRead defaultValue={15} className="min-h-156 w-full max-w-md sm:min-h-136">
      <h3>Move your exports to version 3</h3>
      <p>
        <Read level={1}>Version 3 replaces version 2, which stops on 1 June 2027.</Read>{" "}
        <Read level={2}>Most apps change one line, the address, and are done in an afternoon.</Read>{" "}
        <Read level={3}>Version 2 keeps working until that day.</Read>
      </p>
      <pre data-read="2">
        <code>{`const run = await fetch("/v3/exports", {
  method: "POST",
  body: order,
});`}</code>
      </pre>
      <h4>What changes</h4>
      <ol>
        <li data-read="2">Large exports answer with a link, not with the file itself.</li>
        <li data-read="3">Dates are in UTC, also for accounts in another time zone.</li>
        <li data-read="1">
          The field owner is now called createdBy. Rename it, or the import fails.
        </li>
        <li>The limit rises from 60 to 300 requests a minute.</li>
      </ol>
    </ShortRead>
  );
}
```

### CMS text with a start time

Plain HTML with data-read attributes, opening at 15 seconds.

```tsx
import { ShortRead } from "@/components/merino-ui/short-read";

// As a CMS would send it: the marks are attributes in the HTML.
const html = `
<h3>Before you visit the archive</h3>
<p><span data-read="1">The reading room opens on weekdays from 9:00 to 16:30.</span>
<span data-read="2">Order boxes two working days ahead, so they are waiting for you.</span>
<span data-read="3">You can order at most six boxes a day.</span></p>
<p><span data-read="1">Bring photo identification.</span>
<span data-read="2">Bags and coats go in the lockers by the entrance.</span>
<span data-read="3">Pencils are welcome; pens are not.</span></p>
<p>The nearest tram stop is Market Square, three minutes on foot.</p>`;

export function Example() {
  return (
    // Room for the whole text, so the page stays put when the start time shortens it after load.
    <ShortRead defaultValue={15} className="min-h-104 w-full max-w-md sm:min-h-88">
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </ShortRead>
  );
}
```

### A page that remembers the time

Controlled, with the reader's time kept in localStorage.

```tsx
"use client";

import { useState, useSyncExternalStore } from "react";
import { Read, ShortRead, type ShortReadValue } from "@/components/merino-ui/short-read";

const KEY = "reading-time";

// The stored time changes only through this page, so there is nothing to subscribe to.
const subscribe = () => () => {};
const stored = (): number => Number(window.localStorage.getItem(KEY));

export function Example() {
  // The server does not know the reader's time, so it sends the whole text.
  const saved = useSyncExternalStore(subscribe, stored, () => 0);
  const [chosen, setChosen] = useState<ShortReadValue>();
  const value = chosen ?? (saved > 0 ? saved : "all");
  return (
    <ShortRead
      value={value}
      onValueChange={(next) => {
        setChosen(next);
        window.localStorage.setItem(KEY, String(next));
      }}
      className="w-full max-w-md"
    >
      <h3>This week in the garden</h3>
      <p>
        <Read level={1}>Frost is due on Thursday night, so cover the young plants.</Read>{" "}
        <Read level={2}>Water in the morning, when less of it is lost to the sun.</Read>{" "}
        <Read level={3}>The last beans can stay on the plant until they rattle in the pod.</Read>
      </p>
      <p>
        <Read level={2}>Lift the potatoes before the soil turns heavy.</Read>{" "}
        <Read level={3}>Leave a few leaves on the beds for the hedgehogs.</Read>
      </p>
    </ShortRead>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | The whole text: JSX, MDX or CMS HTML. Mark parts with data-read="1", "2" or "3", or with Read. Headings always stay. |
| `value` | `number \| "all"` |  | The reader's time in seconds, or the whole text. Pair with onValueChange. The piece saves nothing itself. |
| `defaultValue` | `number \| "all"` | `"all"` | The time at first. A number shortens the text once the page runs, so the page moves then. |
| `onValueChange` | `(value: number \| "all") => void` |  | Called when the slider or a button changes the time. |
| `wordsPerMinute` | `number` |  | Reading speed. Left out, it follows the language: 236 for English, 181 for Arabic, 230 where unknown. |
| `labels` | `Partial<ShortReadLabels>` |  | Every word the piece writes itself: have, slider, all, point, whole, left, show and value. English by default. |
| `locale` | `string` |  | The language of the text, for its speed, its word count and the times. Left out, the nearest lang attribute, else English. |
| `Read: level` | `1 \| 2 \| 3` |  | Required. 1 always shows; 2 comes with more time, then 3. Unmarked paragraphs, items, pictures, code blocks, tables and quotes come last. |
| `Read: seconds` | `number` |  | How long the part takes, where counting words would be wrong, such as a diagram to study. |
| `Read: render` | `ReactElement` |  | Renders the mark on another element, such as <li />. A span by default. |
| `className` | `string` |  | Merged last onto the root element. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element, which also takes other attributes. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves to the slider, the button beside it, then each mark of left-out parts and each link in the text that shows. |
| Arrow Right, Arrow Up | More time. Left and Right swap in right-to-left pages. |
| Arrow Left, Arrow Down | Less time. |
| Home | Just the point: the 1s alone. |
| End | The whole text. |
| Enter, Space | On a mark, opens its parts and moves the focus to the first one. |

## Accessibility

- The server sends the whole text. Left-out parts stay in the page with hidden=until-found, so a link or the browser's find in page opens them; browsers without it get plain hidden, and links still open the part.
- Left-out text is out of the tab order and out of the accessibility tree until it shows.
- The slider is named The time you have and says the time and how many parts show.
- Each mark is a button that says how many parts it opens; dots, a map in thick and thin lines and an end line say what is missing, never colour alone.
- Printing shows the whole text without the controls.

## Motion

Words that leave fade, words that stay glide to their new place on --merino-spring-layout, and new words fade in after them; only what is near the screen moves. With reduced motion nothing travels: the text fades in over --merino-dur-fast.

## Responsive

Fills its column. Below 480 px wide the slider takes a row of its own. The bar sticks to the top while the text scrolls; --merino-short-read-top moves it under a fixed header and --merino-short-read-bg sets its ground.

## Notes for AI

- Mark the sentences that carry the point with data-read="1"; without a 1 the shortest time shows nothing.
- Write every marked sentence so it reads well with its unmarked and higher neighbours left out. The piece never rewrites.
- Inside a paragraph with marked sentences, mark all of them: loose text always shows.
- Do not use it for terms, safety or medical text.
- Give labels and locale together for another language.

## Related

Links to read next; none of them is installed with this item.

- [Collapsible](https://merino-ui.com/collapsible/markdown) (`collapsible`)
- [Accordion](https://merino-ui.com/accordion/markdown) (`accordion`)
- [Slider](https://merino-ui.com/slider/markdown) (`slider`)

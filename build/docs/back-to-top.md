# Back to top

> A round button that returns a page or a scroll container to its top; its edge is a ring that fills as you scroll and closes at the end.

Item `back-to-top`, kind component, category `navigation`, free (MIT).

## When to use

- Long pages, such as documentation or articles, where readers reach the end and want the top again.
- A long scroll container, such as a feed or a log, that should show how far the reader has gone.

## When not to use

- Pages shorter than about two screens; the button would hardly show.
- To report the progress of a task; use progress, which has a value assistive technology reads.
- Jumping between sections; use an On this page list of links.

## Install

```sh
npx shadcn@latest add @merino-ui/back-to-top
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/back-to-top.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `button`, `tooltip`.

## Usage

```tsx
import { BackToTop } from "@/components/merino-ui/back-to-top";

export function ArticleLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main>{children}</main>
      <BackToTop />
    </>
  );
}
```

## Examples

### Inside a scroll area

target follows a scroll container instead of the page; the button sits sticky at its end.

```tsx
"use client";

import { useLayoutEffect, useRef } from "react";
import { BackToTop } from "@/components/merino-ui/back-to-top";

const orders = Array.from({ length: 14 }, (_, index) => `Order ${4821 + index}, ready to ship`);

export function Example() {
  const list = useRef<HTMLDivElement>(null);
  // The button shows only after scrolling; the list opens part-way down so a still of it shows one.
  useLayoutEffect(() => {
    const el = list.current;
    if (el) el.scrollTop = (el.scrollHeight - el.clientHeight) * 0.4;
  }, []);
  return (
    <div
      ref={list}
      role="region"
      aria-label="Orders to ship"
      // A scrolling region must be reachable by keyboard, so it can scroll without a mouse.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="h-56 w-72 overflow-y-auto rounded-card border border-hairline bg-surface"
    >
      <ul className="divide-y divide-hairline text-ui-sm">
        {orders.map((order) => (
          <li key={order} className="px-3 py-2">
            {order}
          </li>
        ))}
      </ul>
      <BackToTop
        target={list}
        size="sm"
        showAfter={80}
        label="Back to the first order"
        className="sticky right-auto bottom-2 ms-auto me-2 mb-2 flex"
      />
    </div>
  );
}
```

### Rests above the footer

Sticky at the end of the content, it follows the view, then stops above the footer.

```tsx
"use client";

import { useRef } from "react";
import { BackToTop } from "@/components/merino-ui/back-to-top";

const sections = ["Shipping", "Returns", "Payment", "Warranty", "Privacy", "Contact"];

export function Example() {
  const page = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  return (
    <div
      ref={page}
      role="region"
      aria-label="Help centre"
      // A scrolling region must be reachable by keyboard, so it can scroll without a mouse.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="h-72 w-full max-w-md overflow-y-auto rounded-card border border-hairline bg-surface text-ui-sm"
    >
      <article className="grid gap-6 p-4">
        <h3 ref={title} className="text-ui-lg font-medium">
          Help centre
        </h3>
        {sections.map((section) => (
          <section key={section} className="grid gap-1">
            <h4 className="font-medium">{section}</h4>
            <p className="text-fg-muted">
              Answers about {section.toLowerCase()} for orders placed in the web shop.
            </p>
          </section>
        ))}
        {/* Sticky at the end of the article: it follows the view, then rests here, above the footer. */}
        <BackToTop
          target={page}
          focusTarget={title}
          showAfter={120}
          className="sticky right-auto bottom-3 ms-auto flex"
        />
      </article>
      <p className="flex gap-4 border-t border-hairline p-4 text-fg-muted">
        <span>Terms</span>
        <span>Privacy</span>
        <span>Contact</span>
      </p>
    </div>
  );
}
```

### Ink ring

tone="neutral" fills the ring in the text colour, for chrome that keeps the accent for content.

```tsx
"use client";

import { useRef } from "react";
import { BackToTop } from "@/components/merino-ui/back-to-top";

const entries = Array.from({ length: 12 }, (_, index) => `Week ${index + 1}: 38 parcels shipped`);

export function Example() {
  const log = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={log}
      role="region"
      aria-label="Shipping log"
      // A scrolling region must be reachable by keyboard, so it can scroll without a mouse.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="h-56 w-72 overflow-y-auto rounded-card border border-hairline bg-surface"
    >
      <ul className="grid gap-2 p-3 text-ui-sm">
        {entries.map((entry) => (
          <li key={entry}>{entry}</li>
        ))}
      </ul>
      <BackToTop
        target={log}
        tone="neutral"
        showAfter={80}
        className="sticky right-auto bottom-3 ms-auto me-3 mb-3 flex"
      />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `target` | `HTMLElement \| RefObject<HTMLElement \| null> \| null` | `null` | The scroll container to follow and return to the top. null follows the page. |
| `showAfter` | `number` |  | Pixels the scroller must move before the button shows. It then stays until the scroller is back at its top. Defaults to the scroller's own height, one screen for the page. |
| `focusTarget` | `HTMLElement \| RefObject<HTMLElement \| null> \| null` |  | Where focus goes on a press. Defaults to the scroller's first h1, else main for the page or the container itself. |
| `tone` | `"accent" \| "neutral"` | `"accent"` | Colour of the ring's fill: the accent track, or the text colour. |
| `size` | `"sm" \| "md" \| "lg"` | `"lg"` | The control heights; touch screens grow it to 44 px. |
| `label` | `string` | `"Back to top"` | The accessible name and the tooltip text. |
| `children` | `ReactNode` |  | Replaces the arrow-up icon. It is decorative, so label names the button. |
| `container` | `HTMLElement \| ref` |  | Mount point of the tooltip, to inherit a themed subtree. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders another element with the button's props and ring. |
| `className` | `string` |  | Merged last. Pass sticky placement classes here to rest it at the end of a layout instead of fixed in the corner. |
| `style` | `CSSProperties` |  | Applied to the root element after the show and hide styles. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the button. |

## Keyboard

| Keys | Action |
| --- | --- |
| Enter, Space | Moves focus to the focus target, then returns the scroller to its top. |
| Tab | Reaches the button only while it shows; hidden, it is inert and skipped. The tooltip opens on focus. |

## Accessibility

- A button named by label, "Back to top" by default, with the same words in a tooltip that is not announced twice.
- The ring is decorative and aria-hidden, not a progressbar: a role inside a button is not read, and a live value would speak on every scroll.
- While hidden the button is inert, so it is out of the tab order and the accessibility tree.
- A press moves focus to the page title (tabindex -1, without scrolling) before the return, so a keyboard user is not left on a button that hides.
- Touch devices get a 44 px round target.

## Motion

It enters on the rise-in recipe (a fade over --merino-enter-fade and an 8 px rise from --merino-enter-scale on --merino-spring-enter), leaves on the exit tokens (--merino-exit-fade, --merino-exit-y) and presses like the button (--merino-button-press-scale in --merino-button-press-in). The ring follows the scroll every frame, and content that grows or shrinks, with no transition. With reduced motion (system setting or data-motion="reduced") it only fades in and out, does not shrink on press and returns to the top instantly instead of smoothly; the ring still follows, since it moves only when the reader scrolls or the content changes size.

## Responsive

Fixed 24 px from the bottom right of the window by default, the same at every width. A 38 px circle (lg), 44 px on touch screens.

## Notes for AI

- Mount it once per scroller, at the end of the layout, not on every page component.
- For a scroll container, pass target (a ref works) and sticky placement classes such as "sticky right-auto bottom-3 ms-auto flex" so it sits inside the container.
- Keep an h1 in the page, or pass focusTarget, so focus has a sensible place to land.
- Use tone="neutral" when the surrounding chrome is monochrome; the default accent suits product screens.

## Related

Links to read next; none of them is installed with this item.

- [Scroll area](https://merino-ui.com/scroll-area/markdown) (`scroll-area`)
- [Progress](https://merino-ui.com/progress/markdown) (`progress`)
- [Icon button](https://merino-ui.com/icon-button/markdown) (`icon-button`)

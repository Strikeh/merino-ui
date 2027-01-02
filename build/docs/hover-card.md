# Hover card

> A small card that previews what a link points to. It opens when the link is hovered for a moment or focused, and closes when the pointer or focus leaves.

Item `hover-card`, kind component, category `overlays`, free (MIT).

## When to use

- Extra detail about a link, such as a person's role or a page's summary, that is nice to have without leaving the page.
- A mention in running text that should say who or what it is.

## When not to use

- Anything a person needs to complete a task: touch screens and screen readers do not get the card; put it on the page.
- A label for a control; use a tooltip.
- Content with buttons or fields; use a popover.

## Install

```sh
npx shadcn@latest add @merino-ui/hover-card
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/hover-card.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/merino-ui/hover-card";

export function Mention() {
  return (
    <p className="text-ui-base text-fg">
      Reviewed by{" "}
      <HoverCard>
        <HoverCardTrigger href="/people/mara-lindqvist" className="underline underline-offset-2">
          Mara Lindqvist
        </HoverCardTrigger>
        <HoverCardContent>
          <p className="font-(--merino-weight-medium)">Mara Lindqvist</p>
          <p className="text-ui-sm text-fg-muted">Design lead in Ghent since 2021</p>
        </HoverCardContent>
      </HoverCard>
      .
    </p>
  );
}
```

## Examples

### Profile in a sentence

A person's name in running text opens a card with their role and a short line, with an arrow.

```tsx
"use client";

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/merino-ui/hover-card";

export function Example() {
  return (
    <p className="max-w-sm text-ui-base leading-ui-body text-fg">
      The redesign was reviewed by{" "}
      <HoverCard>
        <HoverCardTrigger
          href="#mara-lindqvist"
          className="rounded-xs font-(--merino-weight-medium) underline underline-offset-2"
        >
          Mara Lindqvist
        </HoverCardTrigger>
        <HoverCardContent arrow>
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-10 place-items-center rounded-full bg-accent-subtle text-ui-sm font-(--merino-weight-medium) text-accent-text"
            >
              ML
            </span>
            <div>
              <p className="font-(--merino-weight-medium)">Mara Lindqvist</p>
              <p className="text-ui-sm text-fg-muted">Design lead</p>
            </div>
          </div>
          <p className="text-ui-sm text-fg-muted">
            Owns the Harbour redesign. Based in Ghent, replies within a day.
          </p>
        </HoverCardContent>
      </HoverCard>{" "}
      before it shipped.
    </p>
  );
}
```

### Issue reference

An issue number in mono type previews its title, a status dot and who owns it, aligned to the start of the link.

```tsx
"use client";

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/merino-ui/hover-card";

export function Example() {
  return (
    <p className="max-w-sm text-ui-base leading-ui-body text-fg">
      The export bug is tracked in{" "}
      <HoverCard>
        <HoverCardTrigger
          href="#issue-2041"
          className="rounded-xs font-code text-ui-sm text-accent-text underline decoration-accent-border underline-offset-2"
        >
          #2041
        </HoverCardTrigger>
        <HoverCardContent align="start" size="lg">
          <p className="font-code text-ui-xs text-fg-muted">harbour/web #2041</p>
          <p className="font-(--merino-weight-medium)">CSV export drops rows after 10,000</p>
          <p className="flex items-center gap-2 text-ui-sm text-fg-muted">
            <span
              aria-hidden="true"
              className="size-2 shrink-0 rounded-full bg-(--merino-warning-mark,var(--merino-warning))"
            />
            In progress, assigned to Tomas Brandt. Updated 2 hours ago.
          </p>
        </HoverCardContent>
      </HoverCard>
      ; the fix ships with the next release.
    </p>
  );
}
```

### Team avatars

Each avatar is a link named for the person, and its small card gives their role and city.

```tsx
"use client";

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/merino-ui/hover-card";

const team = [
  { initials: "ML", name: "Mara Lindqvist", role: "Design lead", city: "Ghent" },
  { initials: "TB", name: "Tomas Brandt", role: "Front-end engineer", city: "Leipzig" },
  { initials: "AO", name: "Ama Owusu", role: "Product manager", city: "Accra" },
];

export function Example() {
  return (
    <ul aria-label="Harbour redesign team" className="flex gap-2">
      {team.map((person) => (
        <li key={person.initials}>
          <HoverCard>
            <HoverCardTrigger
              href={`#${person.initials.toLowerCase()}`}
              aria-label={person.name}
              className="block rounded-full"
            >
              <span
                aria-hidden="true"
                className="grid size-9 place-items-center rounded-full bg-accent-subtle text-ui-sm font-(--merino-weight-medium) text-accent-text pointer-coarse:size-(--merino-hit-min)"
              >
                {person.initials}
              </span>
            </HoverCardTrigger>
            <HoverCardContent size="sm" arrow>
              <p className="font-(--merino-weight-medium)">{person.name}</p>
              <p className="text-ui-sm text-fg-muted">
                {person.role} in {person.city}
              </p>
            </HoverCardContent>
          </HoverCard>
        </li>
      ))}
    </ul>
  );
}
```

### Faster link preview

delay and closeDelay on the trigger shorten the wait to 200 ms and the grace period to 100 ms; the card opens above.

```tsx
"use client";

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/merino-ui/hover-card";

export function Example() {
  return (
    <p className="max-w-sm text-ui-base leading-ui-body text-fg">
      Read the{" "}
      <HoverCard>
        <HoverCardTrigger
          href="#release-notes"
          delay={200}
          closeDelay={100}
          className="rounded-xs underline underline-offset-2"
        >
          release notes
        </HoverCardTrigger>
        <HoverCardContent side="top" size="lg">
          <p className="font-(--merino-weight-medium)">Release notes for version 2.4</p>
          <p className="text-ui-sm text-fg-muted">
            Faster exports, a calmer settings page and 14 fixes. The card opens after 200 ms here
            instead of the default 600 ms.
          </p>
        </HoverCardContent>
      </HoverCard>{" "}
      for what changed.
    </p>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `open` | `boolean` |  | HoverCard: controlled state. Pair with onOpenChange. |
| `defaultOpen` | `boolean` |  | HoverCard: initial state when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` |  | HoverCard: called when it should open or close. |
| `delay` | `number` | `600` | HoverCardTrigger: milliseconds of hover before the card opens. Focus opens it without this wait. |
| `closeDelay` | `number` | `300` | HoverCardTrigger: milliseconds after the pointer leaves before the card closes, so it can be reached. |
| `href` | `string` |  | HoverCardTrigger: where the link goes. The trigger is an a element. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | HoverCardContent: width of 15, 18 or 24 rem. |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | `"bottom"` | HoverCardContent: preferred side of the trigger. Flips when there is no room. |
| `align` | `"start" \| "center" \| "end"` | `"center"` | HoverCardContent: alignment against the trigger. |
| `sideOffset` | `number` | `8` | HoverCardContent: gap to the trigger in px. |
| `arrow` | `boolean` | `false` | HoverCardContent: shows a small arrow pointing at the trigger. |
| `container` | `HTMLElement \| ref` |  | HoverCardContent: mount point. Use it to inherit a themed subtree. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | HoverCardTrigger: render your own link, such as your router's Link. |
| `className` | `string` |  | Every part: merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Every part: applied to its element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop on every part; HoverCardContent's points at the card element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab, Shift+Tab | Moves focus to the trigger link, which opens the card; moving away closes it. |
| Escape | Closes the card; focus stays on the link. |
| Enter | Follows the link. |

## Accessibility

- The trigger is a real link with its own name; the card is an extra for people who can hover or focus.
- Screen readers and touch screens do not announce the card, so never put information in it that is needed elsewhere.
- The card is not focusable and holds no controls; use a popover for content a person interacts with.
- Opens on keyboard focus as well as hover, and Escape closes it.

## Motion

The card scales from --merino-enter-scale and fades in over --merino-enter-fade with --merino-spring-enter, and leaves faster. With reduced motion there is no scale, only a short fade.

## Responsive

The card is as wide as its size, capped at the viewport width less 1 rem, and flips sides to stay inside the viewport. Touch screens have no hover, so the link simply navigates.

## Notes for AI

- Compose HoverCard, HoverCardTrigger and HoverCardContent; the trigger renders a link, so give it an href.
- Never put the only copy of something in a hover card.
- Use delay and closeDelay on HoverCardTrigger to change timing, not on HoverCard.
- Use render={<Link href=... />} on HoverCardTrigger to use your router's link.

## Related

Links to read next; none of them is installed with this item.

- [Tooltip](https://merino-ui.com/tooltip/markdown) (`tooltip`)
- [Popover](https://merino-ui.com/popover/markdown) (`popover`)
- [Dialog](https://merino-ui.com/dialog/markdown) (`dialog`)

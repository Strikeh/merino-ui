# Avatar

> A person's picture with an initials fallback, optional presence dot, five sizes and an overlapping group with a +N count.

Item `avatar`, kind component, category `data-display`, free (MIT).

## When to use

- Showing who owns, wrote or belongs to something.
- A compact list of members, with AvatarGroup.

## When not to use

- A logo or product image; use a plain image.
- A status without a person; use a status dot.

## Install

```sh
npx shadcn@latest add @merino-ui/avatar
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/avatar.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "@/components/merino-ui/avatar";

export function Members({ photo }: { photo: string }) {
  return (
    <div className="flex items-center gap-4">
      <Avatar status="success" statusLabel="Online">
        <AvatarImage src={photo} alt="Mara Jensen" />
        <AvatarFallback>MJ</AvatarFallback>
      </Avatar>
      <AvatarGroup label="Project members" max={2}>
        <Avatar>
          <AvatarFallback>AB</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>CD</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>EF</AvatarFallback>
        </Avatar>
      </AvatarGroup>
    </div>
  );
}
```

## Examples

### Sizes and square shape

Five sizes from xs to xl, as circles and as rounded squares. The people are invented and the pictures are made with AI.

```tsx
import { Avatar, AvatarFallback, AvatarImage, type AvatarSize } from "@/components/merino-ui/avatar";

const nadia = new URL("./pictures/nadia-berg.webp", import.meta.url).href;

const sizes: AvatarSize[] = ["xs", "sm", "md", "lg", "xl"];

export function Example() {
  return (
    <div className="grid justify-items-start gap-4">
      {(["circle", "square"] as const).map((shape) => (
        <div key={shape} className="flex items-end gap-3">
          {sizes.map((size) => (
            <Avatar key={size} size={size} shape={shape}>
              <AvatarImage src={nadia} alt="Nadia Berg" />
              <AvatarFallback>NB</AvatarFallback>
            </Avatar>
          ))}
        </div>
      ))}
    </div>
  );
}
```

### Presence status

A status dot on the corner, named for assistive technology through statusLabel.

```tsx
import { Avatar, AvatarFallback, AvatarImage } from "@/components/merino-ui/avatar";

const nadia = new URL("./pictures/nadia-berg.webp", import.meta.url).href;
const omar = new URL("./pictures/omar-haddad.webp", import.meta.url).href;
const petra = new URL("./pictures/petra-novak.webp", import.meta.url).href;

const people = [
  { name: "Nadia Berg", picture: nadia, initials: "NB", status: "success", label: "Online" },
  { name: "Omar Haddad", picture: omar, initials: "OH", status: "warning", label: "Away" },
  {
    name: "Petra Novak",
    picture: petra,
    initials: "PN",
    status: "danger",
    label: "Do not disturb",
  },
] as const;

export function Example() {
  return (
    <ul className="grid gap-3">
      {people.map((person) => (
        <li key={person.name} className="flex items-center gap-3 text-ui-base text-fg">
          <Avatar status={person.status} statusLabel={person.label}>
            <AvatarImage src={person.picture} alt="" />
            <AvatarFallback>{person.initials}</AvatarFallback>
          </Avatar>
          {person.name}
        </li>
      ))}
    </ul>
  );
}
```

### Group with overflow

AvatarGroup stacks avatars and collapses those beyond max into a +N count.

```tsx
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "@/components/merino-ui/avatar";

const nadia = new URL("./pictures/nadia-berg.webp", import.meta.url).href;
const petra = new URL("./pictures/petra-novak.webp", import.meta.url).href;
const yuki = new URL("./pictures/yuki-tanaka.webp", import.meta.url).href;
const ines = new URL("./pictures/ines-okafor.webp", import.meta.url).href;
const luc = new URL("./pictures/luc-marchand.webp", import.meta.url).href;

const team = [
  { name: "Nadia Berg", initials: "NB", picture: nadia },
  { name: "Kai Dahl", initials: "KD" },
  { name: "Petra Novak", initials: "PN", picture: petra },
  { name: "Yuki Tanaka", initials: "YT", picture: yuki },
  { name: "Ines Okafor", initials: "IO", picture: ines },
  { name: "Luc Marchand", initials: "LM", picture: luc },
];

export function Example() {
  return (
    <AvatarGroup label="Design team, 6 people" max={3} size="sm">
      {team.map((person) => (
        <Avatar key={person.name} size="sm">
          {person.picture ? <AvatarImage src={person.picture} alt={person.name} /> : null}
          <AvatarFallback>{person.initials}</AvatarFallback>
        </Avatar>
      ))}
    </AvatarGroup>
  );
}
```

### Initials in a group

Without pictures, the initials move aside for the next avatar, so each stays readable at all five sizes.

```tsx
import { Avatar, AvatarFallback, AvatarGroup, type AvatarSize } from "@/components/merino-ui/avatar";

const sizes: AvatarSize[] = ["xs", "sm", "md", "lg", "xl"];
const team = ["NB", "OH", "PN", "WM", "QL", "RS", "TV"];

export function Example() {
  return (
    <div className="grid justify-items-start gap-4">
      {sizes.map((size) => (
        <AvatarGroup key={size} label={`Design team, size ${size}`} size={size}>
          {team.map((initials) => (
            <Avatar key={initials} size={size}>
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          ))}
        </AvatarGroup>
      ))}
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "xl"` | `"md"` | Avatar and AvatarGroup: defaults to md. |
| `shape` | `"circle" \| "square"` | `"circle"` | Avatar: defaults to circle. |
| `status` | `"neutral" \| "success" \| "warning" \| "danger"` |  | Avatar: shows a presence dot. Pair it with statusLabel. |
| `statusLabel` | `string` |  | Avatar: accessible name of the status dot, such as Online. |
| `src` | `string` |  | AvatarImage: picture address. It renders through the image component of UiProvider. |
| `alt` | `string` |  | AvatarImage: required. Use the person's name, or an empty string when the name is written beside it. |
| `delay` | `number` |  | AvatarFallback: milliseconds to wait before showing the fallback, to avoid a flash on fast loads. |
| `label` | `string` |  | AvatarGroup: required. Names the group for assistive technology. |
| `max` | `number` | `4` | AvatarGroup: avatars shown before the rest collapse into +N. Defaults to 4. |
| `moreLabel` | `(hidden: number) => string` | `(hidden) => '${hidden} more'` | AvatarGroup: what a screen reader says for the +N count, for another language. |
| `className` | `string` |  | Every part: merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Avatar and AvatarGroup: applied to the root. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop on every part; Avatar's points at the root span. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- The picture needs alt text; the initials fallback is real text.
- The status dot is role=img named by statusLabel; colour is never the only signal.
- AvatarGroup is role=group with a required label; the +N count reads as 'N more'.
- Not focusable; wrap it in a button or link when it is an action.

## Motion

None.

## Responsive

Fixed sizes from 1.25 rem to 4 rem; the group overlaps by 2 to 14 px, more at larger sizes, at every width. Initials move to the middle of the part the next avatar leaves free, and are slightly smaller at xs and sm.

## Notes for AI

- Compose Avatar with AvatarImage and AvatarFallback; always include a fallback with initials.
- Put several Avatar children in AvatarGroup instead of styling the overlap yourself.
- Set statusLabel whenever status is set.
- Status dots are hidden inside AvatarGroup.

## Related

Links to read next; none of them is installed with this item.

- [Badge](https://merino-ui.com/badge/markdown) (`badge`)
- [Card](https://merino-ui.com/card/markdown) (`card`)

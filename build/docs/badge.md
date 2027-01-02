# Badge

> A small label for a status, category or count, with eight statuses that carry their own icon, nine label colours and three weights, that can render as a link.

Item `badge`, kind component, category `feedback`, free (MIT).

## When to use

- A short status, category or count next to a name or heading.
- A row whose state differs from the usual one, such as invited, overdue or failed.
- A label that links somewhere, such as a changelog entry.

## When not to use

- A status shown by colour alone with no text; use status-dot with a label, or write the text.
- A count pinned to the corner of a button or avatar; use indicator.
- A label the person can remove; use tag.
- An action the person triggers; use a button.
- A message that needs reading; use an alert or a toast.

## Install

```sh
npx shadcn@latest add @merino-ui/badge
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/badge.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Badge } from "@/components/merino-ui/badge";

export function PlanRow() {
  return (
    <div className="flex items-center gap-2">
      <span>Team plan</span>
      <Badge tone="success" dot>
        Active
      </Badge>
      <Badge tone="accent" variant="solid">
        12
      </Badge>
    </div>
  );
}
```

## Examples

### Status in a list

Each order's status has its own icon, so it does not rely on colour alone.

```tsx
import { Badge, type BadgeStatus } from "@/components/merino-ui/badge";

const orders: Array<{ id: string; total: string; status: BadgeStatus; text: string }> = [
  { id: "#4821", total: "128.00 EUR", status: "done", text: "Delivered" },
  { id: "#4822", total: "64.50 EUR", status: "running", text: "Shipping" },
  { id: "#4823", total: "212.90 EUR", status: "pending", text: "Payment pending" },
  { id: "#4824", total: "39.00 EUR", status: "failed", text: "Refused" },
  { id: "#4825", total: "87.20 EUR", status: "draft", text: "Draft" },
];

export function Example() {
  return (
    <ul className="grid max-w-md gap-2 text-ui-base text-fg">
      {orders.map((order) => (
        <li key={order.id} className="flex items-center justify-between gap-3">
          <span>
            {order.id} <span className="text-fg-muted">{order.total}</span>
          </span>
          <Badge status={order.status}>{order.text}</Badge>
        </li>
      ))}
    </ul>
  );
}
```

### Counts on buttons and corners

Small badges beside a name, the button's own count, and indicator for a corner.

Also needs `button`, `indicator`: `npx shadcn@latest add @merino-ui/button @merino-ui/indicator`.

```tsx
import { Button } from "@/components/merino-ui/button";
import { Indicator } from "@/components/merino-ui/indicator";
import { Badge } from "@/components/merino-ui/badge";

export function Example() {
  return (
    <div className="grid justify-items-center gap-6 text-ui-base text-fg">
      <div className="flex flex-wrap items-center justify-center gap-6">
        <span className="inline-flex items-center gap-2">
          Drafts
          <Badge size="sm" variant="outline">
            3
          </Badge>
        </span>
        <span className="inline-flex items-center gap-2">
          Spam
          <Badge tone="danger" variant="solid" size="sm">
            99+
          </Badge>
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="primary" count={4} countTone="danger">
          Notifications
        </Button>
        <Button count={12}>Reviews</Button>
      </div>
      <Indicator count={128} label="128 unread messages" tone="danger">
        <Button>Inbox</Button>
      </Indicator>
    </div>
  );
}
```

### Label colours

A hue names a category, such as a team, and says nothing about its state.

```tsx
import { Badge, type BadgeHue } from "@/components/merino-ui/badge";

const projects: Array<{ name: string; team: string; hue: BadgeHue }> = [
  { name: "Checkout redesign", team: "Design", hue: "rose" },
  { name: "Offline mode", team: "Mobile", hue: "cobalt" },
  { name: "Seat billing", team: "Finance", hue: "heather" },
  { name: "Help centre", team: "Support", hue: "glacier" },
];

export function Example() {
  return (
    <ul className="grid max-w-md gap-2 text-ui-base text-fg">
      {projects.map((project) => (
        <li key={project.name} className="flex items-center justify-between gap-3">
          <span>{project.name}</span>
          <Badge hue={project.hue}>{project.team}</Badge>
        </li>
      ))}
    </ul>
  );
}
```

### Badge as a link

The render prop turns the badge into an anchor and keeps its look.

```tsx
import { Badge } from "@/components/merino-ui/badge";

export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge render={<a href="#v2-4" />} tone="accent" variant="outline">
        Version 2.4
      </Badge>
      <Badge render={<a href="#roadmap" />} tone="info">
        Roadmap
      </Badge>
    </div>
  );
}
```

### Tones, variants and sizes

Every tone in the three variants, then the small size.

```tsx
import { Badge, type BadgeTone, type BadgeVariant } from "@/components/merino-ui/badge";

const tones: Array<[BadgeTone, string]> = [
  ["neutral", "Neutral"],
  ["accent", "Accent"],
  ["info", "Info"],
  ["success", "Success"],
  ["warning", "Warning"],
  ["danger", "Danger"],
];
const variants: BadgeVariant[] = ["subtle", "solid", "outline"];

export function Example() {
  return (
    <div className="grid justify-items-center gap-3">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-wrap justify-center gap-2">
          {tones.map(([tone, text]) => (
            <Badge key={tone} tone={tone} variant={variant}>
              {text}
            </Badge>
          ))}
        </div>
      ))}
      <div className="flex flex-wrap justify-center gap-2">
        {tones.map(([tone, text]) => (
          <Badge key={tone} tone={tone} size="sm">
            {text}
          </Badge>
        ))}
      </div>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `tone` | `"neutral" \| "accent" \| "success" \| "warning" \| "danger" \| "info"` | `"neutral"` | Status colour. Defaults to neutral, or to the status's tone; set it to override that. |
| `variant` | `"subtle" \| "solid" \| "outline"` | `"subtle"` | Visual weight. Defaults to subtle; use solid for the one badge that must stand out. |
| `size` | `"sm" \| "md"` | `"md"` | Defaults to md. |
| `status` | `"draft" \| "review" \| "running" \| "pending" \| "done" \| "paused" \| "attention" \| "failed"` |  | Sets the tone and icon of a state: draft and paused are neutral, review info, running accent, pending and attention warning, done success, failed danger. The running ring stands still; for live work pass <Spinner size="sm" /> as icon. |
| `hue` | `"azure" \| "glacier" \| "cobalt" \| "iris" \| "heather" \| "rose" \| "ember" \| "meadow" \| "jade"` |  | A label colour from the accent presets. It sets data-accent and wins over tone; do not combine it with status. |
| `dot` | `boolean` | `false` | Shows a small dot before the text, in the badge's colour. With a status it replaces the status's icon. |
| `icon` | `ReactNode` |  | Content before the text, drawn at 14 px in md and 12 px in sm. Replaces a status's icon; null hides it. Hidden from assistive technology. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Render another element, such as <a href>, keeping the badge's hooks and classes. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the badge. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the badge element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab, Enter | Only when rendered as a link: Tab focuses it and Enter follows it. A plain badge is not a tab stop. |

## Accessibility

- A plain badge is text in a span; its words carry the meaning, never its colour alone.
- The dot and the icon are hidden from assistive technology.
- Rendered as a link, it keeps link semantics and a visible focus ring from the foundation.

## Motion

Colour changes over --merino-dur-fast. With reduced motion the change is a short fade.

## Responsive

Sizes itself to its text and never wraps; the height follows the size prop. Links get a 44 px touch target on coarse pointers.

## Notes for AI

- Always put text in the badge; use the dot or icon as an addition.
- Use status for a state it names; otherwise choose the tone by meaning: success, warning, danger and info for status, accent for new or featured, neutral for the rest.
- Use hue only for categories such as teams or plans, never together with status.
- For a count beside a name, pass the number as children; inside a button use its count, and on a corner use indicator.
- To make it a link use render={<a href="…" />}.

## Related

Links to read next; none of them is installed with this item.

- [Indicator](https://merino-ui.com/indicator/markdown) (`indicator`)
- [Tag](https://merino-ui.com/tag/markdown) (`tag`)
- [Status dot](https://merino-ui.com/status-dot/markdown) (`status-dot`)

# Timeline

> Events in order, each with a time and a state dot, joined by a rail.

Item `timeline`, kind component, category `data-display`, free (MIT).

## When to use

- What happened to one record, newest first: an invoice, a contract, an order.
- A short history of releases or status changes.

## When not to use

- Steps a person still has to take; use a checklist such as the onboarding checklist block.
- A feed of many people's activity with avatars; use the activity feed block.

## Install

```sh
npx shadcn@latest add @merino-ui/timeline
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/timeline.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Timeline, TimelineItem } from "@/components/merino-ui/timeline";

export function InvoiceHistory() {
  return (
    <Timeline aria-label="Invoice history">
      <TimelineItem tone="success" title="Paid in full" time="Today, 14:20" />
      <TimelineItem title="Invoice sent" time="9 Dec, 16:45" />
    </Timeline>
  );
}
```

## Examples

### Releases

Every tone, each with a title that says the state, and short bodies.

```tsx
import { Timeline, TimelineItem } from "@/components/merino-ui/timeline";

export function Example() {
  return (
    <Timeline aria-label="Releases" className="max-w-md">
      <TimelineItem tone="accent" title="Rolling out 2.4.0" time="Started 3 minutes ago">
        Half of the workspaces have the new version.
      </TimelineItem>
      <TimelineItem tone="danger" title="2.3.2 rolled back" time="Yesterday, 18:05">
        Exports timed out for large workspaces.
      </TimelineItem>
      <TimelineItem tone="warning" title="2.3.2 paused at 10%" time="Yesterday, 17:40" />
      <TimelineItem tone="success" title="2.3.1 released" time="16 Dec, 10:12" />
    </Timeline>
  );
}
```

### Under a heading

A contract's history with dates in time elements.

```tsx
import { Timeline, TimelineItem } from "@/components/merino-ui/timeline";

export function Example() {
  return (
    <section className="max-w-md">
      <h3 className="mb-3 text-ui-sm font-(--merino-weight-medium) text-fg">Contract with Bolt</h3>
      <Timeline aria-label="Contract with Bolt">
        <TimelineItem tone="success" title="Signed by Bolt" time="2 Dec 2026" dateTime="2026-12-02">
          Signed by Jonas Peeters, managing director.
        </TimelineItem>
        <TimelineItem title="Sent for signature" time="28 Nov 2026" dateTime="2026-11-28" />
        <TimelineItem title="Draft approved by legal" time="25 Nov 2026" dateTime="2026-11-25" />
      </Timeline>
    </section>
  );
}
```

### With people

Each comment leads with its author's avatar and name.

Also needs `avatar`: `npx shadcn@latest add @merino-ui/avatar`.

```tsx
import { Avatar, AvatarFallback } from "@/components/merino-ui/avatar";
import { Timeline, TimelineItem } from "@/components/merino-ui/timeline";

const comments = [
  {
    name: "Ana Verbeke",
    initials: "AV",
    time: "Today, 11:05",
    text: "I moved the delivery date to 8 January.",
  },
  {
    name: "Tom De Smet",
    initials: "TD",
    time: "Yesterday, 16:40",
    text: "The client asked whether delivery can wait until after the holidays.",
  },
  {
    name: "Lise Claes",
    initials: "LC",
    time: "18 Dec, 09:12",
    text: "Quote accepted. Planning the delivery.",
  },
];

export function Example() {
  return (
    <Timeline aria-label="Comments on order 2041" className="max-w-md">
      {comments.map((comment) => (
        <TimelineItem
          key={comment.name}
          title={
            <span className="flex items-center gap-2">
              <Avatar size="xs">
                <AvatarFallback aria-hidden="true">{comment.initials}</AvatarFallback>
              </Avatar>
              {comment.name}
            </span>
          }
          time={comment.time}
        >
          {comment.text}
        </TimelineItem>
      ))}
    </Timeline>
  );
}
```

### Details that open

An event keeps its long explanation in a collapsible, open for the failure.

Also needs `collapsible`: `npx shadcn@latest add @merino-ui/collapsible`.

```tsx
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/merino-ui/collapsible";
import { Timeline, TimelineItem } from "@/components/merino-ui/timeline";

export function Example() {
  return (
    <Timeline aria-label="Import runs" className="max-w-md">
      <TimelineItem tone="danger" title="Import stopped at row 214" time="Today, 08:30">
        <Collapsible defaultOpen>
          <CollapsibleTrigger>Error details</CollapsibleTrigger>
          <CollapsiblePanel>
            Row 214 has no invoice number. Fill it in and run the import again; rows 1 to 213 were
            saved.
          </CollapsiblePanel>
        </Collapsible>
      </TimelineItem>
      <TimelineItem tone="success" title="Imported 180 invoices" time="1 Dec, 08:31">
        <Collapsible>
          <CollapsibleTrigger>What was imported</CollapsibleTrigger>
          <CollapsiblePanel>174 new invoices and 6 updates to existing ones.</CollapsiblePanel>
        </Collapsible>
      </TimelineItem>
    </Timeline>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `TimelineItem title` | `ReactNode` |  | Required. What happened; it carries the state, the dot only repeats it. |
| `TimelineItem time` | `ReactNode` |  | When it happened, as people read it, in a time element. |
| `TimelineItem dateTime` | `string` |  | Machine-readable form of the time, such as "2026-12-19T09:00". |
| `TimelineItem tone` | `"neutral" \| "accent" \| "success" \| "warning" \| "danger"` | `"neutral"` | Colour of the state dot. |
| `TimelineItem children` | `ReactNode` |  | Optional body under the time. |
| `render` | `ReactElement \| ((props, state) => ReactElement)` |  | Renders the root as another element, keeping its hooks. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root ol. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root ol. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Renders an ol, so screen readers announce how many events there are.
- The dot and rail are hidden from assistive technology; the title says the state in words.
- Times sit in time elements; pass dateTime for a machine-readable value.

## Motion

None.

## Responsive

Fills its container; titles and bodies wrap beside the rail.

## Notes for AI

- Order events newest first unless the page reads as a story from the start.
- Use tone for real state only: success for done, danger for failed, accent for in progress.

## Related

Links to read next; none of them is installed with this item.

- [List](https://merino-ui.com/list/markdown) (`list`)
- [Status dot](https://merino-ui.com/status-dot/markdown) (`status-dot`)
- `activity-feed`

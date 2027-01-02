# Indicator

> A count or dot pinned to a corner of an avatar, icon or button, with text for screen readers.

Item `indicator`, kind component, category `data-display`, free (MIT).

## When to use

- Unread or waiting counts on an inbox, a bell or a person's avatar.
- A dot that says something new is behind a control.

## When not to use

- A count inside a button's label; use the button's count prop.
- A status beside text; use a badge or a status dot.

## Install

```sh
npx shadcn@latest add @merino-ui/indicator
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/indicator.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Indicator } from "@/components/merino-ui/indicator";

export function InboxLink({ unread }: { unread: number }) {
  return (
    <Indicator count={unread} label={`${unread} unread`}>
      <a href="/inbox">Inbox</a>
    </Indicator>
  );
}
```

## Examples

### Dot

No count: a dot on a button, and on a round avatar's edge.

```tsx
import { Indicator } from "@/components/merino-ui/indicator";

export function Example() {
  return (
    <div className="flex items-center gap-6">
      <Indicator label="New replies">
        <button
          type="button"
          className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)"
        >
          Comments
        </button>
      </Indicator>
      <Indicator label="Online" tone="success" placement="bottom-end" overlap="circle">
        <span className="inline-flex size-10 items-center justify-center rounded-full bg-surface-active text-ui-sm font-(--merino-weight-medium) text-fg">
          AV
        </span>
      </Indicator>
    </div>
  );
}
```

### Counts on links

Large counts cap at 99+, and a zero count hides the indicator.

```tsx
import { Indicator } from "@/components/merino-ui/indicator";

const queues = [
  { name: "To review", count: 4 },
  { name: "Overdue", count: 128 },
  { name: "Done", count: 0 },
];

export function Example() {
  return (
    <ul className="flex flex-wrap items-center gap-6">
      {queues.map((queue) => (
        <li key={queue.name}>
          <Indicator
            count={queue.count}
            label={`${queue.count} invoices`}
            tone={queue.name === "Overdue" ? "danger" : "accent"}
          >
            <a
              href={`#${queue.name.toLowerCase().replace(" ", "-")}`}
              className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)"
            >
              {queue.name}
            </a>
          </Indicator>
        </li>
      ))}
    </ul>
  );
}
```

### On a tab

A count beside a tab's label, read as part of the tab's name.

Also needs `tabs`: `npx shadcn@latest add @merino-ui/tabs`.

```tsx
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/merino-ui/tabs";
import { Indicator } from "@/components/merino-ui/indicator";

export function Example() {
  return (
    <Tabs defaultValue="all" className="w-full max-w-sm">
      <TabsList aria-label="Inbox">
        <TabsTab value="all">All</TabsTab>
        <TabsTab value="mentions">
          {/* The room at the end keeps the count off the word it belongs to. */}
          <Indicator count={3} label="3 unread">
            <span className="pe-3">Mentions</span>
          </Indicator>
        </TabsTab>
        <TabsTab value="archived">Archived</TabsTab>
      </TabsList>
      <TabsPanel value="all">12 conversations.</TabsPanel>
      <TabsPanel value="mentions">3 unread messages name you.</TabsPanel>
      <TabsPanel value="archived">Nothing archived this week.</TabsPanel>
    </Tabs>
  );
}
```

### Cleared once read

Opening the notifications sets the count to 0, which hides the indicator.

Also needs `icon-button`: `npx shadcn@latest add @merino-ui/icon-button`.

```tsx
"use client";

import { useState } from "react";
import { IconButton } from "@/components/merino-ui/icon-button";
import { Indicator } from "@/components/merino-ui/indicator";

export function Example() {
  const [unread, setUnread] = useState(5);
  return (
    <div className="flex flex-col items-center gap-4">
      {/* At 0 the indicator is hidden, and the button stays where it was. */}
      <Indicator count={unread} label={`${unread} unread notifications`} tone="danger">
        <IconButton label="Notifications" variant="secondary" onClick={() => setUnread(0)}>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 6.5a4 4 0 0 1 8 0c0 3 1.5 4.5 1.5 4.5h-11S4 9.5 4 6.5Z" />
            <path d="M6.5 13.5a1.6 1.6 0 0 0 3 0" />
          </svg>
        </IconButton>
      </Indicator>
      <button
        type="button"
        className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setUnread((count) => count + 1)}
      >
        Receive a notification
      </button>
    </div>
  );
}
```

### Tones and corners

A count or a dot, in the corner and colour that fit what it marks.

Also needs `avatar`: `npx shadcn@latest add @merino-ui/avatar`.

```tsx
import { Avatar, AvatarFallback } from "@/components/merino-ui/avatar";
import { Indicator } from "@/components/merino-ui/indicator";

export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Indicator count={3} label="3 unread messages" tone="danger" overlap="circle">
        <Avatar size="lg">
          <AvatarFallback>TD</AvatarFallback>
        </Avatar>
      </Indicator>
      <Indicator label="Online" tone="success" placement="bottom-end" overlap="circle">
        <Avatar size="lg">
          <AvatarFallback>IO</AvatarFallback>
        </Avatar>
      </Indicator>
      <Indicator count={240} label="240 waiting" tone="neutral" placement="bottom-end">
        <Avatar size="lg" shape="square">
          <AvatarFallback>AS</AvatarFallback>
        </Avatar>
      </Indicator>
      <Indicator count={12} label="12 new" placement="top-start">
        <Avatar size="lg" shape="square">
          <AvatarFallback>LM</AvatarFallback>
        </Avatar>
      </Indicator>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | The avatar, icon or button the indicator sits on. A single element receives aria-describedby. |
| `label` | `string` |  | Required. What the indicator means for screen readers, such as "3 unread". |
| `count` | `number` |  | Number to show. Leave it out for a dot. |
| `max` | `number` | `99` | Counts above it show as "99+". |
| `showZero` | `boolean` | `false` | Shows a count of 0 instead of hiding the indicator and its label. |
| `tone` | `"accent" \| "danger" \| "success" \| "neutral"` | `"accent"` | Fill colour. |
| `placement` | `"top-end" \| "top-start" \| "bottom-end" \| "bottom-start"` | `"top-end"` | Corner, on logical sides, so end is the right in left-to-right text. |
| `overlap` | `"rectangle" \| "circle"` | `"rectangle"` | Circle moves the indicator onto a round avatar's edge. |
| `render` | `ReactElement \| ((props, state) => ReactElement)` |  | Renders the root as another element, keeping its hooks. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root wrapper. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- The drawn count or dot is hidden from assistive technology; the label is in the page as visually hidden text.
- The control it sits on is described by that label, so a focused button is heard as Inbox, 12 unread.
- Colour is never the only signal: the label is required.

## Motion

None.

## Responsive

Sits on the corner of whatever it wraps; the count grows sideways from a 20 px circle.

## Notes for AI

- Write the label as words a person hears, such as "12 unread", not only the number.
- Wrap one element, such as a button or an avatar, so it can receive the description.
- For a count inside a button's label use the button's count prop instead.

## Related

Links to read next; none of them is installed with this item.

- [Avatar](https://merino-ui.com/avatar/markdown) (`avatar`)
- [Badge](https://merino-ui.com/badge/markdown) (`badge`)
- [Button](https://merino-ui.com/button/markdown) (`button`)

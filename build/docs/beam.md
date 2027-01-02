# Beam

> Lines between any elements you place yourself, with a light that runs along them, round every element it reaches and on along the next line.

Item `beam`, kind component, category `signature`, free (MIT).

## When to use

- Showing what is joined to what on a product page, such as the tools an assistant reads.
- Explaining in documentation or a set-up screen how a request, an order or a sign-up gets from one part to the next.
- Showing that something really happened between two parts: send one light on the event.

## When not to use

- Records with a count or readable rows that change on the way need Data flow, not bare lines.
- One parcel or order on its way through known stops; show it as steps or a timeline.
- Diagrams people edit by dragging and joining; use a diagram editor.

## Install

```sh
npx shadcn@latest add @merino-ui/beam
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/beam.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `button`. npm packages: `@base-ui/react`.

## Usage

```tsx
"use client";

import { useRef } from "react";
import { Beam, BeamPoint, type BeamActions } from "@/components/merino-ui/beam";

export function OrderPath() {
  const beam = useRef<BeamActions>(null);
  return (
    <>
      <Beam
        label="The shop sends each order to the warehouse"
        links={[{ from: "shop", to: "warehouse" }]}
        actionsRef={beam}
        every={false}
      >
        <div className="flex justify-between gap-16">
          <BeamPoint id="shop" label="Shop" className="rounded-card border p-4">
            Shop
          </BeamPoint>
          <BeamPoint id="warehouse" label="Warehouse" className="rounded-card border p-4">
            Warehouse
          </BeamPoint>
        </div>
      </Beam>
      <button type="button" onClick={() => beam.current?.send("shop")}>
        Place an order
      </button>
    </>
  );
}
```

## Examples

### Tools around an assistant

Lines from both sides meet in the middle, at the brisk pace.

```tsx
"use client";

import { Beam, BeamPoint } from "@/components/merino-ui/beam";

const tile =
  "rounded-card border border-border bg-surface-raised px-4 py-3 text-ui-base font-medium text-fg shadow-ui-sm";

const tools = ["Calendar", "Mail", "Drive", "Tasks"];

export function Example() {
  return (
    <Beam
      label="The assistant reads your calendar, mail, drive and tasks"
      links={tools.map((tool) => ({ from: tool, to: "Assistant" }))}
      pace="brisk"
      className="w-full max-w-md"
    >
      <div className="grid grid-cols-[auto_auto_auto] items-center justify-between gap-y-12">
        {tools.map((tool, i) => (
          <BeamPoint
            key={tool}
            id={tool}
            label={tool}
            // Two on each side of the assistant, which spans both rows.
            className={`${tile} ${i < 2 ? "col-start-1" : "col-start-3"} ${i % 2 ? "row-start-2" : "row-start-1"}`}
          >
            {tool}
          </BeamPoint>
        ))}
        <BeamPoint
          id="Assistant"
          label="Assistant"
          className={`${tile} col-start-2 row-span-2 row-start-1 py-5`}
        >
          Assistant
        </BeamPoint>
      </div>
    </Beam>
  );
}
```

### A request and its answer

Links both ways stand side by side, squared, and the light turns round at the last element.

```tsx
"use client";

import { Beam, BeamPoint } from "@/components/merino-ui/beam";

const tile =
  "rounded-card border border-border bg-surface-raised px-4 py-4 text-center text-ui-base font-medium text-fg shadow-ui-sm";

export function Example() {
  return (
    <Beam
      label="The app asks the server, the server asks the database, and the answer comes back the same way"
      links={[
        { from: "app", to: "server" },
        { from: "server", to: "database" },
        { from: "database", to: "server" },
        { from: "server", to: "app" },
      ]}
      every={5000}
      shape="square"
      className="w-full max-w-lg"
    >
      <div className="flex flex-col items-center gap-14 sm:flex-row sm:justify-between">
        <BeamPoint id="app" label="Your app" className={tile}>
          Your app
        </BeamPoint>
        <BeamPoint id="server" label="Server" className={tile}>
          Server
        </BeamPoint>
        <BeamPoint id="database" label="Database" className={tile}>
          Database
        </BeamPoint>
      </div>
    </Beam>
  );
}
```

### Split and join

One light splits in two and the halves meet again.

```tsx
"use client";

import { Beam, BeamPoint } from "@/components/merino-ui/beam";

const tile = "border border-border bg-surface-raised text-ui-base font-medium text-fg shadow-ui-sm";

export function Example() {
  return (
    <Beam
      label="A new order checks the stock and takes the payment, then it is packed"
      links={[
        { from: "order", to: "stock" },
        { from: "order", to: "payment" },
        { from: "stock", to: "pack" },
        { from: "payment", to: "pack" },
      ]}
      every={3000}
      className="w-full max-w-lg"
    >
      <div className="flex flex-col items-center gap-12 sm:flex-row sm:justify-between">
        <BeamPoint id="order" label="New order" className={`${tile} rounded-full px-5 py-3`}>
          New order
        </BeamPoint>
        <div className="flex gap-3 sm:flex-col sm:gap-6">
          <BeamPoint id="stock" label="Check stock" className={`${tile} rounded-card px-4 py-3`}>
            Check stock
          </BeamPoint>
          <BeamPoint id="payment" label="Take payment" className={`${tile} rounded-card px-4 py-3`}>
            Take payment
          </BeamPoint>
        </div>
        <BeamPoint id="pack" label="Pack" className={`${tile} rounded-card px-5 py-4`}>
          Pack
        </BeamPoint>
      </div>
    </Beam>
  );
}
```

### A light on a real event

Nothing loops: a button sends one light, and its arrival raises the count.

```tsx
"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/merino-ui/button";
import { Beam, BeamPoint, type BeamActions } from "@/components/merino-ui/beam";

const tile =
  "rounded-card border border-border bg-surface-raised px-4 py-3 text-ui-base font-medium text-fg shadow-ui-sm";

export function Example() {
  const beam = useRef<BeamActions>(null);
  const [received, setReceived] = useState(0);
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5">
      <Beam
        label="Each sign-up is added to your mailing list"
        links={[{ from: "form", to: "list" }]}
        actionsRef={beam}
        every={false}
        onArrive={(id) => {
          if (id === "list") setReceived((n) => n + 1);
        }}
        className="w-full"
      >
        <div className="flex items-center justify-between gap-10">
          <BeamPoint id="form" label="Sign-up form" className={tile}>
            Sign-up form
          </BeamPoint>
          <BeamPoint id="list" label="Mailing list" className={tile}>
            Mailing list
            <span className="block text-ui-sm font-normal text-fg-muted tabular-nums">
              {received} added
            </span>
          </BeamPoint>
        </div>
      </Beam>
      <Button variant="secondary" onClick={() => beam.current?.send("form")}>
        Sign someone up
      </Button>
    </div>
  );
}
```

### People who hand work on

Round portraits, so the light goes round a circle.

Also needs `avatar`: `npx shadcn@latest add @merino-ui/avatar`.

```tsx
"use client";

import { Avatar, AvatarFallback } from "@/components/merino-ui/avatar";
import { Beam, BeamPoint } from "@/components/merino-ui/beam";

const team = [
  { id: "mira", name: "Mira Desai", initials: "MD", job: "Writes" },
  { id: "jonas", name: "Jonas Berg", initials: "JB", job: "Reviews" },
  { id: "aisha", name: "Aisha Khan", initials: "AK", job: "Publishes" },
];

export function Example() {
  return (
    <Beam
      label="Mira writes, Jonas reviews and Aisha publishes"
      links={[
        { from: "mira", to: "jonas" },
        { from: "jonas", to: "aisha" },
      ]}
      className="w-full max-w-sm"
    >
      <div className="flex items-start justify-between">
        {team.map((person) => (
          <div key={person.id} className="flex flex-col items-center gap-2 text-center">
            <BeamPoint id={person.id} label={person.name} className="flex rounded-full">
              <Avatar size="xl">
                <AvatarFallback>{person.initials}</AvatarFallback>
              </Avatar>
            </BeamPoint>
            <span className="text-ui-sm font-medium text-fg">{person.job}</span>
          </div>
        ))}
      </div>
    </Beam>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `string` |  | Required. Names the whole for a screen reader. |
| `links` | `{ from: string, to: string }[]` |  | Required. The ids of two points. A link to a point that is not there draws nothing and warns in development. |
| `every` | `number \| false` | `2600` | Milliseconds between two lights. false moves light only on send. |
| `shape` | `"curved" \| "square"` | `"curved"` | Curves, or straight runs with rounded corners. |
| `pace` | `"calm" \| "brisk"` | `"calm"` | About 300 or 520 px a second. A long line takes longer than a short one. |
| `actionsRef` | `Ref<{ send(from?: string): void }>` |  | send() sends one light from a point, or without one from each start in turn. While paused or with less motion its whole route lights for a moment. |
| `onArrive` | `(id: string) => void` |  | Called with a point's id each time a line brings a light to it. Where two lines join it is called for each. |
| `paused` | `boolean` |  | Holds every light where it is, controlled. |
| `defaultPaused` | `boolean` | `false` | Starts paused, uncontrolled. |
| `onPausedChange` | `(paused: boolean) => void` |  | Called when the Pause button is pressed. |
| `pausable` | `boolean` | `true` | Shows the Pause button under the drawing while lights loop. |
| `words` | `{ pause, play, link(from, to) }` |  | Replaces the button's names and the sentence a screen reader gets for each line. |
| `children` | `ReactNode` |  | Your own layout, with a BeamPoint around each element that has a line. |
| `BeamPoint id` | `string` |  | Required. The name the links use. It is not put on the element as a DOM id. |
| `BeamPoint label` | `string` |  | Required. The name in each line's sentence. |
| `BeamPoint render` | `ReactElement` |  | Makes your element the point itself, such as a Card, so the light follows its corners. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders the root as another element. |
| `className` | `string` |  | Merged last on the root and on BeamPoint, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. Takes --merino-beam-line and --merino-beam-light. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop that points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab, Shift+Tab | Moves through your elements as usual, then to the Pause button. |
| Enter, Space | On the Pause button, pauses or plays. |

## Accessibility

- The drawing is hidden from assistive technology; one sentence for each line says what is joined to what.
- A Pause button stops the looping lights. It is at least 44 px on touch screens.
- When no light can move, small arrows show which way each line runs, so direction never depends on motion or colour.
- With more contrast the lines take the control border colour; in forced colours they are drawn in the system's text colour and the light in its highlight.

## Motion

A light travels at one speed on every line, taken from --merino-spring-layout, goes round each element it reaches and goes on. Nothing runs while the drawing is out of view, the tab is hidden or it is paused. With reduced motion nothing travels: arrows show the way, and send() lights its whole route for a moment.

## Responsive

Lines are measured again whenever an element changes size or place, so your own layout decides how it looks. Stack the elements in a narrow column and lines and light run upright. Right to left follows your layout.

## Notes for AI

- Place the elements with your own layout and wrap each one that has a line in BeamPoint, or pass it as render.
- Never write delays: the order of the light follows from links. Points with no line in are where lights start.
- A link drawn both ways, such as a to b and b to a, is two lines side by side.
- Use every={false} with actionsRef for real events, and count them in onArrive.
- Keep at least 8 px between two linked elements, or no line is drawn.

## Related

Links to read next; none of them is installed with this item.

- `data-flow`
- [Steps](https://merino-ui.com/steps/markdown) (`steps`)
- [Timeline](https://merino-ui.com/timeline/markdown) (`timeline`)

# Steps

> Numbered steps that say where a person is in a flow: done, current and next, with links back to done steps.

Item `steps`, kind component, category `feedback`, free (MIT).

## When to use

- A flow of three to six steps, such as onboarding, checkout or a new invoice, where knowing what comes next helps.
- When a person may go back to a finished step: give done steps an href.

## When not to use

- A single long form; use sections with headings.
- Moving between peer views in any order; use tabs.
- Showing how much of a task has run; use a progress bar.

## Install

```sh
npx shadcn@latest add @merino-ui/steps
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/steps.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Steps } from "@/components/merino-ui/steps";

export function SetupSteps({ current }: { current: number }) {
  return (
    <Steps
      label="Workspace setup"
      current={current}
      steps={[
        { label: "Account", href: "/setup/account" },
        { label: "Workspace", href: "/setup/workspace" },
        { label: "Invite team" },
      ]}
    />
  );
}
```

## Examples

### Vertical with descriptions

A column of steps for a side panel, each with a line of detail, the first two linking back.

```tsx
import { Steps } from "@/components/merino-ui/steps";

export function Example() {
  return (
    <Steps
      label="New invoice"
      orientation="vertical"
      current={2}
      steps={[
        { label: "Client", description: "Acme Studio", href: "#client" },
        { label: "Line items", description: "3 items, €1,240", href: "#items" },
        { label: "Review", description: "Check totals and tax" },
        { label: "Send", description: "Email or download" },
      ]}
    />
  );
}
```

### Driven by Back and Continue

The flow's own buttons move current; the steps only show where the person is.

```tsx
"use client";

import { useState } from "react";
import { Steps } from "@/components/merino-ui/steps";

const steps = [{ label: "Account" }, { label: "Workspace" }, { label: "Invite team" }];

export function Example() {
  const [current, setCurrent] = useState(0);
  const buttonClass =
    "inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover disabled:text-fg-disabled pointer-coarse:min-h-(--merino-hit-min)";
  return (
    <div className="grid w-full max-w-xl gap-5">
      <Steps label="Workspace setup" steps={steps} current={current} />
      <div className="flex gap-2">
        <button
          type="button"
          className={buttonClass}
          disabled={current === 0}
          onClick={() => setCurrent((n) => n - 1)}
        >
          Back
        </button>
        <button
          type="button"
          className={buttonClass}
          disabled={current === steps.length - 1}
          onClick={() => setCurrent((n) => n + 1)}
        >
          Continue
        </button>
      </div>
    </div>
  );
}
```

### A step with an error

The flow stays on the failed step, says why under its label and explains in an alert.

Also needs `alert`: `npx shadcn@latest add @merino-ui/alert`.

```tsx
import { Alert, AlertDescription, AlertTitle } from "@/components/merino-ui/alert";
import { Steps } from "@/components/merino-ui/steps";

export function Example() {
  return (
    <div className="grid w-full max-w-xl gap-6">
      <Steps
        label="Upgrade to Team"
        current={1}
        steps={[
          { label: "Plan", href: "#plan" },
          {
            label: "Payment",
            description: <span className="text-danger-text">Card declined</span>,
          },
          { label: "Confirm" },
        ]}
      />
      <Alert tone="danger">
        <AlertTitle>The bank declined this card</AlertTitle>
        <AlertDescription>
          Nothing was charged. Check the number and expiry date, or use another card.
        </AlertDescription>
      </Alert>
    </div>
  );
}
```

### A column when narrow

orientation follows the width of the box: a row from 448 px, a column below.

```tsx
import { Steps } from "@/components/merino-ui/steps";

const order = {
  current: 2,
  steps: [
    { label: "Basket", href: "#basket" },
    { label: "Delivery", href: "#delivery" },
    { label: "Payment" },
    { label: "Confirmation" },
  ],
};

// Under 448 px four labels side by side stand close together, so the steps stand in a column. The
// box's own width decides, not the screen's: a narrow side panel counts too. CSS picks one of the two,
// so the page the server sends already has the right one, and screen readers skip the other. Their
// names differ because an accessibility test that loads no CSS finds both.
export function Example() {
  return (
    <div className="@container w-full">
      <Steps {...order} label="Order" className="hidden @md:block" />
      <Steps {...order} label="Order steps" orientation="vertical" className="@md:hidden" />
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `steps` | `{ label: ReactNode; description?: ReactNode; href?: string }[]` |  | Required. The steps in order. href links a done step back to its page. |
| `current` | `number` |  | Required. Index of the current step, from 0. Earlier steps are done, later ones next. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | A row with labels under the numbers, or a column with labels beside them. |
| `label` | `string` | `"Progress"` | Accessible name of the steps navigation. |
| `doneLabel` | `string` | `"done"` | Read by screen readers after a done step's label. |
| `render` | `ReactElement \| (props) => ReactElement` |  | Renders another element in place of the root nav. |
| `className` | `string` |  | Merged last on the root, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves through the links of done steps; the current and next steps are not tab stops. |
| Enter | Follows a done step's link back to it. |

## Accessibility

- The root is a navigation landmark named by label, holding an ordered list, so the count and position are read.
- The current step carries aria-current="step"; done steps add a hidden "done" after their label.
- Numbers and the check mark are hidden from assistive technology; the list position says the same.
- On touch devices a done step's link has a hit area of at least 44 px without changing the layout.

## Motion

When current moves, the markers change colour over --merino-dur-base. Nothing moves, so reduced motion keeps only that colour fade. To slide a step's content, use the step-forward-back recipe in the flow itself.

## Responsive

Fills its container. In a row, labels wrap under their numbers on narrow screens and stay at least 12 px apart, since no step gets narrower than its longest word; use the vertical orientation in panels narrower than about 320 px or for more than four steps.

## Notes for AI

- Keep labels to one or two words; put detail in description.
- Only done steps become links. Do not link next steps; the flow decides when a person can go on.
- The Steps item shows position only; the flow's own buttons change current.

## Related

Links to read next; none of them is installed with this item.

- [Progress](https://merino-ui.com/progress/markdown) (`progress`)
- [Tabs](https://merino-ui.com/tabs/markdown) (`tabs`)
- [Pagination](https://merino-ui.com/pagination/markdown) (`pagination`)

# Step forward and back

> A multi-step flow slides the next step in from the right and the previous one in from the left.

Item `step-forward-back`, kind motion, category `motion`, free (MIT).

## When to use

- A checkout, onboarding or setup flow with Next and Back.
- Any sequence where the direction of travel should be felt.

## When not to use

- Tabs or unordered sections; there is no forward or back.
- A single panel that appears once; use rise-in.

## Install

```sh
npx shadcn@latest add @merino-ui/step-forward-back
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/step-forward-back.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`.

Import components/merino-ui/motion/step-forward-back.css in your global stylesheet, after merino-ui.css.

## Usage

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import "@/components/merino-ui/motion/step-forward-back.css";

export function Wizard({ steps }: { steps: string[] }) {
  const [step, setStep] = useState(0);
  const [travel, setTravel] = useState<"forward" | "back">();
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    // The pressed button may be disabled by the move; hand focus to the new step instead.
    if (travel) panel.current?.focus();
  }, [step, travel]);
  const go = (to: number): void => {
    const next = Math.min(Math.max(to, 0), steps.length - 1);
    if (next === step) return;
    setTravel(next > step ? "forward" : "back");
    setStep(next);
  };
  return (
    <>
      <section ref={panel} tabIndex={-1} key={step} data-merino-step data-direction={travel}>
        {steps[step]}
      </section>
      <button type="button" disabled={step === 0} onClick={() => go(step - 1)}>
        Back
      </button>
      <button type="button" disabled={step === steps.length - 1} onClick={() => go(step + 1)}>
        Next
      </button>
    </>
  );
}
```

## Examples

### Two-step form

Next slides the second step in from the right; Back returns from the left.

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import "@/components/merino-ui/motion/step-forward-back.css";

export function Example() {
  const [second, setSecond] = useState(false);
  const [travel, setTravel] = useState<"forward" | "back">();
  const panel = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (travel) panel.current?.focus();
  }, [second, travel]);
  return (
    <div className="flex flex-col gap-2 text-ui-sm">
      <div className="overflow-hidden">
        <p
          ref={panel}
          tabIndex={-1}
          key={String(second)}
          data-merino-step
          data-direction={travel}
          className="outline-none"
        >
          {second ? "Step 2: choose a plan" : "Step 1: your details"}
        </p>
      </div>
      <button
        type="button"
        className="h-8 w-fit rounded-button border border-(--merino-control-edge) bg-fill px-3 pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => {
          setTravel(second ? "back" : "forward");
          setSecond((value) => !value);
        }}
      >
        {second ? "Back" : "Next"}
      </button>
    </div>
  );
}
```

### First step on load

With no direction set, the first step appears without moving.

```tsx
import "@/components/merino-ui/motion/step-forward-back.css";

export function Example() {
  return (
    <p data-merino-step className="text-ui-sm">
      Step 1: your details
    </p>
  );
}
```

## API

| Name | Type | Notes |
| --- | --- | --- |
| `data-merino-step` | `attribute` | Put it on the step's panel. Re-key it for each step so it mounts anew. |
| `data-direction` | `"forward" \| "back"` | Which way the person moved. Leave it off on first render so nothing animates on load. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Move focus to the step's heading when a step changes, so keyboard and screen reader users arrive at the new content.
- Only the current step is in the DOM; the outgoing step is removed at once, never faded in place.

## Motion

The new step starts a few token distances to the side (right when going forward, left when going back, swapped on a right-to-left page), blurred and transparent, and settles over --merino-dur-base with --merino-ease-enter. With reduced motion (system setting or data-motion="reduced") it only fades in.

## Responsive

The shift is a few pixels, so the flow never overflows on narrow screens.

## Notes for AI

- Render one step at a time with key={step}, set data-direction from whether the index grew or shrank, and leave it off on first render.
- Move focus to the new heading with a ref and tabIndex=-1.

## Related

Links to read next; none of them is installed with this item.

- [Sliding indicator](https://merino-ui.com/sliding-indicator/markdown) (`sliding-indicator`)
- [Rise in](https://merino-ui.com/rise-in/markdown) (`rise-in`)
- [Text swap](https://merino-ui.com/text-swap/markdown) (`text-swap`)

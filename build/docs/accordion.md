# Accordion

> A stack of headings that each reveal a panel, one at a time or several together, with a smooth height animation.

Item `accordion`, kind component, category `disclosure`, free (MIT).

## When to use

- Grouped content where most people need only one or two sections, such as an FAQ or settings groups.
- Long pages where headings should stay visible and the detail can wait.

## When not to use

- Content every person must read; show it in the page.
- Switching between peer views of the same thing; use tabs.
- A single show-more toggle; use a disclosure button.

## Install

```sh
npx shadcn@latest add @merino-ui/accordion
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/accordion.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@/components/merino-ui/accordion";

export function Faq() {
  return (
    <Accordion defaultValue={["billing"]}>
      <AccordionItem value="billing">
        <AccordionTrigger>How does billing work?</AccordionTrigger>
        <AccordionPanel>You are charged once a year and can cancel at any time.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="seats">
        <AccordionTrigger>Can I add seats later?</AccordionTrigger>
        <AccordionPanel>Yes. New seats are prorated to your renewal date.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
```

## Examples

### Long answer with a list and a link

A panel holds paragraphs, a list and a link, so a help answer reads in full without leaving the page.

```tsx
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@/components/merino-ui/accordion";

export function Example() {
  return (
    <Accordion defaultValue={["cancelling"]} className="max-w-xl">
      <AccordionItem value="cancelling">
        <AccordionTrigger>What happens to my data when I cancel?</AccordionTrigger>
        <AccordionPanel>
          <div className="grid gap-3">
            <p>
              Your workspace turns read-only at the end of the billing period. Nothing is deleted
              for 30 days, so you can come back and pick up where you left off.
            </p>
            <ul className="grid list-disc gap-1 ps-5 marker:text-fg-subtle">
              <li>Projects, files and comments stay readable by every member.</li>
              <li>Exports keep working, as CSV or as a full archive.</li>
              <li>After 30 days we delete everything and email the owner a receipt.</li>
            </ul>
            <p>
              <a
                href="#cancellation-policy"
                className="font-medium text-accent-text underline decoration-accent-border underline-offset-4 hover:decoration-current pointer-coarse:inline-flex pointer-coarse:min-h-(--merino-hit-min) pointer-coarse:items-center"
              >
                Read the cancellation policy
              </a>
            </p>
          </div>
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="refund">
        <AccordionTrigger>Do I get a refund for unused months?</AccordionTrigger>
        <AccordionPanel>
          Yearly plans are refunded for each full month left; monthly plans end without a refund.
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
```

### Controlled

Keeps the open item in state and reads it back, to sync with a form or the URL.

```tsx
"use client";

import { useState } from "react";
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@/components/merino-ui/accordion";

export function Example() {
  const [open, setOpen] = useState<string[]>(["plan"]);
  return (
    <div className="grid max-w-xl gap-3">
      <Accordion value={open} onValueChange={setOpen}>
        <AccordionItem value="plan">
          <AccordionTrigger>Choose a plan</AccordionTrigger>
          <AccordionPanel>The Team plan costs 12 euros per seat and month.</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="payment">
          <AccordionTrigger>Add a payment method</AccordionTrigger>
          <AccordionPanel>Pay by card or by SEPA direct debit.</AccordionPanel>
        </AccordionItem>
      </Accordion>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {open.length === 0 ? "No step is open." : `Open step: ${open.join(", ")}.`}
      </p>
    </div>
  );
}
```

### Card variant, several open

Each item is its own bordered surface and more than one can stay open.

```tsx
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@/components/merino-ui/accordion";

export function Example() {
  return (
    <Accordion variant="card" multiple defaultValue={["tokens", "motion"]} className="max-w-xl">
      <AccordionItem value="tokens">
        <AccordionTrigger>Design tokens</AccordionTrigger>
        <AccordionPanel>Colours, spacing and radii come from CSS variables.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="motion">
        <AccordionTrigger>Motion</AccordionTrigger>
        <AccordionPanel>Durations shrink to zero when reduced motion is on.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="themes">
        <AccordionTrigger>Themes</AccordionTrigger>
        <AccordionPanel>Switch between light and dark with one attribute.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
```

### Headings with an icon and a summary

A trigger can hold an icon and a muted line that sums up the closed section, as settings groups do.

```tsx
import type { ReactNode } from "react";
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@/components/merino-ui/accordion";

function Heading({ icon, title, summary }: { icon: ReactNode; title: string; summary: string }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden="true"
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-control border border-(--merino-control-edge) bg-fill text-fg-muted"
      >
        <svg
          viewBox="0 0 16 16"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {icon}
        </svg>
      </span>
      <span className="flex min-w-0 flex-col">
        <span>{title}</span>
        <span className="text-ui-sm font-normal text-fg-muted">{summary}</span>
      </span>
    </span>
  );
}

export function Example() {
  return (
    <Accordion defaultValue={["notifications"]} className="max-w-xl">
      <AccordionItem value="notifications">
        <AccordionTrigger>
          <Heading
            icon={<path d="M4 11V7a4 4 0 0 1 8 0v4l1 1.5H3L4 11ZM6.5 14h3" />}
            title="Notifications"
            summary="Email and mobile push"
          />
        </AccordionTrigger>
        <AccordionPanel>
          <p className="ps-11">
            Mentions and replies reach you at once; everything else arrives in a daily digest at
            9:00.
          </p>
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="privacy">
        <AccordionTrigger>
          <Heading
            icon={<path d="M8 2.5 3 4.5V8c0 3 2.2 5 5 5.5 2.8-.5 5-2.5 5-5.5V4.5l-5-2Z" />}
            title="Privacy"
            summary="Profile visible to your team"
          />
        </AccordionTrigger>
        <AccordionPanel>
          <p className="ps-11">
            People outside your team see your name only, never your email or your projects.
          </p>
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="devices">
        <AccordionTrigger>
          <Heading
            icon={<path d="M2.5 4h11v7h-11zM6 13.5h4M8 11v2.5" />}
            title="Devices"
            summary="3 signed in"
          />
        </AccordionTrigger>
        <AccordionPanel>
          <p className="ps-11">
            A MacBook and an iPhone in Brussels and a Windows PC in Lisbon, all active this week.
          </p>
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
```

### Disabled item

A disabled item cannot be opened; keepMounted leaves closed panels in the page.

```tsx
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@/components/merino-ui/accordion";

export function Example() {
  return (
    <Accordion className="max-w-xl" keepMounted>
      <AccordionItem value="profile">
        <AccordionTrigger>Profile</AccordionTrigger>
        <AccordionPanel>Name, photo and the language of your account.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="security">
        <AccordionTrigger>Security</AccordionTrigger>
        <AccordionPanel>Password, two-step sign-in and active sessions.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="billing" disabled>
        <AccordionTrigger>Billing</AccordionTrigger>
        <AccordionPanel>Only the account owner can see invoices.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
```

### Found by page search

hiddenUntilFound keeps closed answers in the page, so the browser's find opens the one that matches.

```tsx
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@/components/merino-ui/accordion";

export function Example() {
  return (
    <Accordion hiddenUntilFound className="max-w-xl">
      <AccordionItem value="export">
        <AccordionTrigger>How do I export my contacts?</AccordionTrigger>
        <AccordionPanel>
          Open Contacts, choose Export and pick CSV or vCard. Large lists arrive by email.
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="sso">
        <AccordionTrigger>Can we sign in with our company account?</AccordionTrigger>
        <AccordionPanel>
          Yes. Single sign-on works with SAML and OpenID Connect on the Business plan.
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="api">
        <AccordionTrigger>Is there a limit on API requests?</AccordionTrigger>
        <AccordionPanel>
          Each workspace may send 600 requests per minute; a 429 response says when to retry.
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `"divided" \| "card"` | `"divided"` | Accordion: hairline-separated list or one bordered surface per item. Defaults to divided. |
| `multiple` | `boolean` | `false` | Accordion: allow several items open. Defaults to false. |
| `value` | `string[]` |  | Accordion: controlled open item values. Pair with onValueChange. |
| `defaultValue` | `string[]` | `[]` | Accordion: open item values when uncontrolled. |
| `onValueChange` | `(value: string[]) => void` |  | Accordion: called with the new list of open values. |
| `value` | `string` |  | AccordionItem: its identifier in the accordion's value. Required. |
| `disabled` | `boolean` |  | Accordion or AccordionItem: ignores interaction. |
| `keepMounted` | `boolean` | `false` | Accordion: keep closed panels in the DOM. Defaults to false. |
| `hiddenUntilFound` | `boolean` | `false` | Accordion: let the browser's page search open a closed panel. Defaults to false. |
| `className` | `string` |  | Every part: merged last, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Every part: applied to its element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop on every part; Accordion's points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Enter, Space | Opens or closes the focused item. |
| Tab, Shift+Tab | Moves between triggers; disabled items are skipped. |

## Accessibility

- Each trigger is a button inside a heading, with aria-expanded and aria-controls pointing at its panel.
- The panel has role=region named by its trigger.
- Trigger text is the accessible name; keep it short and specific.
- A disabled item is skipped by Tab and not announced as actionable.

## Motion

A panel opens over the opening time, longer for a tall one, while its content fades in and moves down into place, and the chevron turns with it; it closes faster. When one item closes because another opens, both take the opening time, so the rows below do not jump. A press halfway turns back from there, and nothing moves on first render. With reduced motion (system setting or data-motion="reduced") the content fades in with the height already there, and a panel closes at once.

## Responsive

Fills the width of its container. Triggers reach 44 px tall on coarse pointers and long headings wrap instead of truncating.

## Notes for AI

- Compose Accordion, AccordionItem, AccordionTrigger and AccordionPanel; every AccordionItem needs a unique value.
- Values are arrays of strings even in single mode: defaultValue={["billing"]}.
- Use variant="card" for standalone questions on a page and the default divided look inside a panel or card.

## Related

Links to read next; none of them is installed with this item.

- [Tabs](https://merino-ui.com/tabs/markdown) (`tabs`)
- [Card](https://merino-ui.com/card/markdown) (`card`)
- [Dialog](https://merino-ui.com/dialog/markdown) (`dialog`)

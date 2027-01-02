# Banner

> A notice across the full width of the top of a page, with a tone, an optional action and a close button whose memory the caller decides.

Item `banner`, kind component, category `feedback`, free (MIT).

## When to use

- A notice about the whole app or account: planned maintenance, a trial ending, a failed payment.
- Above the page header, across its full width.

## When not to use

- A notice about one section or form; use an alert inside it.
- Confirming an action that just happened; use a toast.
- A choice the person must make before going on; use a dialog.

## Install

```sh
npx shadcn@latest add @merino-ui/banner
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/banner.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Banner, BannerAction } from "@/components/merino-ui/banner";

export function MaintenanceBanner() {
  return (
    <Banner action={<BannerAction href="/status">Read more</BannerAction>}>
      Planned maintenance on Sunday 3 January from 02:00 to 03:00. Sign-in may be slow.
    </Banner>
  );
}
```

## Examples

### Remembered close

onOpenChange stores the close in localStorage, so the banner stays away after a reload.

```tsx
"use client";

import { useState } from "react";
import { Banner, BannerAction } from "@/components/merino-ui/banner";

const STORAGE_KEY = "maintenance-banner-closed";

export function Example() {
  // The caller owns the memory: here the close is kept in localStorage for this browser.
  const [open, setOpen] = useState(
    () => typeof window === "undefined" || window.localStorage.getItem(STORAGE_KEY) !== "1",
  );
  return (
    <div className="grid gap-3">
      <Banner
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) window.localStorage.setItem(STORAGE_KEY, "1");
        }}
        action={<BannerAction href="#status">Read more</BannerAction>}
      >
        Planned maintenance on Sunday 3 January from 02:00 to 03:00.
      </Banner>
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => {
          window.localStorage.removeItem(STORAGE_KEY);
          setOpen(true);
        }}
      >
        Show the banner again
      </button>
    </div>
  );
}
```

### Cannot be closed

A failed payment keeps its banner until the card is updated: closable is false.

```tsx
import { Banner, BannerAction } from "@/components/merino-ui/banner";

export function Example() {
  return (
    <Banner
      tone="danger"
      closable={false}
      action={<BannerAction href="#billing">Update card</BannerAction>}
    >
      The last payment failed. Invoices stay paused until the card is updated.
    </Banner>
  );
}
```

### Above the app header

First in the page, so it spans the width over the product's own navigation.

```tsx
import { Banner, BannerAction } from "@/components/merino-ui/banner";

export function Example() {
  return (
    <div className="w-full overflow-hidden rounded-card border border-hairline bg-surface">
      <Banner
        tone="neutral"
        action={<BannerAction href="#changelog">See what changed</BannerAction>}
      >
        Invoices can now be sent in French and Dutch.
      </Banner>
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-hairline px-4 py-3 text-ui-base">
        <span className="font-(--merino-weight-title) text-fg">Northwind</span>
        <nav aria-label="Northwind" className="flex gap-4 text-ui-sm text-fg-muted">
          <a
            href="#invoices"
            className="inline-flex items-center hover:text-fg pointer-coarse:min-h-(--merino-hit-min)"
          >
            Invoices
          </a>
          <a
            href="#clients"
            className="inline-flex items-center hover:text-fg pointer-coarse:min-h-(--merino-hit-min)"
          >
            Clients
          </a>
          <a
            href="#settings"
            className="inline-flex items-center hover:text-fg pointer-coarse:min-h-(--merino-hit-min)"
          >
            Settings
          </a>
        </nav>
      </header>
      <p className="px-4 py-8 text-ui-sm text-fg-muted">
        The banner sits above the header, so it stays across the full width on every page.
      </p>
    </div>
  );
}
```

### Shown while offline

open follows the connection, and the action retries; the banner leaves once it is back.

```tsx
"use client";

import { useState } from "react";
import { Banner, BannerAction } from "@/components/merino-ui/banner";

export function Example() {
  // Your own connection check sets this; here a switch stands in for the network.
  const [online, setOnline] = useState(false);
  return (
    <div className="grid w-full gap-3">
      <Banner
        tone="warning"
        open={!online}
        closable={false}
        action={<BannerAction onClick={() => setOnline(true)}>Retry now</BannerAction>}
      >
        You are offline. Changes are kept here and sent when the connection is back.
      </Banner>
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setOnline((value) => !value)}
      >
        {online ? "Drop the connection" : "Restore the connection"}
      </button>
    </div>
  );
}
```

### Tones

One tone for each kind of announcement.

```tsx
import { Banner, type BannerTone } from "@/components/merino-ui/banner";

const tones: Array<[BannerTone, string]> = [
  ["info", "Planned maintenance on Sunday from 02:00 to 03:00."],
  ["warning", "Your trial ends in 3 days."],
  ["danger", "The last payment failed."],
  ["success", "Your domain is verified."],
  ["neutral", "Drafts are now saved every 30 seconds."],
];

export function Example() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      {tones.map(([tone, text]) => (
        <Banner key={tone} tone={tone} closable={false} label={`${tone} announcement`}>
          {text}
        </Banner>
      ))}
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `tone` | `"neutral" \| "info" \| "success" \| "warning" \| "danger"` | `"info"` | Status colour and icon. |
| `open` | `boolean` |  | Controlled visibility. Pair with onOpenChange. |
| `defaultOpen` | `boolean` | `true` | Initial visibility when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` |  | Called with false on close. Store it, in localStorage or on the account, to remember the close. |
| `closable` | `boolean` | `true` | Shows the close button. |
| `closeLabel` | `string` | `"Dismiss"` | Accessible name of the close button. |
| `action` | `ReactNode` |  | A follow-up beside the message, usually a BannerAction. |
| `icon` | `ReactNode \| null` |  | Replaces the tone's icon; null hides it. Neutral has none. |
| `label` | `string` | `"Announcement"` | Accessible name of the banner region. |
| `href` | `string` |  | BannerAction: renders a link through the UiProvider link component; without it, a button. |
| `render` | `ReactElement \| (props) => ReactElement` |  | Renders another element in place of the root section. |
| `className` | `string` |  | Merged last on the root, so a Tailwind utility overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves to the action, then to the close button. |
| Enter, Space | Runs the action, or closes the banner from the close button. |

## Accessibility

- The root is a region landmark named by label, so it can be found from a landmark list.
- It is not a live region: it is part of the page, not an announcement. Use a toast to announce something new.
- The close button has an accessible name and a 44 px target on touch screens.

## Motion

None: the banner shows and leaves at once. Reduced motion changes nothing.

## Responsive

Fills the width of the page. On narrow screens the action wraps under the message while the close button stays at the end.

## Notes for AI

- Place it first in the page, above the header, and only one at a time.
- The banner does not remember a close by itself: use open and onOpenChange and store the choice where it belongs.
- Keep the message to one sentence; link to details with BannerAction href.

## Related

Links to read next; none of them is installed with this item.

- [Alert](https://merino-ui.com/alert/markdown) (`alert`)
- [Toast](https://merino-ui.com/toast/markdown) (`toast`)
- [Empty state](https://merino-ui.com/empty-state/markdown) (`empty-state`)

# Mobile app store button

> A link to your app in Google Play, the App Store or the Galaxy Store, drawn as that store's own badge: filled or outline, 40 or 48 px high.

Item `mobile-app-store-button`, kind component, category `actions`, free (MIT).

## When to use

- To send people from a website or an email page to your app in a store.
- In a page's footer, a download section or beside a product, once your app is live in that store.

## When not to use

- For an app that is not in the store yet, or for a file people download from your own site; use the button.
- As a plain mention of a store in running text; use a link with the store's name.
- In your brand's colours: the stores forbid a recoloured badge, so this button follows no theme.

## Artwork rules

The badges and store names belong to Apple, Google and Samsung. They are not under this library's MIT licence. Whoever shows a badge must follow its store's rules; read them before you publish, as a store can change them. The points below are the ones that shaped this button.

### App Store badge

- Show it at least 40 px high on a screen, with clear space of a quarter of its height on every side.
- Use the black badge, filled, wherever another store's badge stands beside it, and put the App Store first. The white one, outline, is for a layout where it stands alone and black is too heavy.
- Use one App Store badge per layout. Do not change, tilt or animate it.
- In another language use Apple's badge for that language, never a translation of your own.
- Apple licenses its badge to members of the Apple Developer Program, for apps that are in the App Store.

The owner's rules: <https://developer.apple.com/app-store/marketing/guidelines/>

### Google Play badge

- Show it at least 28 px high, no smaller than the other stores' badges beside it, with clear space of a quarter of its height on every side.
- Google publishes the black badge only: filled is that badge, and this library draws no other. An outline request for Google Play draws the filled badge. Use it wherever Google's rules bind you, such as in an ad or a campaign for your app.
- Do not change the colours, the wording or the order of its parts, and put it on a plain ground that contrasts with it.
- In another language use Google's badge for that language.

The owner's rules: <https://play.google.com/intl/en_us/badges/>

### Galaxy Store badge

- Use it only as a link to your app in the Galaxy Store, large enough to read all of its words.
- Do not edit it. Samsung publishes it on black, filled, and on white, outline.
- Samsung's Seller Portal makes the badge and its link for your app, in other languages too.

The owner's rules: <https://developer.samsung.com/galaxy-store/gsb-promotion.html>

## Install

```sh
npx shadcn@latest add @merino-ui/mobile-app-store-button
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/mobile-app-store-button.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { MobileAppStoreButton } from "@/components/merino-ui/mobile-app-store-button";

export function GetTheApp() {
  return (
    <div className="flex flex-wrap gap-3">
      <MobileAppStoreButton store="app-store" href="https://apps.apple.com/app/id0000000000" />
      <MobileAppStoreButton
        store="google-play"
        href="https://play.google.com/store/apps/details?id=com.example.app"
      />
    </div>
  );
}

/** On a page in German: the badge each store publishes for that language, never a translation of your own. */
export function GetTheAppInGerman() {
  return (
    <MobileAppStoreButton store="app-store" href="https://apps.apple.com/de/app/id0000000000">
      <img src="/badges/app-store-de.svg" alt="Laden im App Store" />
    </MobileAppStoreButton>
  );
}
```

## Examples

### All three stores

The App Store first, all at one height, with 12 px between them: more than the quarter of the height the stores ask for.

```tsx
import { MobileAppStoreButton } from "@/components/merino-ui/mobile-app-store-button";

export function Example() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <MobileAppStoreButton store="app-store" href="#app-store" />
      <MobileAppStoreButton store="google-play" href="#google-play" />
      <MobileAppStoreButton store="galaxy-store" href="#galaxy-store" />
    </div>
  );
}
```

### Two sizes

Large for the main step of a download page, medium for a footer. Keep one size within a row.

```tsx
import { MobileAppStoreButton } from "@/components/merino-ui/mobile-app-store-button";

export function Example() {
  return (
    <div className="grid justify-items-center gap-6">
      <div className="flex flex-wrap justify-center gap-3">
        <MobileAppStoreButton store="app-store" href="#app-store" size="lg" />
        <MobileAppStoreButton store="google-play" href="#google-play" size="lg" />
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <MobileAppStoreButton store="app-store" href="#app-store" />
        <MobileAppStoreButton store="google-play" href="#google-play" />
      </div>
    </div>
  );
}
```

### Outline for one store

The white badge is lighter on a quiet card. Apple allows it where no other store's badge stands beside it.

```tsx
import { MobileAppStoreButton } from "@/components/merino-ui/mobile-app-store-button";

export function Example() {
  return (
    <section className="grid w-full max-w-sm justify-items-start gap-4 rounded-card border border-hairline bg-surface p-5">
      <div className="grid gap-1.5">
        <h3 className="text-ui-lg font-(--merino-weight-title) text-fg">Kiln log for iPhone</h3>
        <p className="text-ui-sm text-fg-muted">
          Note each firing at the kiln, and see the curve before you open the lid.
        </p>
      </div>
      <MobileAppStoreButton store="app-store" href="#app-store" variant="outline" />
    </section>
  );
}
```

### On a dark section

The filled badges bring their own grey edge, so they stand off a dark ground without a change.

```tsx
import { MobileAppStoreButton } from "@/components/merino-ui/mobile-app-store-button";

export function Example() {
  return (
    <section
      data-theme="dark"
      className="flex w-full max-w-2xl flex-col gap-5 rounded-card border border-hairline bg-surface p-6 text-fg sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="grid gap-1.5">
        <h3 className="text-ui-xl font-(--merino-weight-title)">Tides in your pocket</h3>
        <p className="text-ui-sm text-fg-muted">Today&apos;s high water, also without a signal.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <MobileAppStoreButton store="app-store" href="#app-store" />
        <MobileAppStoreButton store="google-play" href="#google-play" />
      </div>
    </section>
  );
}
```

### Stacked on a phone

One under the other in the large size, 16 px apart, centred where the thumb reaches.

```tsx
import { MobileAppStoreButton } from "@/components/merino-ui/mobile-app-store-button";

export function Example() {
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-5 rounded-card border border-hairline bg-surface px-5 py-8 text-center">
      <div className="grid gap-1.5">
        <h3 className="text-ui-xl font-(--merino-weight-title) text-fg">Take the route along</h3>
        <p className="text-ui-sm text-fg-muted">The app opens this walk where you left it.</p>
      </div>
      <div className="flex flex-col items-center gap-4">
        <MobileAppStoreButton store="app-store" href="#app-store" size="lg" />
        <MobileAppStoreButton store="google-play" href="#google-play" size="lg" />
        <MobileAppStoreButton store="galaxy-store" href="#galaxy-store" size="lg" />
      </div>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `store` | `"google-play" \| "app-store" \| "galaxy-store"` |  | Required. Sets the badge and its wording: Get it on Google Play, Download on the App Store or Available on Galaxy Store. |
| `href` | `string` |  | Required. The app's own page in that store, with any campaign parameters you use. |
| `variant` | `"filled" \| "outline"` | `"filled"` | Defaults to filled, the black badge every store publishes. Outline is the white one with a thin edge; Google Play has none, so outline draws the filled badge there. Read Artwork rules before you use it. |
| `size` | `"md" \| "lg"` | `"md"` | Defaults to md, 40 px high; lg is 48 px. There is no smaller size, as Apple asks for 40 px at least. |
| `children` | `ReactNode` |  | The store's own badge in another language, as an <img>. It takes the place of the English badge, and its alt text names the link, so write the badge's words there. Google's picture holds its clear space too: give that button h-15, or h-18 beside large ones, and it lines up with the rest. |
| `aria-label` | `string` |  | Defaults to the store's official wording. Set it to add your app's name, and keep the badge's words at the start: "Get it on Google Play: Kiln log". |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders another link element, such as your router's or one that counts clicks, with the badge inside. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. Do not make the badge lower than its store allows. |
| `style` | `CSSProperties` |  | Applied to the link. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the link. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves focus to the link; the focus ring follows the badge's own corners. |
| Enter | Opens the app's page in the store. |

## Accessibility

- A native link named with the badge's official wording, such as "Get it on Google Play"; the drawing itself is hidden from screen readers.
- With a picture of your own as children, its alt text is the link's name.
- Touch devices get a target 44 px high: the medium badge grows with it, so its words stay in proportion.
- The badge keeps its colours in high contrast mode, and the focus ring turns into an outline there.

## Motion

None. The stores forbid an animated badge, so it does not react to the pointer or a press.

## Responsive

Fixed height, width from the badge: 120 to 148 px at medium and 144 to 177 px at large. A row wraps with flex-wrap and gap-3. A right-to-left page turns the order of the row, never the badge.

## Notes for AI

- Pass the app's real store address as href; never leave a placeholder in a page that ships.
- Use filled whenever two or more stores stand together, with the App Store first and one size for all.
- Keep gap-3 or more between badges and to anything beside them.
- Do not add a shadow, an animation, a filter, an opacity or a rotation, and do not recolour the artwork file.
- Only show a store the app is in.

## Related

Links to read next; none of them is installed with this item.

- [Button](https://merino-ui.com/button/markdown) (`button`)
- [Button group](https://merino-ui.com/button-group/markdown) (`button-group`)

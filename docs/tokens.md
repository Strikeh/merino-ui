# Design tokens and theming

The foundation item (`merino-ui-foundation`) holds every token. Components depend on it through
`registryDependencies`, so installing a component installs the foundation once and never again.
Source of the values: the approved design direction "A, Precision" with accent hue 214, compact density,
typography A and short motion, in Merino's soft style: a 10 px base radius and depth "Soft". See
[The soft style](#the-soft-style).

## Layers

1. **Primitive scales** (`--merino-neutral-*`, `--merino-accent-*`, `--merino-success-*`, `--merino-warning-*`,
   `--merino-danger-*`, `--merino-info-*`): raw OKLCH, gamut-mapped to sRGB by lowering chroma at fixed
   lightness and hue. Steps 600 to 950 of every hue carry white text (4.65, 6.2, 8.5, 11 and 13:1) and step
   500 holds 3.15:1 against white, which is why every accent hue passes AA without an exception.
2. **Semantic roles** (`--merino-bg`, `--merino-surface`, `--merino-fg`, `--merino-fg-muted`, `--merino-border`,
   `--merino-accent`, `--merino-accent-fg`, `--merino-success`, `--merino-danger`, ...): what a colour is for. Light and
   dark are tuned separately, not inverted. `--merino-accent` is a fill that carries `--merino-accent-fg`; with a deep
   accent it stands under 3:1 by itself on a dark card, and with a bright one on a light card. An accent mark people read without a label (a switch that is on, the filled
   part of a progress bar, a trend line) takes `--merino-track-on`, which the sweep holds at 3:1 on the page and
   on every card, popup and toast. See [Default and the accents](#default-and-the-accents) and
   [Accent marks](#accent-marks).
3. **Component hooks** (`--merino-button-primary-bg`, `--merino-field-bg`, `--merino-dialog-shadow`,
   `--merino-focus-ring`, ...): per-component slots that default to semantic tokens. Retune one component by
   setting its hook on an ancestor or in a theme file.

Components read layers 2 and 3 only. Raw colours in item files fail `pnpm registry:check`, except in a file that
holds another company's artwork ([Artwork of others](contract.md#artwork-of-others)).

## The soft style

Soft fills stand where outlines stood, and one raised piece shows what is chosen or can be pressed.

| Token                   | Light             | Dark           | For                                                           |
| ----------------------- | ----------------- | -------------- | ------------------------------------------------------------- |
| `--merino-fill`         | a cool ink at 5 % | white at 7 %   | a field, a bar of tabs or toggles, a choice card              |
| `--merino-fill-hover`   | the ink at 8 %    | white at 12 %  | the same under a pointer, the Soft button, a switch off       |
| `--merino-stage`        | the ink at 5 %    | white at 3.5 % | the bed a sample lies on                                      |
| `--merino-piece`        | neutral 0         | neutral 800    | the raised piece: chosen segment, Secondary button, key label |
| `--merino-sheet`        | neutral 0         | neutral 900    | what floats: a list, a calendar, a floating toolbar           |
| `--merino-hairline`     | the ink at 9 %    | white at 9 %   | dividers and a card's line                                    |
| `--merino-shadow-lift`  |                   |                | under a piece                                                 |
| `--merino-shadow-float` |                   |                | under a sheet, a dialog or a toast                            |

- A field is a soft fill with one line at the bottom in `--merino-border-control`, which holds 3:1, so an empty
  field can still be found. Focus gives it a ring, an error a full edge, and a disabled field has no line.
- A checkbox and a radio button keep a full edge. A switch that is off is a small dot that grows when it
  turns on.
- Corners come from one base, 10 px. An inner corner is the outer one less the space between them:
  `--merino-radius-piece` is the base less 3 px, never under 2 px, for a piece inside a bar.
- A control without an outline still has a 1 px border in `--merino-control-edge`, which is transparent.
  Windows high contrast mode paints it, so no control loses its shape there.
- That mode also paints fills over, so whatever is chosen takes the system's `Highlight` colour: a pressed
  toggle, the open tab, a picked day or page. On a filled one the focus outline moves inside, in
  `HighlightText`.
- Under `prefers-contrast: more`, `--merino-control-edge` and `--merino-hairline` take
  `--merino-border-control`, and full outlines return.

## Default and the accents

Without `data-accent` an element is in Default (`neutral`): the accent scale is the neutral one, so the
main button is ink on light and near white on dark. Nine named accents colour it, each of one kind:

| Kind   | Accents                                   | Fill and label                                                 | Marks                     |
| ------ | ----------------------------------------- | -------------------------------------------------------------- | ------------------------- |
| Ink    | `neutral` (Default)                       | neutral 950 with white on light, neutral 50 with black on dark | as the fill               |
| Deep   | `azure`, `cobalt`, `iris`, `rose`, `jade` | step 600 with a white label                                    | 600 on light, 500 on dark |
| Bright | `glacier`, `heather`, `ember`, `meadow`   | step 400 with a near-black label, 300 on hover, 500 pressed    | step 500                  |

The thumb of a switch that is on reads `--merino-thumb-on`, so it stays visible where the filled track is
near white. Text links inside a sentence are underlined, because in Default their colour is the text's own.

## Accent marks

Which accent a mark takes depends on what sits on it:

- **A fill that carries a label, number or check** (`--merino-accent-fg`) takes `--merino-accent`: Button, a solid Badge,
  Checkbox, Radio group, the chosen day in Calendar, an Indicator with a count, the round or square mark in
  Choice cards, and a done step in Steps and Onboarding checklist.
- **A line, ring, dot or bar that stands alone** takes `--merino-track-on`: Switch, Slider, Toggle, Progress,
  Meter, Back to top, Tabs, Spinner, the loading icon in Toast, the dots of Timeline, Tag and Indicator, the
  current step's ring and the line after a done step in Steps, the drag line of Resizable panels, the chosen
  card's border in Choice cards, the bar beside a highlighted line in Code block, and the stars of Rating stars
  and the laurels of Rating badge in the accent tone. In the Pro set: Sparkline,
  the unread dot in Notification center and Inbox screen, the ring around a step's element in Guided tour, the
  border of the row that is dragged in Sortable list, the current step's mark in Onboarding checklist, the drag
  line of Data table, the border of File dropzone under a dragged file, the highlighted plan's border in Pricing
  table, the check on the chosen leaf of Fan deck and beside its place, the held frame, the key arrows and the ring beside a spot in Loupe, the links without a day to spare in Schedule, the line of Voice line while it listens or speaks and the arc on its ring while it thinks, the line, the points and the bar beside changed lines in Code steps, in Span slider the bars inside the range and the outline of the grip that is held, in Seesaw the plank, its pins, the chosen tick and the edge of a held number, in Pivot table the lines in the cells, the outline round the chosen cell and round the place a chip would land on, and the line that shows where it goes, in Month planner a band without a title, the line at the time it is now, the line under the chosen date and the outline where a held event would land, in Import bench the line of the column in hand, the ring on the field it would go to, the bar beside a row to fix and the outline of the cell being fixed, in Peg board the pegs, the links between them, the half discs of a group and the rivets of holes that are locked on, in Delivery route the line behind the pointer, the pointer and the marks at the stops that are done, in Signature seal the seal and the check beside Signed, in Sleep goal the night on the dial, in Planner screen the line under the person who is chosen, the border of the job in hand, the room it takes of a day and the line of a last day it is past, in Sign screen the marks at the page's edge that are next or done, the line to the next one, the stretch of the page in view, the border of the place being filled in, the seal, and the marks of the people who signed, in Roles screen the light over the chosen role's column, the bar beside that role, the rings round what a role gains and round the part a row stands for, and the plus on what is gained, in Order screen the arrows of the grip, the dots of the moments behind it and the mark of the event that shows, in Fair hour the frame with the hours in it, the open mark of a turn and the mark over the hour it suggests, in Quiet hours the line while it is quiet, the marks that wait or come through and the bar that moves the hours, and in Request trace the bars that hold the answer up, the line that joins them, their grips and the mark at the answer.
  The sweep holds this colour on the page, cards, popups and toasts, not on an accent tint
  (`--merino-accent-subtle`), where a bright accent falls under 3:1 on light. A mark with the tint on every side
  keeps the colour of the card or page around it, as the gap around the unread dots and the rim around a bar in
  a pressed row of Request trace do; a border at the edge of a tint meets that colour already.
- **Text and icons** take `--merino-accent-text`, which holds 4.5:1.
- **Decoration** has no minimum, because a word, a check or a mark from this list beside it says the same: the
  tint of a chosen card, row or page and the halo around the current step (`--merino-accent-subtle`), the
  underline of a link whose text is already accent (`--merino-accent-border`), the full circle behind a
  Spinner's arc, and on the docs site the frame around a new access token and the drawings of items on the
  landing page and tiles.

Browser tests measure the marks that stand alone as they are drawn, in both themes and at every accent:
`graphic-contrast.spec.ts` in `apps/playground/e2e` holds the free set's.

## Switches

All switches work on `:root` or on any subtree, so a page can mix themes. The nearest `data-theme` decides,
however deep themes nest, for an accent set on that element or anywhere inside it.

| Attribute          | Values                                                                                                                                           | Default                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------- |
| `data-theme`       | `light`, `dark`                                                                                                                                  | follows `prefers-color-scheme`   |
| `data-accent`      | `neutral`, `azure` (214), `glacier` (236), `cobalt` (262), `iris` (286), `heather` (310), `rose` (4), `ember` (48), `meadow` (150), `jade` (170) | `neutral`                        |
| `data-radius`      | `0` to `24` (px, base value; every slot derives from it)                                                                                         | `10`                             |
| `data-density`     | `compact`, `standard`, `comfortable`                                                                                                             | `compact`                        |
| `data-motion`      | `reduced`, `full`                                                                                                                                | follows `prefers-reduced-motion` |
| `data-motion-feel` | `calm`, `crisp`, `lively`                                                                                                                        | `calm`                           |

Two variables carry the theme down to a `data-accent`: `--merino-on-light` and `--merino-on-dark`. The one for
the theme an element is in is `initial` and the other is empty, so `var(--merino-on-light, X)
var(--merino-on-dark, Y)` is X in a light part of the page and Y in a dark one. They are internal; set
`data-theme`, never these.

A custom accent hue (0-359) goes in a theme file, below. `data-motion-feel` retunes the three durations and four springs for everything under it: crisp is faster with critically damped springs, lively is slower with about 4 % overshoot. Reduced motion always wins over the feel, wherever either attribute sits. A theme file's `motionFeel` sets the default feel.

Other tokens: type scale (`--merino-text-xs` to `--merino-text-4xl`, three font stacks, see Typeface below), depth (`--merino-shadow-xs` to `-lg`, `-lift` and `-float`, `--merino-highlight`, `--merino-focus-ring`), motion
(`--merino-dur-*`, `--merino-ease-*`, `--merino-spring-*` as a duration plus a sampled `linear()` easing,
`--merino-press-scale`, `--merino-enter-*`, `--merino-exit-*`) and `--merino-hit-min` (44 px touch target).

With reduced motion there is no scale, translate or overshoot; enter and exit are short fades,
springs have a duration of 0, and press keeps only its colour change. Springs for Motion
(`motion.dev`) are exported from `@merino-ui/tokens` as `springs` (`{ stiffness, damping, mass }`).

## Typeface

`--merino-font-sans` and `--merino-font-display` name Instrument Sans. The foundation lists
`@fontsource-variable/instrument-sans` (OFL-1.1) as a dependency and `merino-ui.css` imports it, so an
install brings the font; the browser downloads a file only when text uses it. `--merino-font-mono` names
JetBrains Mono, which is not shipped and falls back to the system's mono.

A project with its own font sets both stacks after the import, or `fonts` in a theme file. With
`next/font`, point the stacks at its variable and put the `variable` class on `<html>`, so that one copy is
downloaded. A font that only came with a project template makes way instead, with the project's
`--font-sans` pointing at `var(--merino-font-sans)`.

## Words on a photo

The `--merino-photo-*` tokens are the one set for anything that puts words on a picture; Card reads
them, and other parts should too rather than pick their own values. They are the same in both themes,
because the region on a photo is always a dark one (`data-theme="dark"`).

- `rise`: how far the ground reaches above the first word.
- `melt-filter`, `melt-tint`, `melt-mask`: Melt, which blurs and darkens the photo.
- `shade`: Shade, which darkens it only. It also stands in where a browser cannot blur.
- `solid`: the ground for people who ask for less transparency, more contrast or their own colours.
- `chip`, `wash`: the fill of chips and buttons on a bare photo and on a ground.
- `fg-muted`: quiet words on a photo.
- `zoom`: how far a photo grows under the pointer; 1 with reduced motion.

Words measure at least 4.5 to 1 and marks 3 to 1 on a black and white test photo with both grounds.

## Menus

Every menu and list that opens over the page (Dropdown menu, Context menu, Navigation menu, Select,
Combobox, Multi-select, Time field, Model picker, Command menu, the field menus of Import bench) draws
its panel and rows from the same tokens, so a change to one of them reaches all:

- `--merino-radius-menu` (`rounded-menu`) is the panel's corner: 1.45 times the base, 12 px at most. Dialogs and
  popovers keep the larger `rounded-overlay`.
- `--merino-radius-menu-item` (`rounded-menu-item`) is a row's corner: 4 px less, the panel's padding.
- `--merino-menu-item-hover` fills the row under the pointer, at 75 % of `--merino-fill`. The row the
  keyboard is on takes `--merino-fill` whole, so it stands out more, and a danger row its own tint.

`apps/playground/e2e/menu-rows.spec.ts` and `menu-rows-pro.spec.ts` measure both on each menu. Give a new menu
its row there.

## Cursor

Browsers draw an arrow on a button, and Tailwind v4 leaves it so. `merino-ui.css` therefore gives every enabled
`button`, `summary`, `role="button"` and menu row `cursor: pointer`, the app's own included. The rule sits in
`@layer base` with no specificity, so a cursor utility on an element wins, and so does a rule such as
`button { cursor: default }` after the import. Disabled controls keep their own cursor. Items need no
`cursor-pointer` for these elements; a control built from another element, such as a `role="option"` row that
runs a command, sets it itself.
`apps/playground/e2e/cursor.spec.ts` and `apps/docs/e2e/cursor.spec.ts` read the cursor of every button and link.

## Scrollbars

`merino-ui.css` draws one fine scrollbar, a 4 px thumb with no arrows and no track in a 10 px gutter, on every
element with a `data-slot` that scrolls. The app's own page and panes keep the browser's bar until
`data-scrollbars="fine"` sits on `<html>` or on any element: all that scrolls inside then takes the fine bar.
The docs site and the playground set it on `<html>`. Avoid a scrollbar where you can: size a panel to its
content and let text wrap. Where a part has to scroll, it needs no scrollbar class of its own.

- The hooks `--merino-scrollbar-thumb` and `--merino-scrollbar-thumb-hover` colour it, in Scroll area too, whose
  bar lies over the content and shows on use.
- `scrollbar-width: none` on an element still hides its bar, since the rule sits in `@layer base` with no
  specificity. Setting `scrollbar-width: thin` or `scrollbar-color` brings Chrome's arrows back.
- A touch screen keeps its own bar, which takes no room, and forced colours keep the system's.
- Firefox has no pseudo-elements for a scrollbar, so there the bar is its own `thin` one in the same colours.

`apps/playground/e2e/scrollbars.spec.ts` and `apps/docs/e2e/scrollbars.spec.ts` measure it.

## Install and Tailwind v4

```css
/* app/globals.css */
@import "tailwindcss";
@import "./styles/merino-ui.css";
@import "./styles/merino-ui-tailwind.css";
```

`merino-ui-tailwind.css` maps tokens with `@theme inline`: `bg-surface`, `text-fg`, `text-fg-muted`,
`border-border`, `bg-accent`, `rounded-card`, `shadow-ui-md`, `font-ui`, `text-ui-sm`, `ease-ui-enter`.
Names Tailwind already owns (`text-sm`, `shadow-md`, `rounded-lg`) are not redefined.

## Theme file

Any semantic token or hook can be overridden, per theme, in a JSON file (editors validate it with
`packages/tokens/theme.schema.json` when you point `$schema` at that file):

```json
{
  "accentHue": 150,
  "radius": 10,
  "density": "standard",
  "fonts": {
    "sans": "\"Inter\", system-ui, sans-serif",
    "display": "\"Inter\", system-ui, sans-serif"
  },
  "overrides": {
    "light": { "bg": "oklch(0.98 0.01 150)" },
    "dark": { "bg": "oklch(0.15 0.01 150)" }
  }
}
```

`accent` names one of the accents above and `accentHue` any hue from 0 to 359; a hue keeps the kind of a
named `accent` beside it and is deep otherwise. Either one writes the accent scale and that kind's roles,
for every element that has no `data-accent` of its own.

`accentColor` takes a brand colour as a hex code (`"#2f5d50"`) and keeps the colour itself on the main
button, where `accentHue` keeps only a hue on Merino's own steps. It stands alone: a file that also sets
`accent` or `accentHue` is refused. See [A theme from a brand colour](#a-theme-from-a-brand-colour).

The shadcn install does not add the token tool. Run it from a clone of this repository (`pnpm install`
first), where it is the `cli` script of `@merino-ui/tokens`. pnpm runs it inside `packages/tokens`, so pass
absolute paths, then import the generated file after `merino-ui.css`:

```sh
pnpm --filter @merino-ui/tokens cli theme /abs/path/theme.json -o /abs/path/src/styles/merino-ui-theme.css
pnpm --filter @merino-ui/tokens cli theme /abs/path/theme.json -o /abs/path/src/styles/merino-ui-theme.css --strict  # a warning fails the command
```

The script rejects unknown token names and values that could escape a declaration. It checks the
same text/surface pairs as CI against the overridden colours and warns for every pair under its
minimum; values it cannot read (`var(...)`, `color-mix(...)`) are listed as unchecked. Fixed and not
overridable by design: state logic, focus visibility, contrast minimums, reduced-motion behaviour.

## A theme from a brand colour

`accentColor` in a theme file, and `brandTheme` below, turn any colour into a theme that passes all 54
pairs in light and dark:

- **Main button**: the colour itself. Its label is white where white reaches 4.5:1 on it, else near-black.
  Where neither does (middle greys and a few colours like them), the button moves to the nearest lightness
  that carries a label, so `#7a7a7a` becomes `#7b7b7b`. Hover and pressed are small lightness steps that
  keep the label at 4.5:1.
- **Accent scale**: Merino's scale for that hue, its chroma turned down to how vivid the colour is. White
  holds the same targets on steps 500 to 950.
- **Links, focus ring and marks** (`accent-text`, `ring`, `track-on`): the colour itself where every pair
  of that role passes, otherwise Merino's own step in that hue. This is decided per role and per theme.
  A near-black brand is the exception, below. The other accent roles, such as the tints, always stay on
  Merino's steps.
- **Dark theme**: a button under 2:1 against the dark card is made lighter until it reaches 2:1
  (`#1e3a5f` becomes `#2f4b71`). Where a darker hover or pressed step would fall back under 2:1, it goes
  lighter. Where no full pressed step fits, hover and pressed both take shorter ones, still apart.
- **Pale colours**, under 1.6:1 on white: the main button gets a thin inset edge in `track-on`, on light
  only.
- **Near-black** (OKLCH chroma under 0.03 and lightness under 0.35) is ink, like Default: the colour on
  the main button on light and Default's near white on dark, with Default's neutral links, focus ring and
  marks in both themes.
- **Close to Delete's red** (within 0.09 in OKLab): noted as `nearDelete` and in DESIGN.md. It never
  warns or blocks.

Default and the nine accents keep their hand-set values; the rule gives each the same label they have.

### In a browser

`@merino-ui/tokens/brand` has no Node or schema-library imports. `brandTheme` takes a named accent or a hex
colour (the `#` may be left out, as in a link) with optional `radius`, `density` and `theme`:

```ts
import { brandTheme } from "@merino-ui/tokens/brand";

const theme = brandTheme({ accent: "#2f5d50", radius: 10, density: "standard" });
```

| Field        | What it holds                                                                                   |
| ------------ | ----------------------------------------------------------------------------------------------- |
| `color`      | the picked colour; for a named accent, its light fill                                           |
| `fill`       | the main button on light                                                                        |
| `label`      | `white` or `near-black`, the button label on light                                              |
| `nearDelete` | the brand is hard to tell from Delete's red                                                     |
| `roles`      | per theme, the colours the theme changes, as CSS values                                         |
| `colors`     | per theme, every semantic colour as a hex code, alpha colours laid over the card                |
| `pairs`      | every contrast pair in both themes with its ratio, minimum and verdict                          |
| `css`        | the theme file, to import after `merino-ui.css`                                                 |
| `link`       | `/docs/theme?accent=…&radius=…&density=…&theme=dark`, defaults left out; `site` sets the origin |
| `designMd`   | a `DESIGN.md` that tells a coding agent how to use the theme                                    |

## A brand record

`@merino-ui/tokens/brand-record` holds one record of a company's brand: `name`, `color` (a hex code or
a named accent), `radius`, `density`, `font`, `heading` and, when it started from one, `look`. Like
`/brand` it has no Node or schema-library imports. Everything a company takes away comes from the record:

| Function                     | What it gives                                                   |
| ---------------------------- | --------------------------------------------------------------- |
| `brandLink`, `readBrandLink` | the readable page link and back; old theme links read too       |
| `brandPath`, `readBrandPath` | the install item's address and back                             |
| `brandItem`                  | the shadcn registry item: theme file, `DESIGN.md`, dependencies |
| `brandFiles`                 | what `brandTheme` gives, with the name and fonts in place       |

`wholeLooks` are Ledger, Studio and Field notes: each sets corners, spacing and both fonts, never the
colour.

The docs site serves the item at
`/b/<name>.<colour>.r<radius>.<spacing>.<font[+heading]>.json`:

```sh
npx shadcn@latest add https://merino-ui.com/b/halden-freight.0b5d4e.r4.standard.ibm-plex-sans.json
```

- A Next.js app takes the `.next.json` form, whose imports point at `../components`; a Vite app takes
  the plain one.
- The address has no `?` or `&`, so a terminal needs no quotes around it. In the name `-` is a space and
  `_` a hyphen; a name written small is read back with capitals, and `~` before it keeps it small.
- A broken address answers 404 with what is wrong. 404 is one of the few statuses at which the shadcn
  command shows the server's message.
- The font's `@import` is in `merino-ui-theme.css`, not in the app's stylesheet, so installing a changed
  brand with `--overwrite` replaces it. The new font package joins the app's `package.json`.
- The six fonts come from their own `@fontsource-variable` packages under the SIL Open Font License. A
  company's own font is `{ own: "<name>" }`, written `~<name>` in the address: the theme file gets an
  `@font-face` line for `public/fonts/<name>.woff2`, which the company adds itself.
- A name has at most 40 characters: letters, figures, spaces and `& ' . , + ! -`.
- No registry item depends on a brand item.

## Checks

| Command                | What it fails on                                                                                                                                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm tokens:check`    | generated CSS or `theme.schema.json` differs from the committed files (the CSS snapshot)                                                                                                                           |
| `pnpm tokens:contrast` | any text/surface pair under WCAG 2.2 AA, in both themes, for Default, and for every 5 degrees of hue both deep and bright; writes `dist/contrast-report.md` with the lowest APCA Lc per pair (reported, not gated) |
| `pnpm registry:check`  | a raw colour (hex, colour function, Tailwind palette class, named colour) in any item except the foundation and a listed artwork file                                                                              |

After changing token values run `pnpm tokens:build` and commit the regenerated files.

## Rename

The custom property prefix is one build setting (`prefix` in `generateTokensCss`); components use
`--merino-*` and the `@merino-ui` scope, so a rename is one search and replace.

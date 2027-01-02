# Component contract

Every component in `registry/components/<id>/` follows this contract. It is enforced, not advised:
`pnpm registry:check` fails with the item and the rule when something is missing, and CI runs it on
every pull request. Blocks and screens follow it with the changes described in [Blocks and screens](#blocks-and-screens); templates get their own contract when the first one ships.

## The rules

| Rule             | What it means                                                                                                                                                                                                                                                                                                                                                                                                     |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Behaviour        | Interactive behaviour comes from a [Base UI](https://base-ui.com) primitive. Focus, keyboard and ARIA are never re-implemented by hand. (Checked: an interactive item imports `@base-ui/react`.)                                                                                                                                                                                                                  |
| Names            | `variant` for visual weight, `size` (`sm`, `md`, `lg`, see `ControlSize` in `@merino-ui/core`) for the control height tokens, `tone` for status colour. State is `checked`/`defaultChecked`/`onCheckedChange`, `value`/`defaultValue`/`onValueChange`, `open`/`defaultOpen`/`onOpenChange`.                                                                                                                       |
| ref as a prop    | React 19: `ref` is a plain prop that points at the root element (the element that carries `data-slot`). `forwardRef` fails the check. An inner element gets its own `…Ref` prop, such as `inputRef`.                                                                                                                                                                                                              |
| className, style | `className?: string` merges last through `cn(...)`, so a Tailwind utility from the caller wins over the default. `style` lands on the root. Other attributes go to the element a person interacts with.                                                                                                                                                                                                           |
| Hooks            | Every element carries `data-slot="<item>"` or `"<item>-<part>"`. Items that own a state expose `data-state` (button `loading`/`idle`, text field `invalid`/`default`, toast `open`/`closed`); Base UI parts keep their own `data-open`, `data-closed`, `data-checked`, `data-disabled` and `data-starting-style`. Sizes and variants are `data-size`, `data-variant`.                                             |
| Controlled use   | Every stateful item works controlled (`value` plus `onValueChange`, or the matching `checked` or `open` pair) and uncontrolled (`defaultValue`). A controlled item stays on the parent's value until the parent changes it.                                                                                                                                                                                       |
| Composition      | A part that renders one element accepts `render` (an element or a function), merges its props and hooks onto it, and keeps `data-slot`. A dialog's popup is the exception: it must stay a dialog.                                                                                                                                                                                                                 |
| Tokens only      | Styling takes colour, radius, height, shadow and type from the foundation: token utilities (`bg-surface`, `rounded-button`) or hooks (`bg-(--merino-button-primary-bg)`), so themes, dark mode and accents apply with no code change. Raw colours are reserved for [colour data](#colour-data) and [third-party artwork](#artwork-of-others).                                                                     |
| Edges            | A control or surface without an outline still has `border border-(--merino-control-edge)`, or `border-transparent` where more contrast must not outline it. Forced colours paint it; `prefers-contrast: more` turns it on. Only a checkbox and a radio, also in a choice card, draw `border-border-control`, a field `border-(--merino-field-border)` and a card its own line; what floats has `shadow-ui-float`. |
| Motion           | Durations, easings, distances and scales come from the motion tokens (`duration-(--merino-dur-fast)`, `scale-(--merino-press-scale)`, `[transition:translate_var(--merino-spring-toggle)]`). The tokens carry the reduced-motion branch. A raw value fails the check; JS motion must use `usePrefersReducedMotion`; the manifest `motion` text names the reduced behaviour.                                       |
| Copy             | Sentence case everywhere: "Save changes", "Delete project". Labels are verbs or nouns, never "Click here". A reviewer checks this; it cannot be linted.                                                                                                                                                                                                                                                           |
| Words            | Every word an item shows or says by itself, also one only a screen reader hears, is a prop with the English word as its default. (Checked: `registry:check` names each fixed word; see [Words](#words).)                                                                                                                                                                                                          |
| Accessibility    | The WAI-ARIA Authoring Practices pattern for the role: switch, dialog (modal), button, status and alert regions. A control has an accessible name; touch targets reach 44 px (`pointer-coarse:`), except in width a day of Calendar where seven do not fit; focus shows on `:focus-visible` through the foundation's `[data-slot]` rule.                                                                          |
| Shortcuts        | Every shortcut a person reads is drawn by Kbd, or by the part that uses it (the `shortcut` of a button or a menu item, `TooltipShortcut`), and is written `Mod K`: Mod is ⌘ on a Mac and Ctrl elsewhere, and `Ctrl` is the Control key on both. `aria-keyshortcuts` comes from `ariaKeyShortcuts` in `@merino-ui/core`.                                                                                           |
| Portals          | Overlays render in `<body>`, outside a themed subtree. They take a `container` prop so a subtree theme reaches them; an item built from one takes it too and hands it on. Theme switches on `<html>` always do. The element a popup mounts in its portal has `ref={takeOpenerSurface}`, so it takes its opener's surface (docs/tokens.md, Glass).                                                                 |
| Self-contained   | An item imports only its own files, `@merino-ui/core` and its declared packages. `@merino-ui/core` is the workspace name of the `merino-ui-core` item; list `merino-ui-core` in `registryDependencies` and the registry build rewrites the import to a relative path (see `docs/registry.md`).                                                                                                                    |

## Definition of done

A component is done when its folder holds `checklist.json` and every entry points at real evidence:

| Entry           | Evidence                                                                                                                                            | Where it runs                      |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `contract`      | `describeContract(...)` in `<id>.test.tsx`: ref, data-slot, className and style merge, render prop                                                  | Vitest, `pnpm test`                |
| `interaction`   | `describe("interaction")`: Testing Library and user-event, controlled and uncontrolled                                                              | Vitest                             |
| `keyboard`      | `describe("keyboard")`: the keys from the manifest, focus order, disabled skipped                                                                   | Vitest                             |
| `axe`           | `describe("axe")`: axe-core on every state, plus a case proving the check can fail                                                                  | Vitest                             |
| `keyboardPath`  | `export const keyboardPath` in `<id>.demo.tsx`: a key sequence walked in Chromium                                                                   | Playwright, `e2e/keyboard.spec.ts` |
| `themeOverride` | `export const themeProbe`: a hook and property; both themes and a hook override move it; every accent moves it only when the probe is accent-driven | Playwright, `e2e/theme.spec.ts`    |
| `visual`        | `export function Demo` renders the item; seven baselines exist for it                                                                               | Playwright, `e2e/visual.spec.ts`   |

The baselines per component, under `apps/playground/e2e/__snapshots__/<id>/`: `light-360`, `light-768`,
`light-1280`, `dark-360`, `dark-768`, `dark-1280` and `reduced-light-1280`. Overlays are captured open.
A picture matches only when no pixel shifts by more than two of 255 grey levels, apart from the soft
edge pixels Playwright leaves out, so a new shade of a colour fails even on a small label. When a
picture fails, open the actual and the diff picture in `apps/playground/e2e/__results__/`. Fix the
item if the change was not meant; otherwise retake the picture. Do not raise the limits in
`playwright.config.ts` to pass.

Other gates that run for every component without an entry: axe with colour contrast in Chromium for
both themes, Default and all nine accents (`e2e/a11y.spec.ts`), the reduced-motion specs (`e2e/motion.spec.ts`),
and the playground sweep (`e2e/playground.spec.ts`).

A transition names the property the class sets: `scale-*` sets `scale` and `translate-*` sets `translate`, so a
transition on `transform` leaves both to jump. Two sets of specs read what the browser moves, with full and
reduced motion: `e2e/press-motion.spec.ts` presses each item that shrinks under a press, and
`e2e/overlay-motion.spec.ts` and `e2e/overlay-motion-pro.spec.ts` open and close every overlay that enters
with one of those utilities. Give a new item its row there.

A rolling digit is a box, and a browser orders boxes by the direction of the page, so on a right-to-left page a
row of them reads backwards. Draw such a figure through `FigureText` from `@merino-ui/core`, which keeps the order
its text has, currency and units included. A plain count may set `dir="ltr"` on its row instead.

The ten numerals of a rolling digit lie in one place (`grid`, with every row at `[grid-area:1/1]`) and each moves
itself to its place with a transform, such as `translateY(3em)` for the 3. The strip's `translateY(-3em)` then
cancels out at rest. Do not stack them by layout: a browser rounds the place of each row to a whole pixel before it
adds the strip's shift, so where that shift is not whole, as with most line heights, browser zoom and scaled
screens, a digit stands a pixel off its line. Line the row up with the text beside it by its baseline, not its
centre: two boxes of different heights, centred, stand a fraction of a pixel apart and can round to different pixels.

`e2e/rolling-digits.spec.ts` and `e2e/rolling-digits-pro.spec.ts` read the drawn order in both directions, and
whether the digits stay on one line wherever the page puts them. Give a new item its row there.

A line an item writes itself is English until the app translates it (see [Words](#words)). On a right-to-left page a
digit that opens such a line and a full stop that closes it move to the other end. Put the line in a `<span>` with
the `dir` that `lineDirection` from `@merino-ui/core` gives: a `<bdi>` goes by the first letter, and would turn a
Hebrew or Arabic line that opens with a unit or a product's name. Where the line holds a name somebody typed, which
may be in any script, ask `lineDirection` about the line without that name, as File dropzone does with the reason it
refused a file. A `dir` on the line's own block would move the line. Where a caller may pass any element, such as
`empty` in Activity feed, put only the item's own words in a `<bdi>`: around a caller's block it would turn that
block's layout too.
`e2e/right-to-left-lines.spec.ts` and `e2e/right-to-left-lines-pro.spec.ts` read the drawn order. Give a new
item's line its row there. A line its demo never shows gets a check in the item's own test instead, with
`keepsItsOrder` from `registry/contract/line-direction.ts`.

Base UI takes a direction only from its DirectionProvider and never looks at the page's `dir`, so on a page that
only sets `dir="rtl"` a drag or an arrow key goes the wrong way. An item whose Base UI part turns round with the
page wraps that part in a DirectionProvider of its own with the direction `useElementDirection` from
`@merino-ui/core` reads, as Slider does, and gives the hook the caller's ref when the element already has one. A
popup reads its own element, as Dropdown menu does: it is mounted elsewhere on the page, where the direction can
differ. A plot, as in Line chart, keeps running from left to right and sets both to `ltr`; Activity heatmap is a
calendar, so its weeks turn round with the page as Calendar's days do. Code field sets both to `ltr` too, since a
code reads from left to right in Arabic and Hebrew as well, and takes `dir` for a code in their letters.
`e2e/right-to-left.spec.ts` and `e2e/right-to-left-pro.spec.ts` drag such items and press their arrow keys. Give a
new item its row there.

An item never uses Tailwind's `rtl:`. It also matches a left-to-right part of a right-to-left page and, in a build for
older browsers, any page in Hebrew or Arabic, so there a drawing turns round while its layout does not: the handles of
Span slider stood off the page. Match the `dir` attribute instead with `[[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:`, as
Switch and Pagination do. One nesting it cannot tell: a right-to-left part inside a left-to-right part of a
right-to-left page is not turned. `e2e/turned-drawings.spec.ts` and `e2e/turned-drawings-pro.spec.ts` read which way a
drawing is turned on each of these pages; give a new drawing its row there. `e2e/visual.spec.ts` also compares every
item whose files name a direction, set in a left-to-right part of a Hebrew page, with its left-to-right baselines.

`translate` and a pointer count from the left on every page, and a scroller on a right-to-left page scrolls below 0.
There a part that crosses its item, as Switch's thumb does, or comes in from a side, as Drawer's panel does, needs the
opposite distance, and a swipe that puts it away the opposite direction. A recipe's stylesheet multiplies the distance
by a custom property that `[dir="rtl"]` and `[dir="ltr"]` set, as Step forward and back does. The two right-to-left
specs and `e2e/drawer.spec.ts` measure these.

An arrow that points on, back or at a side turns round on a right-to-left page, as in Command menu. One that also turns
when something opens, as in Collapsible, takes a rotation: a mirrored one would point up once open. Where the item keeps
its order on every page, as the wall of Draggable gallery does, its Previous and Next keep theirs, in a `dir="ltr"` of
their own. Give a new arrow its row in the turned-drawings specs, or, where more than its way has to be right, its test
in the right-to-left specs, where `pointsTo` reads the way it points as drawn.

Base UI's combobox input answers Home and End itself, and on a right-to-left page it loses the caret or swaps the
two keys. Give the input's `onKeyDown` to `moveCaretToEdge` from `@merino-ui/core`, as Combobox, Multi-select and
Time field do.

A panel that leaves by a share of its own size, such as Drawer, resets that distance itself with reduced motion:
no token holds it, and a 0 ms slide would take the panel away before it fades. The overlay specs also check that
a closing overlay keeps its place with reduced motion.

The manifest's docs fields are required by its schema. The contract adds: `props` documents `className`
and `ref`; an interactive item documents its `keyboard`; `motion` names the reduced-motion behaviour;
`registryDependencies` lists `merino-ui-foundation`; `examples` lists two to six examples, each a real
need in the item's own words with its `<name>.example.tsx` file, shown on the item page under Examples.
An example may use any item (a free one only free items). It is never installed, so those items stay out of
`registryDependencies`, which lists only what the item's own files import; the page names them beside the example, and
those of the usage file under Usage.
Seven fails the schema and `registry:check`.

People open the demos and examples on a phone and copy their code. A button or field one of them draws itself,
instead of using the Button or Text field item, takes `pointer-coarse:min-h-(--merino-hit-min)`, and one with only an
icon `pointer-coarse:size-(--merino-hit-min)`. `e2e/example-touch-targets.spec.ts` finds such views by their source,
opens each on a touch screen, presses its buttons and measures every control it draws.

A link that stands on its own, in an item, a demo or an example, takes 44 px on touch too. Where the text beside it
may move, as in a list of links, make the link that high. Where it may not, let the target reach past the line:
`pointer-coarse:relative pointer-coarse:after:absolute pointer-coarse:after:inset-x-0` and
`pointer-coarse:after:inset-y-[min(0px,(100%_-_var(--merino-hit-min))/2)]`, with `pointer-coarse:inline-block` on a
link inside a plain block. Then keep 44 px between two such links above each other, and mind a parent that cuts off
what stands out of it, as List item's title does. A link inside a sentence stays as high as its line.
`e2e/link-touch-targets.spec.ts` measures the links of every view that can show one, those in a menu, a drawer or a
folded answer too. The documentation site's `preview.spec.ts` does so for the parts with a play file.

A skipped, `.only` or `.todo` test in a checklist file fails the check.

## Words

An app in another language sets every word an item writes itself. One or two words get a prop each, such as
`closeLabel` on Dialog. More go in `labels`, a `Partial` of the item's exported labels type laid over the English
ones, where a line with a name or a number in it is a function: `removeFile: (name) => ...`. The key names that Kbd
draws come from `keyNames` on `UiProvider`. The names of months and days, and the "and" in a list, follow a `locale` prop.

An item built from others hands their words on from its own props, since an app cannot reach them there. Its labels
type extends theirs, as Date picker's does Calendar's, or it takes their `labels` under a name of its own.

`registry:check` follows each string in an item's files to where it ends. It names a word a person sees or hears that
no prop sets, a default the manifest's `props` leaves out, a date or a list that is always written in English, and an
item inside another whose words are not handed on.
What only a developer reads, such as an error in the console, stays English. So do the names in a file the manifest
lists under `sampleData`: an invented town or person for demos and tests.

## Settings

A component's item page shows one part, centred, and a settings panel that changes it. Two things make
that, both in the item folder:

- `settings` in `manifest.json`, one entry per control in the panel's order: the `prop` it sets, a plain
  `label`, and only what the prop's row in `props` cannot say: `part` (the part that takes it, such as
  DialogContent), `start`, the `range` of a number and its `step` where that is not 1, plainer `names` for
  options, `on` (a switch over a text prop), `when` (the row shows only while another setting holds) and
  `code: false` for playback state such as open. A control over several props names them in `madeOf` and
  types its own `options`. The options and the default come from the prop, so they are written once. The
  control follows from them: looks for `variant`, colour dots for `tone` and `laurelTone`, a side picker for
  sides, segments for up to four choices, a select for more, a switch for a boolean and a stepper for a
  number.
- `<id>.play.tsx`, which exports `Play({ values, onChange })` and draws the part from the values.
  `onChange` reports a change the part made itself, such as a dialog closing. It may also export
  `Sample({ prop, value })`, how the panel draws a look or a choice of a composite control, and, on a
  Free item, `snippet(values)`, what the code line needs beyond the settings: the content, the props a
  composite control stands for, fixed props (`partProps` for those of a part inside), the element's name
  where it is not the item's, or the whole line for an item used by a call. A setting whose `part` is
  that element is written on it. An element given no content is written as one tag, such as
  `<Meter value={60} />`, so a component that takes content names it, `"…"` where the content is the
  reader's own. A part that throws or loses its role outside another part names that one in `within`,
  such as `{ NavigationMenuContent: "NavigationMenuItem" }`, so the line renders as pasted.
  `apps/docs/test/nested-lines.test.tsx` renders every line that writes one part inside another. The
  line compiles as pasted, so the snippet names every prop the component or that part requires: a short
  value as the preview has it, a name such as `options={options}` for the reader's own data or handler.
  Name a control that has no required label too, since without one a screen reader announces nothing.
  `apps/docs/test/pasted-lines.test.ts` typechecks every line; a name it does not know yet goes in its
  list.

A part that does not fit the 300 px frame of a phone, such as a chart in a card, names the height it
needs in `phoneHeight` in `manifest.json`. A prop with no default is always written in the code line,
except a number given no `start`, which stands at the bottom of its range for none.

A play file is never shipped: it is not listed in `files`, so it reaches no registry output, and a Pro
one carries the licence header and stays out of the Free export with its folder. `registry:check` refuses
a setting whose prop or option does not exist, and settings without a play file. A component without
settings and without a play file keeps its demo as its preview; a play file without settings, for a
part with nothing to set, is drawn centred with no panel. `<id>.demo.tsx` stays what Studio and the
specs read.

## Artwork of others

An item that shows other companies' marks, such as a sign-in button, follows their published rules
before the theme: they set the colours, the words and how a mark may be used. Its marks and colours lie
as data in one `.ts` file, such as `social-button-artwork.ts`. The manifest's `artwork` names that file
and lists each owner with a link to its rules and the ones that shaped the item; the item page prints
them under Artwork rules. Take a mark from its owner's own files where the terms allow it, never
redraw or recolour it, and offer only the looks the rules allow.

## Colour data

When the colour is the value being shown or edited, render that value rather than a theme token. A
colour picker uses it for the hue spectrum, the colour area, swatches and contrast references. Check
user input before applying it as a colour. Keep the surrounding controls, surfaces, borders, labels
and focus rings on tokens.

In a shipped `.ts` or `.tsx` file, put `/* merino-colour-data */` directly before the colour literal
in a `const` initializer or a direct element of its array. Mark each value separately. The check
accepts standalone hex colours (including alpha) and numeric `rgb()`, `rgba()`, `hsl()` and `hsla()`
values, including templates that interpolate channels. Build gradients from those values rather than
marking a whole gradient. Name a constant for its role, such as `contrastReference`: the check reads
`backgroundColor: white` as a named colour even when `white` is a constant. The marker does not exempt
an inline style, a Tailwind class or the rest of its line or file. Use it only for colour data, not to
move styling into a constant.

```tsx
const presets = [/* merino-colour-data */ "#386cb0cc"];

function hueColour(hue: number) {
  const colour = /* merino-colour-data */ `hsl(${hue} 100% 50%)`;
  return colour;
}
```

## Adding a component

1. Copy the closest reference component: `button` for an element, `dialog` for an overlay,
   `text-field` for a form control, `toast` for a provider.
2. Fill `manifest.json` and write `<id>.tsx`, `<id>.test.tsx`, `<id>.demo.tsx`, `<id>.cover.tsx` (the
   scene its tile on the docs overview shows), `<id>.play.tsx` and `checklist.json`; the manifest's
   `settings` and the play file are the panel on its item page. A component, block or screen also
   names `buildsFor`, the products under What are you building? on All components it is made for:
   `ai-product`, `online-shop`, `admin-panel`, `team-planner`, `marketing-site`, or `[]` for a
   general part.
3. `pnpm --filter @merino-ui/playground e2e:update` writes the baselines; look at every picture before committing them.
4. `pnpm verify`, then `pnpm e2e`.

The playground (`pnpm playground`) is Studio: an item list with a filter on the left, a canvas with a
dot grid in the middle (Desktop or a 390 px Phone frame, which scrolls without drawing a scrollbar,
and an "Every accent" view for one item), and a panel on the right for theme, accent, radius 0 to 24,
density and motion. "Your theme" lists the foundation's switches (`data-theme`, `data-accent`,
`data-radius`, `data-density`, `data-motion`) and "Copy theme" copies the `<html>` tag that sets the non-default ones. The start page ("All items") renders
every demo. URL:
`?item=button&theme=dark&accent=rose&radius=0&density=comfortable&motion=reduced&width=phone&open=1&bare=1`.
`bare=1` hides the Studio chrome so a baseline holds only the item. `cover=1` shows the item's cover alone,
and `example=icon-only` shows `icon-only.example.tsx` instead of the demo, or `icon-only.fixture.tsx`,
a scene only a browser test needs.

## Blocks and screens

A block (`registry/blocks/<id>/`) is a section built from components, such as a pricing table or a
sign-in form. A screen (`registry/screens/<id>/`) is a whole page layout, such as a settings page.
Both use the same folder, checklist, seven baselines and test layers as a component, so every rule
above applies, with these differences:

| Rule        | What it means for a block or screen                                                                                                                                                                                                                                                                                         |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Composition | It is built from registry components and lists at least one in `registryDependencies`; a screen may list blocks instead, since they are built from components. It imports them with `../../components/<id>/<id>`; the registry build rewrites the import to the installed path. `registry:check` fails when none is listed. |
| Behaviour   | Focus, keyboard and ARIA come from the components it composes, so the Base UI import rule is not checked. The tests still walk the keyboard paths and run axe on the composed result.                                                                                                                                       |
| Content     | The demo uses realistic content (names, amounts, dates), never "Lorem ipsum" or "Item 1". Text a person edits is a prop, so the manifest `props` lists each slot and its default.                                                                                                                                           |
| Layout      | A block fills the width of its container and a screen the width of its page; neither sets a fixed width. The 360, 768 and 1280 baselines show how it reflows.                                                                                                                                                               |
| Root        | The root carries `data-slot`, takes `className`, `style`, `ref` and `render` like a component, and parts of it get `data-slot="<id>-<part>"`.                                                                                                                                                                               |
| Examples    | Two to four examples, not six: a block or screen is already a whole composition, so its variants are fewer. Five fails the schema and `registry:check`.                                                                                                                                                                     |

The playground reads `registry/{components,blocks,screens}/*/*.demo.tsx`, so a block or screen
appears in the gallery, the toolbar and every Playwright suite like a component.

## Motion recipes

A motion recipe (`registry/motion/<id>/`, manifest `"kind": "motion"`) is a stylesheet, and a small
hook or component where it needs one, that moves content on the foundation's motion tokens. It installs
into `components/merino-ui/motion/` (every file lists that `target`) as `registry:ui`. The folder holds
`manifest.json`, `<id>.css`, `<id>.demo.tsx`, `<id>.cover.tsx`, `<id>.test.tsx`, `checklist.json`, `usage.tsx` and two to
four examples; the manifest carries every AI guidance field, plus `examples` and `related`. The rules
`registry:check` enforces:

| Rule            | What it means for a recipe                                                                                                                                                                                        |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tokens only     | Every duration, delay and easing is a `--merino-*` token or a `calc()` of one. A raw time (`200ms`), `cubic-bezier()` or `steps()` fails the check, in CSS and in the hook or component.                          |
| Properties      | Only `opacity`, `transform` (and its `translate`, `scale`, `rotate` forms) and `filter` may animate. `fold-open` and `list-enter-leave` may also animate height (as `grid-template-rows`) and say so in `motion`. |
| Reduced motion  | The CSS has an `@media (prefers-reduced-motion: reduce)` branch and a `[data-motion="reduced"]` branch; the manifest `motion` text describes them. Reduced keeps a fade at most.                                  |
| No loop on load | An `infinite` animation is allowed only on a selector that names a busy state (`aria-busy`), never as a state a page loads in.                                                                                    |
| Checklist       | `checklist.json` points at a `describe("behavior")` and a `describe("reduced motion")` in `<id>.test.tsx` and at an exported `Demo`. A recipe has no visual baselines; its evidence is the motion spec.           |
| `usedBy`        | Optional list of item ids whose own motion follows the recipe. `registry:check` fails an id that is not an item, the recipe itself, or another recipe. It is a link, never a dependency.                          |
| Tier            | Free recipes carry no Pro header and never depend on a Pro item; a Pro recipe starts every file with the Pro header like any Pro item.                                                                            |

A recipe whose motion a hook writes frame by frame, as `drag-glide` does, has nothing for that spec to read
and brings a browser spec of its own.

`apps/playground/e2e/motion.spec.ts` triggers each recipe in the playground and reads the animations and
transitions the browser applies, with full motion, with the system setting and with `data-motion="reduced"`.
`apps/playground/e2e/motion-pro.spec.ts` does the same for the eight Pro choreography recipes
(`dashboard-cascade`, `sidebar-fold`, `command-morph`, `range-sweep`, `drag-to-dismiss`, `drag-reorder`,
`card-to-detail`, `save-flow`). They choreograph Pro blocks and screens, so each lists those items in
`usedBy` and in `registryDependencies`; the properties the block already transitions itself (the sidebar's
width, a calendar day's colours) are not the recipe's. An item that itself installs a recipe appears in that
recipe's `usedBy` only, since listing it back would be a dependency cycle: `sortable-list` under `drag-reorder`,
`unsaved-changes-bar` under `save-flow`.

Keep a Free recipe's demo at most 240 px tall, at rest and as it plays: the documentation site's gallery
shows it at its own size in a tile that neither shrinks nor scrolls it, and its browser test fails a demo
that is cut off. A Pro recipe's tile shows its still.

A recipe whose rules start at an item's own `data-slot`, as `command-morph` does, moves every such item on the
page. The playground's bundle holds every recipe, so `apps/playground/vite.config.ts` leaves such a stylesheet
out and the playground adds it on that recipe's own page only. Among "All items" its demo opens without the
recipe's motion.

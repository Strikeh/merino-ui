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

Components read layers 2 and 3 for styling. Raw colours in item files fail `pnpm registry:check`
except for [colour data](contract.md#colour-data) and [third-party artwork](contract.md#artwork-of-others).

## The soft style

Soft fills stand where outlines stood, and one raised piece shows what is chosen or can be pressed.

| Token                   | Light             | Dark           | For                                                           |
| ----------------------- | ----------------- | -------------- | ------------------------------------------------------------- |
| `--merino-fill`         | a cool ink at 5 % | white at 7 %   | a bar of tabs or toggles, a choice card, a disabled field     |
| `--merino-fill-hover`   | the ink at 8 %    | white at 12 %  | the same under a pointer, the Soft button, a switch off       |
| `--merino-stage`        | the ink at 5 %    | white at 3.5 % | the bed a sample lies on                                      |
| `--merino-piece`        | neutral 0         | neutral 800    | the raised piece: chosen segment, Secondary button, key label |
| `--merino-sheet`        | neutral 0         | neutral 900    | what floats: a list, a calendar, a floating toolbar           |
| `--merino-hairline`     | the ink at 9 %    | white at 9 %   | dividers and a card's line                                    |
| `--merino-shadow-lift`  |                   |                | under a piece                                                 |
| `--merino-shadow-float` |                   |                | under a sheet, a dialog or a toast                            |

- A field or a select trigger is a `--merino-surface` box with one even 1 px line all round,
  `--merino-field-border`. At rest the line is quiet and under 3:1, so every field keeps a visible label. It
  takes `--merino-border-control`, which holds 3:1, under the pointer, while its list is open and under
  `prefers-contrast: more`. Focus gives it the ring colour and a ring, an error the danger colour, and a
  disabled field is a soft fill without a line.
  The token fills `border-color`, so a look can name its sides apart: Field notes gives the bottom one a
  firmer line. A part therefore only uses it as `border-(--merino-field-border)`.
  Code editor has the same line on Code block's `--merino-fill`, so code looks the same whether it can be edited
  or not.
- A checkbox and a radio button keep a full edge. A switch that is off is a small dot that grows when it
  turns on.
- A card on the page keeps one very faint line, `--merino-hairline`. Besides a field, nothing else draws a box of
  its own.
- A menu, popover, dialog, drawer and toast float with `--merino-shadow-float` and no outline.
- A table, a divided accordion and a list have no box and no grey header: hairlines between their rows are
  enough.
- Code and a box inside a card sit on `--merino-fill`, with no line and no line under a header.
- Corners come from one base, 10 px. An inner corner is the outer one less the space between them, never
  under 2 px: `--merino-radius-piece` is the base less 3 px, for a piece inside a bar.
- A control, menu, dialog, table or code block without an outline still has a 1 px border in
  `--merino-control-edge`, which is transparent. Windows high contrast mode paints it, so none loses its
  shape there.
- That mode also paints fills over, so whatever is chosen takes the system's `Highlight` colour: a pressed
  toggle, the open tab, a picked day or page. On a filled one the focus outline moves inside, in
  `HighlightText`. A highlighted option in a list, the current page of a sidebar and a chosen row take a
  `Highlight` outline or lines, and the filled part of a progress bar or meter is `Highlight`.
- Under `prefers-contrast: more`, `--merino-control-edge` and `--merino-hairline` take
  `--merino-border-control`, and full outlines return.

## Code colours

`--merino-code-keyword`, `-name`, `-string` and `-number` colour code that Code editor reads; comments and
punctuation take `--merino-fg-muted`. Each holds 4.5:1 on a fill and an error tint, in light and dark. A keyword also gets a
thin text stroke, so it stands out without a heavier weight that would move the letters after it.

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
  Meter, Back to top, Tabs, Spinner, the light of Beam, the loading icon in Toast, the dots of Timeline, Tag and Indicator, the
  current step's ring and the line after a done step in Steps, the drag line of Resizable panels, the chosen
  card's border in Choice cards, the bar beside a highlighted line in Code block, and the stars of Rating stars
  and the laurels of Rating badge in the accent tone. In the Pro set: Sparkline,
  the unread dot in Notification center and Inbox screen, the ring around a step's element in Guided tour, the
  border of the row that is dragged in Sortable list, the current step's mark in Onboarding checklist, the drag
  line of Data table, the border of File dropzone under a dragged file, the highlighted plan's border in Pricing
  table, the check on the chosen leaf of Fan deck and beside its place, the held frame, the key arrows and the ring beside a spot in Loupe, the links without a day to spare in Schedule, the line of Voice line while it listens or speaks and the arc on its ring while it thinks, the line, the points and the bar beside changed lines in Code steps, in Span slider the bars inside the range and the outline of the grip that is held, in Seesaw the plank, its pins, the chosen tick and the edge of a held number, in Pivot table the lines in the cells, the outline round the chosen cell and round the place a chip would land on, and the line that shows where it goes, in Month planner a band without a title, the line at the time it is now, the line under the chosen date and the outline where a held event would land, in Import bench the line of the column in hand, the ring on the field it would go to, the bar beside a row to fix and the outline of the cell being fixed, in Peg board the pegs, the links between them, the half discs of a group and the rivets of holes that are locked on, in Delivery route the line behind the pointer, the pointer and the marks at the stops that are done, in Signature seal the seal and the check beside Signed, in Sleep goal the night on the dial, in Planner screen the line under the person who is chosen, the border of the job in hand, the room it takes of a day and the line of a last day it is past, in Sign screen the marks at the page's edge that are next or done, the line to the next one, the stretch of the page in view, the border of the place being filled in, the seal, and the marks of the people who signed, in Roles screen the light over the chosen role's column, the bar beside that role, the rings round what a role gains and round the part a row stands for, and the plus on what is gained, in Report screen the money that stays, the stream and the bar of the line that is lit and the bars on the year, in Order screen the arrows of the grip, the dots of the moments behind it and the mark of the event that shows, in Fair hour the frame with the hours in it, the open mark of a turn and the mark over the hour it suggests, in Quiet hours the line while it is quiet, the marks that wait or come through and the bar that moves the hours, in Request trace the bars that hold the answer up, the line that joins them, their grips and the mark at the answer, in Two readings the line through what both say and what was chosen, and the mark at each choice, in In mind the lines that fix a held layer to the wall and the line to what goes next while the box is full, in Second knock the try that delivers, the line of a message that arrives by itself and the bars of messages taken together, in Split payment the outline of a part drawn as a line and the line between two parts that is near or held, in Ways in the lines and the marks of the ways that are left when something is lost, in One bell the bells, the lines back to their first alarms, the alarms of the bell under the pointer, the wait so far and the edge of the held piece, in Taps the streams, the covered days where they carry no number and the mark of a covered day in the key, in Last day the tint of the days to read and the edge of a handle that is near or held, in Footing the lines that are shown with the marks at both ends, the border of a source they lead to, the line under a sentence on one source and under a new one, and the caret, in Elbow room the marks of what is done alone, the two sides of the room, the grip at their corner and the ring round the case that is open, in Shop screen the edge and the arrows of the shelf's label and the measuring line under it while the shelf is held, in Red pen the line under a step that is new and the caret, in Cut in the bars and the dots of the two voices, the line where somebody broke in, the line that is pulled with the edge of its knob, and the border of the break it stands behind, in Take back the line down what stays, the marks of its steps and the edge of the held grip, and in Data flow the bars on their way out, the reading line and the route of a followed record.
  The sweep holds this colour on the page, cards, popups and toasts, not on an accent tint
  (`--merino-accent-subtle`), where a bright accent falls under 3:1 on light. A mark with the tint on every side
  keeps the colour of the card or page around it, as the gap around the unread dots, the rim around a bar in
  a pressed row of Request trace and the rim round a mark in the room of Elbow room do; a border at the edge of
  a tint meets that colour already.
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
| `data-surface`     | `solid`, `glass` (see Glass below)                                                                                                               | `solid`                          |
| `data-glass`       | `clear`, `balanced`, `dense`: the strength of the glass                                                                                          | `balanced`                       |

Two variables carry the theme down to a `data-accent`: `--merino-on-light` and `--merino-on-dark`. The one for
the theme an element is in is `initial` and the other is empty, so `var(--merino-on-light, X)
var(--merino-on-dark, Y)` is X in a light part of the page and Y in a dark one. They are internal; set
`data-theme`, never these.

A custom accent hue (0-359) goes in a theme file, below. `data-motion-feel` retunes the three durations, the four springs and every opening and closing value for everything under it: crisp is faster with critically damped springs, lively is slower with about 4 % overshoot. Reduced motion always wins over the feel, wherever either attribute sits. A theme file's `motionFeel` sets the default feel.
The stylesheet's `--merino-on-full-motion`, `--merino-on-reduced-motion` and `--merino-feel-*` variables are
internal; set `data-motion` and `data-motion-feel`, never these.

Other tokens: type scale (`--merino-text-xs` to `--merino-text-4xl`, three font stacks, see Typeface below), depth (`--merino-shadow-xs` to `-lg`, `-lift` and `-float`, `--merino-highlight`, `--merino-focus-ring`), motion
(`--merino-dur-*`, `--merino-ease-*`, `--merino-spring-*` as a duration plus a sampled `linear()` easing,
`--merino-press-scale`, `--merino-enter-*`, `--merino-exit-*`) and `--merino-hit-min` (44 px touch target).

Opening and closing have a value for each kind of motion, `--merino-open-<kind>` and
`--merino-close-<kind>`, a duration with its easing. Only the folds take theirs so far; menus, dialogs and
drawers still move on the durations and springs. These are the Calm times; Crisp takes 0.65 of each and
Lively 1.15, with a little overshoot on `grow` and `rise` only. `fold` is also split into
`--merino-open-fold-time`, `-ease` and their `close` pairs, for a time that is scaled.

| Kind    | Opens  | Closes | For                                                          |
| ------- | ------ | ------ | ------------------------------------------------------------ |
| `fold`  | 360 ms | 240 ms | A region that unfolds in the page: accordion, tree, details  |
| `grow`  | 240 ms | 140 ms | A surface that grows from what opened it: menus and popovers |
| `rise`  | 320 ms | 200 ms | A surface that comes up: dialogs                             |
| `slide` | 400 ms | 260 ms | A panel from an edge: drawers and sheets                     |
| `swap`  | 200 ms | 200 ms | Content that takes another's place                           |

The shared fold (`foldRows`, `foldContent`, `foldTurn` and `useFold` in `@merino-ui/core`) takes these: a
panel over 96 px takes longer, up to 1.4 times at 480 px, its content fades in over `--merino-fold-fade` of the
time after `--merino-fold-delay` and moves down `--merino-fold-shift`, and with reduced motion the height is
there at once while the content fades in over 120 ms. A theme file with a `motionFeel` writes these values too.

With reduced motion there is no scale, translate or overshoot; enter and exit are short fades,
springs have a duration of 0, and press keeps only its colour change. Springs for Motion
(`motion.dev`) are exported from `@merino-ui/tokens` as `springs` (`{ stiffness, damping, mass }`).

## Glass

`data-surface="glass"` turns the panels under it to glass: cards, list boxes, screens, the tables and boards
blocks draw, and every menu, popover, dialog, drawer, toast and tooltip. Nothing is copied or restyled, and
`data-surface="solid"` on a part inside turns that part back. Glass needs something behind it, such as a
picture: the free Backdrop part is a picture with a glass panel on it. Mark a panel of your own with
`data-pane`, or `data-pane="float"` when it floats over the page. Card, the floating toolbar and the popups do so
themselves, so a part you build on them is glass too. A layer of your own that lies over content, such as one week of a
calendar over the next or a strip that rises over a board, takes `data-cover` and is drawn opaque; so
does a mark or grip that hides a line running under it. Words written on an ink fill (`bg-fg`) take
`text-(--merino-on-ink,var(--merino-surface))`, since glass makes the surface see-through. A sheet of its own
opaque colour takes `data-surface="solid"`. A row that is being dragged with drag reorder is covered without it.

A pane blurs what is behind it by 26 px, evens out its contrast, saturation and brightness and lays a tint
over it, with a thin light hem and a very fine grain. `data-glass` sets how much comes through: `clear`,
`balanced` (the default) or `dense`. It reads the closest element that sets it.

Rules the stylesheet keeps:

- One blur per panel. A panel inside a panel only tints (on dark it tints darker), and rows never blur. A
  part's own blur over its own picture, such as the one under words on a photo, stays as on solid, and the
  panel holding it is then opaque instead of blurring.
- Pinned cells and bars are opaque, and so is a panel inside a panel that has a theme declared for
  it, so dark words never lie on light glass or the reverse. A card you can press keeps its hover and pressed
  colours and its lift, and arrows are painted as their popup.
- Text and lines take their own steps on glass so that text keeps 4.5:1 and marks 3:1 over any picture, in
  light and dark, at every strength and for every accent. `pnpm tokens:contrast` bounds the ground over every
  picture colour.
  Quiet text never stands on two stacked tiles.
- A success, warning, danger or info colour drawn as a mark, such as a failure tick, takes a deeper step on
  light glass and a lighter one on dark glass. A mark reads it by its own name, with the solid colour behind
  it: `bg-(--merino-danger-mark,var(--merino-danger))`, and the same for the other three. A filled button or
  chip with a label of its own keeps the solid fill.
- The tint of a selected row or current page, its hover and the empty track of a meter or slider are
  see-through on light glass, so a panel that takes the picture's colour does not swallow them. On dark glass
  they keep the accent's solid tint, except that the default accent's tint of a selected row and its hover is
  a light see-through white, which quiet words stay readable on. A layer that covers content keeps the solid
  tint.
- A part that paints marks in fixed colours of its own, such as a chart, takes each toward the text colour
  by `--merino-glass-deepen`, which only glass sets:
  `color-mix(in srgb, <colour> calc(100% - var(--merino-glass-deepen, 0%)), var(--merino-fg))`. Text on such
  a fill is `var(--merino-on-ink, <text>)`, also where the part has a text colour of its own for the fill. A
  chart's first colour starts from the accent's solid mark, which glass keeps as `--merino-glass-mark`.
- The main button stays solid.
- A popup takes the surface and strength of where it opens, although it renders in `<body>`. A popup of your
  own does the same with `ref={takeOpenerSurface}` from `@merino-ui/core`, which reads the trigger from the
  popup's id. A popup placed at an anchor, or one whose trigger does not name it, passes it instead:
  `ref={(popup) => takeOpenerSurface(popup, anchor)}`. A dialog or command menu that state or a shortcut
  opens, with no trigger of its own, takes the surface of the focused control; `data-surface` on its content
  says otherwise.
- Pages fall back to solid without `backdrop-filter`, with reduced transparency, with more contrast and with
  forced colours. Without `backdrop-filter`, with more contrast and with forced colours no glass rule
  applies. Only some browsers know reduced transparency, so there the glass rules are taken back one by one.

Limits:

- Text placed directly on the picture, outside a panel, has no contrast guarantee.
- A theme file's surface, text and line colours do not apply inside a glass panel; its accent, radius,
  density and motion do, and a part turned back to solid has all of them.
- A panel that carries `data-theme` itself holds its theme's built-in colours, not a theme file's, in a part
  turned back to solid inside it and with reduced transparency. With reduced transparency a theme file's own
  paint on a part that glass had painted is dropped too.
- Solid and glass parts may be nested in turn down to a third solid part inside glass.
- Blur costs drawing time. Keep glass to a few large panes on a phone.

## Typeface

`--merino-font-sans` names Instrument Sans, and `--merino-font-display`, which every heading and title
reads, follows it, so a project that names only its own `sans` keeps its titles in that font. The foundation lists
`@fontsource-variable/instrument-sans` (OFL-1.1) as a dependency and `merino-ui.css` imports it, so an
install brings the font; the browser downloads a file only when text uses it. `--merino-font-mono` names
JetBrains Mono, which is not shipped and falls back to the system's mono.

Figures, brand names and the small muted labels over a group stay in the text font.

A project with its own font sets the stacks after the import, or `fonts` in a theme file. With
`next/font`, point the stacks at its variable and put the `variable` class on `<html>`, so that one copy is
downloaded. A font that only came with a project template makes way instead, with the project's
`--font-sans` pointing at `var(--merino-font-sans)`.

## Labels and round shapes

| Token                     | Default   | Read by                                                    |
| ------------------------- | --------- | ---------------------------------------------------------- |
| `--merino-label-font`     | `inherit` | the name of a field, slider, bar or meter, and table heads |
| `--merino-label-case`     | `inherit` | the same, as `text-transform`                              |
| `--merino-label-tracking` | `inherit` | the same, as letter spacing                                |
| `--merino-radius-round`   | `9999px`  | a switch, badges, count marks, tags, progress bars         |

The defaults leave a label as the text around it. The words beside a checkbox, switch or radio are not
labels of this kind and do not change. `radius-round` is apart from the corner base, so `data-radius`
leaves it; `rounded-round` is its utility. A tag takes the smaller of this and the button corner. A radio button, avatar, spinner, dot and slider stay round.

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
Combobox, Multi-select, Time field, Model picker, Command menu, the field menus of Import bench, Envelope's
country list) draws its panel and rows from the same tokens, so a change to one of them reaches all:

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

With caret browsing on (F7 in Chrome, Edge and Firefox), a press puts a blinking text cursor in whatever text can be
selected. A `button` takes none. A control built from another element, such as Base UI's radio and switch, which
are a `span`, and a `summary` do, so each carries `select-none`. So does a key cap, which is a drawing of a key:
copying a sentence leaves its keys out, and `className="select-text"` on Kbd undoes that. Leave text people read or
copy selectable: a table cell as it is, and a sentence of an answer that can be pressed with `select-text`.
`apps/playground/e2e/text-cursor.spec.ts` and `apps/docs/e2e/text-cursor.spec.ts` press one of every kind of such control.

## Scrollbars

`merino-ui.css` draws one fine scrollbar, a 4 px thumb with no arrows and no track in a 10 px gutter, on every
element with a `data-slot` that scrolls. The app's own page and panes keep the browser's bar until
`data-scrollbars="fine"` sits on `<html>` or on any element: all that scrolls inside then takes the fine bar.
The docs site and the playground set it on `<html>`. Avoid a scrollbar where you can: size a panel to its
content and let text wrap. Where a part has to scroll, it needs no scrollbar class of its own.

- The hooks `--merino-scrollbar-thumb` and `--merino-scrollbar-thumb-hover` colour it, in Scroll area too, whose
  bar lies over the content and shows on use, or always with `scrollbar="always"`.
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

A colour, shadow or hook that has a light and a dark value must be named in both `overrides.light` and
`overrides.dark`, or the file is refused: light values are written on the page root, so one named for
light alone would also show in dark.

`tint` colours the greys without restating them:

```json
{
  "tint": { "hue": "accent", "strength": 2.4, "fallbackHue": 286 }
}
```

`hue` is an OKLCH hue from 0 to 359, or `"accent"` for the hue of the colour in use, which then follows
`data-accent` on the root element (`<html>`). A part of the page with its own `data-accent` keeps the
page's greys. `strength`, from 0 to 4, is how many times Merino's own chroma the greys take.
`fallbackHue` serves a colour without a hue, as Default. The greys keep Merino's lightness steps, and the
soft light fills take the same hue. A tint also makes the light page stronger, so where a colour's
switch or progress mark, focus ring or link would fail its contrast on it, the file takes the next deeper
step of that colour's scale. An override of one of those three roles in `overrides.light` wins where
the page draws it; a colour chosen with `data-accent` under a `data-theme` draws its own, so it still
takes the deeper step. Under a tint the knob of a switch and the label on a bright or Default button
keep Merino's own near-white and near-black, and a strong tint thins the light hover fill, so that
both still read.

In an override, `var(--merino-neutral-<step>)`, `var(--merino-accent-<step>)`, `var(--merino-tint-ink)`
and `color-mix(in oklch, var(--merino-...) <n>%, transparent)` of one of them are read and checked.

The script rejects unknown token names and values that could escape a declaration. It checks the
same text/surface pairs as CI against the overridden colours and warns for every pair under its
minimum; values it cannot read (any other `var(...)` or `color-mix(...)`) are listed as unchecked. Fixed and not
overridable by design: state logic, focus visibility, contrast minimums, reduced-motion behaviour.

The whole looks are listed once, in `@merino-ui/tokens/looks`: each has an id, a name, a tier, its theme
file and a suggested accent. A Pro look's file sits in `packages/tokens/test/pro/`, which the public export
leaves out; Studio's is `studio-look.json` and Field notes' is `field-notes-look.json`, and Ledger has none yet.
Customers install the stylesheet built from a look's file as a Pro item, through the Pro gate. After a change
to such a file or the theme tool, `pnpm --filter @merino-ui/tokens exec vitest run test/pro -u` rewrites the
stylesheet.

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

| Field        | What it holds                                                                              |
| ------------ | ------------------------------------------------------------------------------------------ |
| `color`      | the picked colour; for a named accent, its light fill                                      |
| `fill`       | the main button on light                                                                   |
| `label`      | `white` or `near-black`, the button label on light                                         |
| `nearDelete` | the brand is hard to tell from Delete's red                                                |
| `roles`      | per theme, the colours the theme changes, as CSS values                                    |
| `colors`     | per theme, every semantic colour as a hex code, alpha colours laid over the card           |
| `pairs`      | every contrast pair in both themes with its ratio, minimum and verdict                     |
| `css`        | the theme file, to import after `merino-ui.css`                                            |
| `link`       | `/brand?accent=…&radius=…&density=…&theme=dark`, defaults left out; `site` sets the origin |
| `designMd`   | a `DESIGN.md` that tells a coding agent how to use the theme                               |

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
| `pnpm registry:check`  | a raw colour (hex, colour function, Tailwind palette class, named colour) outside the foundation, a listed artwork file or a marked colour-data value                                                              |

After changing token values run `pnpm tokens:build` and commit the regenerated files.

## Rename

The custom property prefix is one build setting (`prefix` in `generateTokensCss`); components use
`--merino-*` and the `@merino-ui` scope, so a rename is one search and replace.

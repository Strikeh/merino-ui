# Changelog

All notable changes to the free Merino UI set are written here, one entry per release. The version is
the one in `package.json`; the public repository and the built registry (`build/version.json`) carry
the same number. The documentation site serves the same registry files but not `version.json`.

## [Unreleased]

- Records screen: now a table with view tabs, filters, sortable headers, pages and a selection bar.
  Ticking two records shows in the panel only what differs between them. It is as high as the window,
  and its table and panel scroll. Existing props still work; `columns`, `views`, `filters`,
  `pageSize` and the selection props are new.
- Studio look: a new Pro stylesheet, `merino-ui-look-studio`. Round corners, greys that take your
  colour, soft tinted shadows, Manrope and a main button that presses, in light and dark, with no
  component changes.
- Inbox screen: now a whole shared mailbox, with views and labels, search and filters, a thread with
  files and team notes, a reply with Send and close, and a customer panel whose facts go into the reply.
  The page is as tall as the window and only its lists and panes scroll. Existing props work as before.
- Prompt field: a new `send` prop puts your own control, such as a Split button, in Send's place.
- Landing screen: a working invoice beside the headline, whose quantities and VAT change the total and
  whose send button plays sent, opened and paid; three cards that follow it; and new optional `invoice`,
  `proof`, `highlights` and `labels` props. Its sections are now 1184 px wide, 1408 px from 2000 px.
- Header hero: new optional `aside` and `proof` props for a headline beside a preview.
- Settings screen: now complete settings with side navigation in two groups, search that goes to a
  setting and marks it, a card of how others see you, recent changes with Undo and a bar for unsaved
  changes. The five tabs became sections of one scrolling column, the profile saves from the bar or
  with Enter, and the screen is as tall as the window. Existing props work as before; the new ones are
  optional. Every new word is in `labels`, week days follow `locale`, and `dangerZone` takes the
  words of Delete workspace.
- Team members: a long name or address no longer runs past a narrow screen at 200% text.
- Sign-in screen: a new `tonight` prop puts a ticket for the next show and the ones after it beside the
  form, and `footer` takes a line under it. Its form's title is now the page's h1, and the Sign-in form
  block takes `headingLevel`.
- Sign-up screen: with the new `workspace` prop the page has three steps, and a preview of the workspace
  fills in with the typed name, workspace and rooms.
- Error screen: give it the `address` and your `knownAddresses`, and it marks the mistyped word, offers
  the address that was meant and goes there on Enter. It also takes a search field, header links, a
  departures list and a footer. Its new props are all optional.
- Dashboard screen: give it sales per place, day and hour and it leads with a chart on which you mark a
  stretch. The four figures, the busy hours, the places and the activity answer for that stretch, against
  the equal stretch before it or last year, and a sentence says what changed, with words you press to
  narrow the page. Without sales it looks as before.
- Line chart and Bar chart take a `height` for the plot.
- Stat group no longer shrinks, and cuts its figures off, inside a column of fixed height.
- Scroll area: a press just beside the thin thumb now takes hold of it, instead of jumping the list.
  `scrollbar="always"` keeps the bar in view, `viewportRef` gives the element that scrolls, and a
  `max-h-*` class on the area now scrolls. Where both directions scroll, the bars no longer cross. The
  thumb keeps clear of round corners, a focused row stops clear of the fade, and the focus ring is drawn
  for the area itself, not for a control inside it. The page has a list of sources over a row of files,
  settings and five examples.
- Pivot table: on glass, no hair-thin line shows any more between the names of its rows on a screen scaled
  to 125 % or 150 %. Install the component again to get it.
- Pro: a licence saves one brand with its logo under a short name, and its apps add every part, free and
  Pro, from `@<name>`. An app takes a changed brand with `shadcn add @<name>/brand --overwrite`.
- Shoal: a new Pro component, one sign that shows what an AI is doing. Its dots flow from one shape into
  the next for ten states, from thinking and searching to asking, done and error, and it is drawn as solid
  lines when small.
- Data grid: a new Pro component, a spreadsheet grid with range selection, editing in the cell, a fill
  handle, steps such as +5% over a range, filters and CSV and Excel files. Every change stays marked
  with its old value until it is saved. Data table links to it.
- Beeswarm: a new Pro chart that draws one dot for every item, so a middle value and its long tail are both
  visible. It has linear and log axes, a legend with counts, marks that stay when the measure changes and one
  dot you can follow.
- Agent team: a new Pro AI component that shows one job split over several agents and marks the one the
  result is waiting for. Each pool fills per finished step, a failed task leads the way with Try again,
  and you can pause, open a task's note and add a task that waits for others.
- Glass: `data-surface="glass"` on the page or any part of it turns the panels, menus, dialogs and tooltips
  there to glass, in three strengths (`data-glass`). Text stays readable over any picture, and pages fall
  back to solid without `backdrop-filter`, with reduced transparency, more contrast or forced colours.
- Backdrop: a new free component, a picture with a readable glass panel on it.
- Brand page: type your website's address and it offers the colours of your site's icon and styles, its
  name and the names of its fonts. It copies no font, and the reading keeps nothing. A brand you choose to
  save waits in your browser until you save it in your account.
- Fields and selects in the default look have one thin, even line all round that darkens under the pointer
  (`--merino-field-border`).

## [0.10.0] - 2026-12-31

Ten new free components: Beam, Code editor, Short read, Latch button, Photo cropper, Social button, Credit card, Rating stars, Rating badge and Mobile app store button. Plus a softer default look, gradual opening and closing on folds, shortcuts that show your platform's keys, and fixes across the set.

- Your own language: every word an item shows or says by itself, also one only a screen reader hears, is now a
  prop with the English word as its default. Dialog and Drawer take `closeLabel`; items with more words, such as
  Date picker, Data table and File dropzone, take `labels`. An item built from others hands their words on, and
  `keyNames` on `UiProvider` names the keys in shortcuts. In English nothing changes.
- Beam: a new free component, lines between any elements you place yourself. A light runs along them,
  round every element it reaches and on along the next line, or moves only when your app sends it. With
  less motion nothing travels and arrows show the way.
- Agents: a new category under Components, with a page of its own, for parts that show an AI agent at work.
  Agent steps, Agent team, Elbow room, Logbook, Shoal and Take back move there from AI. `catalog.json` and
  the MCP server now give their category as `agents`; their addresses stay the same.
- On this page: the line now bends in along a soft curve beside sub-headings and glides there, its
  leading end first. It rests a little shorter than the row. Install the component again to get it.
- Code editor: a new free component beside Code block, a text box that colours code as people type. It has a file
  name, Copy without line numbers, wrap, an error on a line, places to fill in, and a Tab key that indents without
  trapping the keyboard. It adds no package. Code block, Textarea and Code field link to it.
- Accordion, Collapsible, Tree view and Answer feedback: what you click open now opens gradually, on one shared fold.
  The content fades and comes into place, a tall panel takes a little longer, the chevron turns at the same time, and
  a press halfway turns back. With reduced motion the height is there at once and the content fades in. Collapsible
  takes `swapGroup`, which moves the panel that closes and the one that opens as one. New motion tokens for opening
  and closing (`--merino-open-*` and `--merino-close-*`) sit in the theme files; update `merino-ui.css` with them.
- Short read draws the fine scroll bar on the part that scrolls inside it. In a project without styles for scroll bars it showed the browser's wide one.
- Theme file: a new `tint` key colours the greys from a hue, or from the hue of the colour in use, and a
  strength, keeping Merino's lightness steps.
- Theme file: a colour, shadow or hook named in `overrides.light` or `overrides.dark` alone is now
  refused. Name it in both. A light value is written on the page root, so it also showed in dark.
- Headings and titles read `--merino-font-display`, which now follows `--merino-font-sans` unless a theme
  names it. Field labels and table heads read `--merino-label-font`, `--merino-label-case` and
  `--merino-label-tracking`. The switch, badges, count marks, tags and progress bars read
  `--merino-radius-round`. The default look is unchanged.
- Donut chart: a half ring and a second ring for the period before. It rests on the total with every
  segment in full colour, and the arrow keys now work on the ring; the slider bar under it is gone.
  `onValueChange` reports `-1` when the chart goes back to the whole. Past six segments, the
  smallest share one arc, Other, and are listed under it.
- Line, Bar and Donut chart and Beeswarm draw each series in its own chart colour, `--merino-chart-1`
  to `--merino-chart-6`. A Line or Bar series or a Beeswarm category with no `tone` no longer defaults
  to the accent or a state colour.
- Which chart when: a new docs page on choosing a chart.
- Photo cropper: a new component to frame a photo in a circle or a square. People drag, zoom, turn a
  quarter and straighten, or press both eyes so it levels, centres and sizes the photo itself. No corner
  is ever empty, and `cropPhoto()` gives a 512 px file, ready to upload.
- Latch button: a new free component, a button that clicks in and stays in, such as Follow, Add or Invite.
  It keeps one width, shows when a change is not saved yet, holds Unfollow for 5 seconds so it can be
  taken back, waits for the connection when offline and shows Try again after a failure.
- Toggle: its Follow example is now Mute, and it points changes that are saved elsewhere to Latch button.
  It works as before.
- Parts and their examples drop signs of generated design. The title of On this page is in sentence case, and the examples of many items separate facts with a gap or a comma instead of a dot.
- Manifests of components, blocks and screens name the products they are made for (`buildsFor`, `[]`
  for a general part). The documentation site lists them under What are you building?
- New motion tokens for opening and closing (`--merino-open-*` and `--merino-close-*` for fold, grow, rise,
  slide and swap) in all three motion feels, theme files and brand installs. No existing motion value changed.
  Update `merino-ui.css` together with a part: without the new tokens it opens with no transition.
- Text field and Data table: the browser's own cross in a filled search is grey instead of blue and shows
  the pointing hand.
- Brand page: merino-ui.com/brand is free and takes over the theme maker. Drop a logo or pick a colour,
  fonts, corners, spacing or a whole look, see them on a Leave, a Stock and a Support app in light and
  dark, and take them along as an install command, a link, `DESIGN.md` or a colour file. The logo is read
  in your browser and never sent; no account is needed. Old theme links open there.
- Agent skill: a new file of look rules (`references/look.md`) asks an agent to label only the rows that
  differ, cut lines that only describe a page and take a last look at desktop and phone width. The skill,
  its instruction block and the review checklist link to it, and the notes of Badge and List agree.
- Merino UI agent skill: a new page guide, `references/pages.md`, says how list, settings, form and overview
  pages are laid out, which free items each installs and, as code, the props they take. It saves an agent
  from reading the catalog and item pages for those. A company's brand or an existing design still goes
  first. A project gets the guide when it updates the skill.
- A company's brand installs with one command: the theme site serves it at
  `/b/<name>.<colour>.r<corners>.<spacing>.<font>.json`, ending in `.next.json` for a Next.js app. The
  command adds the colour file, its font and a `DESIGN.md` for coding agents. The fonts are IBM Plex
  Sans, Manrope, Source Serif 4, Figtree, DM Sans, Instrument Sans or the company's own.
- The soft style reaches cards, menus, tables, blocks and screens. Menus, popovers, dialogs, drawers and
  toasts lose their outline and float on a shadow. Tables, the divided accordion and lists lose their box
  and grey header and keep the lines between rows. Code blocks and boxes inside a card sit on the soft
  fill. A card on the page keeps one very faint line.
- With forced colours, a highlighted option, the current page of a sidebar, a chosen row, day or size and
  the filled part of a progress bar or meter are marked in the system's highlight colour. Several were
  shown by fill alone, which that mode paints away.
- Code block and Short read draw their code in `--merino-font-mono`. The code kept Tailwind's own monospaced font, whatever the theme named, while the file name over it followed the theme.
- Tabs stand still when a hidden page or panel is shown again. The line under the chosen tab slid in from the first one.
- With forced colours, a chosen radio button shows its dot, alone and on a choice card. It was painted
  away, so the chosen one looked like the others.
- A new, soft default look for everything you press or fill in. Soft fills stand instead of outlines,
  one raised piece shows what is chosen, and a field is a fill with one line under it. A switch that is
  off is a small dot, the open tab has a short mark under it, and the Soft button is grey under every
  accent. This is Merino UI's default rather than a switch. The Ledger, Studio and Field notes presets on the
  Theme page still set only accent, corners and spacing, and whole looks under those names are separate
  work.
- The base corner radius is 10 px (it was 7); cards take 1.5 times the base. Set `data-radius="7"` on
  `<html>` to keep the corners it had.
- Muted text in light is a shade darker, so a placeholder or hint still reads at 4.5 to 1 on a field
  under the pointer.
- New tokens: `--merino-fill`, `--merino-fill-hover`, `--merino-stage`, `--merino-piece`,
  `--merino-sheet`, `--merino-hairline`, `--merino-shadow-lift`, `--merino-shadow-float` and
  `--merino-radius-piece`, and neutral step 550, which `--merino-border-control` takes in light.
- Controls keep a transparent 1 px border for Windows high contrast mode, and full outlines return under
  `prefers-contrast: more`.
- The foundation installs Instrument Sans, the typeface Merino UI is drawn in, and `merino-ui.css` imports
  it: text and titles in the items no longer fall back to a system font. A project changes only when it
  updates the foundation. If it uses a font of its own, set both `--merino-font-sans` and
  `--merino-font-display` to it, so the items keep that font. The install page says how a template's font
  makes way.
- A link to your app in a store: Mobile app store button, with the badges of Google Play, the App Store and
  the Galaxy Store, filled or outline, in two sizes. The badges are their owners', not MIT, and its page
  lists each store's rules for them.
- Button, Tooltip and Dropdown menu: a shortcut reads as Mac keys on a Mac and as Windows keys elsewhere.
  Write it `Mod K` and it shows as ⌘K or Ctrl K. `Ctrl`, `Alt` and `Shift` show as ⌃, ⌥ and ⇧ on a Mac, so
  a hint written `Ctrl K` that means Command there becomes `Mod K`. A server-rendered page that sets
  `data-platform="mac"` on `<html>` before it paints, as `platformScript` does, never shows the other keys
  first.
- Social button: sign-in buttons for Google, Apple, Facebook, Microsoft, GitHub, X and Dribbble, each in
  its provider's own words, colours and mark. Its page lists every provider's rules.
- Credit card: a payment card's face with six looks, two-tone bands, a masked number and a width that keeps
  its proportions.
- Short read: a new signature piece. Readers set how much time they have, the text grows or shrinks to
  fit, and the words that stay glide to their new place. Writers mark sentences and blocks with
  `data-read`; links and find in page still reach what is left out, and printing shows everything.
- Fixed: `AvatarGroup` no longer cuts off initials. The overlap grows with the size, from 2 px at xs
  to 14 px at xl, instead of 8 px everywhere, and initials at xs and sm are slightly smaller.
- Avatar's examples show portraits of invented people, made with AI, and a new example shows initials
  in a group.
- Rating stars and Rating badge: a rating from 0 to 5 with half stars, read out as "Rated 3.5 out of 5", and an
  award badge that sets the stars, a title and a review count between two laurel branches.
- Card: words on a photo. `CardOverlay` lays them on a melted or shaded ground, `CardMedia` takes a
  `frame` and a `ratio`, and `layout="side"` puts the photo beside the words.
- Card: new parts `CardFacts` for labelled values, `CardProgress` for progress and `CardLink` for a
  press area over the whole card. New examples replace Link card, Raised stat, Ghost note and Cover
  picture.
- Toast: past the limit, older toasts wait out of sight until there is room. They stood there with buttons
  that did nothing. `closeLabel` names the dismiss button in your own language, and `apiRef` gives the
  component that renders the provider what `useToast` returns.
- New tokens `--merino-photo-*` for what lies between a photo and its words.
- Dropdown menu, Context menu, Navigation menu, Select, Combobox, Time field and Model picker: a smaller
  corner and a quieter fill on the row under the pointer. The panel's corner is 10 px, down from 13, and stays
  at 12 px or less however round `data-radius` makes the rest. The row the keyboard is on keeps its fill.
- New tokens `--merino-radius-menu`, `--merino-radius-menu-item` and `--merino-menu-item-hover`, with the
  utilities `rounded-menu` and `rounded-menu-item`.
- Steps: in a row with little room the labels stay at least 12 px apart. They could run into each other on a
  phone.
- Radio group, Switch, Choice cards, Model picker, Kbd and Tooltip: with caret browsing on in the browser, a press
  on a choice, a switch or a key cap no longer leaves a blinking text cursor in it. Their text can no longer be
  selected, so a copied sentence leaves its key caps out; `className="select-text"` on Kbd undoes that.

## [0.9.0] - 2026-12-25

AI pieces, your own brand colour, and a closer fit on phones.

- Four AI pieces: Prompt field, Streaming answer, Model picker and Answer feedback. They bring no AI
  SDK or Markdown package.
- AI is a section of its own in `llms.txt`.
- A theme file takes `accentColor`, any brand colour: the main button is that colour, and every text and
  mark pair still passes WCAG 2.2 AA in light and dark. `accentHue` works as before.
- Every part that scrolls has a thin scrollbar without arrows, in its theme's colours, and Scroll area's
  thumb is as thin. `data-scrollbars="fine"` on `<html>` gives the app's own page and panes the same bar;
  `--merino-scrollbar-thumb` and `--merino-scrollbar-thumb-hover` colour it.
- A dialog or drawer with `modal={false}` no longer dims the page, and presses reach what lies behind it.
- A dark section inside a light one now gives every accent its dark colours. It took the light ones, so
  tints were pale there and Default's main button was hard to see.
- Pagination: on a phone the controls that do not fit go on under the first line, so every page and the
  next button stay on the screen.
- Number field, Combobox, Date picker and Time field: they narrow with their column, so the button at
  the end no longer runs off a small phone.
- Number field: on a touch screen it stands 44 px high at every size, so its minus and plus buttons are
  44 px targets. They were 26 to 36 px high.
- Number field: the number needs less room, so a narrow field in a table no longer cuts it off on a
  touch screen.
- Calendar and Date picker: on a phone too narrow for seven days of 44 px, the days narrow with the
  month, so its last column no longer runs off.
- Calendar and Date picker: weekday names no longer run together. Where a language's short names have no
  room, such as Swahili's on a phone, the week shows one-letter names.
- Calendar: two months in a narrow container no longer lie over each other.
- Button, Number tick, Password field and Stat: the rolling digits stay level with the text beside them.
  They could stand a pixel off, depending on the place on the page, browser zoom and screen scaling.
- Steps: on a touch screen the link of a done step is 44 px high, up from 19.
- Badge: on a touch screen a small badge that is a link can be pressed over 44 px of height, and a plain badge no
  longer takes presses meant for what stands beside it.
- Sliding indicator: the bar no longer takes presses meant for the link or tab it marks.
- Switch: on a right-to-left page the thumb of a switch that is on stays inside its track.
- Drawer: on a right-to-left page a side drawer slides in from the edge it stands at, and a swipe towards
  that edge closes it.
- Toast: on a right-to-left page a swipe to the left, towards the edge, puts a toast away.
- Progress: on a right-to-left page the bar of unknown length moves from right to left and crosses the
  whole track.
- Step forward and back: on a right-to-left page the next step comes from the left.
- Collapsible: on a right-to-left page the arrow of a closed one points left.
- Tree view: on a right-to-left page the arrow of an open branch points down. It pointed up.
- Breadcrumb, Calendar, Dropdown menu, Pagination and Password field: in a left-to-right part of a
  right-to-left page, and on a page in Hebrew or Arabic without `dir="rtl"`, arrows point and the strength
  meter fills as on any left-to-right page. They were mirrored there.

## [0.8.0] - 2026-12-16

A neutral default, nine new accents and smoother motion.

- Default is now neutral: without `data-accent` the main button is ink on light and near white on dark.
  Set `data-accent="azure"` on `<html>` to keep the azure it was before.
- Nine accents: `azure`, `glacier`, `cobalt`, `iris`, `heather`, `rose`, `ember`, `meadow` and `jade`.
  `amber`, `moss` and `lagoon` are gone; `glacier`, `heather`, `ember` and `meadow` are bright, with a
  near-black label. The same names apply to the `hue` of Badge.
- New token `--merino-thumb-on` for the thumb of a switch that is on.
- A theme file with `accent` or `accentHue` also writes that accent's roles.
- Drag and glide: a motion recipe for content you drag, which glides to rest or to a snap point.
- Badge: status icons and label colours.
- Button: a count with an urgent tone.
- Button, Checkbox, Radio group, Switch and Pagination: a press eases in, and the Switch thumb slides
  instead of jumping.
- Dialog, Popover, Tooltip, Select, Combobox, Dropdown menu and Toast: they scale and rise in instead
  of appearing at full size at once.
- Dialog and Drawer: a lighter veil over the page behind them.
- Drawer: a swipe moves it away from under the finger, letting go early eases it back, and with reduced
  motion it only fades.
- Toast: a swiped toast stays under the pointer.
- Slider: on touch screens the nearer thumb answers the finger and stays put, and the page no longer
  grows wider at either end.
- Slider: the thumb has an edge on the dark theme.
- Accordion: the focus ring is no longer cut off.
- Text field and Textarea: a field nudges once when it is found wrong.

## [0.7.0] - 2026-12-03

More form fields and overlays.

- Six form parts: choice cards, code field, field, number field, password field and search field.
- Three overlays: alert dialog, context menu and hover card.
- Back to top: a round button whose ring fills as the page scrolls.
- Drawer: snap points for a sheet.
- Tabs: focused tabs scroll fully into view.
- Tabs, Toast and Progress: accent marks stand out more on the dark theme.

## [0.6.0] - 2026-11-23

Parts for showing data and progress.

- Nine parts that show data: code block, description list, indicator, kbd, list, stat, tag, timeline
  and tree view.
- Four for feedback: banner, meter, spinner and steps.
- Progress: a ring shape.
- Toast: one toast can go from working to done or failed.

## [0.5.0] - 2026-11-10

A button for every job, and site navigation.

- Eight parts for actions: async button, button group, copy button, icon button, split button, theme
  toggle, toggle and toolbar.
- Three for finding the way: Breadcrumb, Navigation menu and On this page.
- Button: soft and link looks, a count, a key hint, and an edge on disabled buttons in the dark theme.
- Tabs: a More menu for tabs that do not fit.
- Pagination: a page size control.

## [0.4.0] - 2026-10-27

Dates, times and layout.

- Calendar, date picker and time field: type a date or a time, or pick it. Month names, digits and the
  start of the week follow the locale.
- Four parts for layout: collapsible, resizable panels, scroll area and separator.
- A motion feel for the whole set: `data-motion-feel` takes `calm`, `crisp` or `lively`.
- Combobox: as tall as Select and Text field at every size.

## [0.3.0] - 2026-10-14

Motion recipes.

- 16 recipes: busy button, check draw, error nudge, fold open, grow from trigger, icon swap, list enter
  and leave, number tick, press, reorder glide, rise in, skeleton reveal, slide from edge, sliding
  indicator, step forward and back, and text swap.
- Button: it scales down a little while held.
- Every item comes with examples, related items and the default of each prop.

## [0.2.0] - 2026-10-01

16 more components.

- Overlays: drawer, dropdown menu, popover and tooltip.
- Navigation and disclosure: accordion, pagination and tabs.
- Content and feedback: alert, avatar, badge, card, empty state, progress, skeleton and table.
- Forms: slider.

## [0.1.0] - 2026-09-15

First release of the free set.

- Design tokens: OKLCH colour scales, light and dark themes tuned separately, nine accents, radius,
  density, type, depth and motion tokens, with a Tailwind v4 mapping and a theme file generator.
- 11 components built on Base UI: button, checkbox, combobox, dialog, radio group, select, status dot,
  switch, text field, textarea and toast, plus the agent skill.
- A shadcn registry, one JSON file per item, plus Markdown pages, `llms.txt`, `llms-small.txt`,
  `llms-full.txt` and `catalog.json` for AI agents.

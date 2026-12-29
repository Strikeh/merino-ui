# Changelog

All notable changes to the free Merino UI set are written here, one entry per release. The version is
the one in `package.json`; the public repository and the built registry (`build/version.json`) carry
the same number. The documentation site serves the same registry files but not `version.json`.

## [Unreleased]

- Agent skill: a new file of look rules (`references/look.md`) asks an agent to label only the rows that
  differ, cut lines that only describe a page and take a last look at desktop and phone width. The skill,
  its instruction block and the review checklist link to it, and the notes of Badge and List agree.
- Siderail: a new Pro component, a floating side menu with pages inside sections, an unread count, an
  icon rail that still shows where you are and a second column for folders. App sidebar and Tree view
  link to it.
- Merino UI agent skill: a new page guide, `references/pages.md`, says how list, settings, form and overview
  pages are laid out, which free items each installs and, as code, the props they take. It saves an agent
  from reading the catalog and item pages for those. A company's brand or an existing design still goes
  first. A project gets the guide when it updates the skill.
- A company's brand installs with one command: the theme site serves it at
  `/b/<name>.<colour>.r<corners>.<spacing>.<font>.json`, ending in `.next.json` for a Next.js app. The
  command adds the colour file, its font and a `DESIGN.md` for coding agents. The fonts are IBM Plex
  Sans, Manrope, Source Serif 4, Figtree, DM Sans, Instrument Sans or the company's own.
- Photo strip: a new Pro component that swipes through a few photos of one thing inside a card, with
  arrows, arrow keys and a dot for each photo.
- Code block and Short read draw their code in `--merino-font-mono`. The code kept Tailwind's own monospaced
  font, whatever the theme named, while the file name over it followed the theme. The Pro items API keys,
  Code steps, Draggable gallery and Error screen do the same, so in Code steps the words land exactly on
  the code.
- Tabs and Confirm button stand still when a hidden page or panel is shown again. The line under the chosen
  tab slid in from the first one, and the button grew from nothing.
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
- Kanban board: the Pro screen until now called Board screen. A card drags to any place in any column by
  mouse or finger, and a menu on each card does the same moves and deletes it, with an Undo. Cards take a
  label, a date, people and a note; columns a limit and a done mark. New cards are written at a column's
  foot, pressing a card opens its details, and a phone shows one column at a time. The grip is gone: the
  whole card drags.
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
- Dialog and Drawer: a lighter backdrop.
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

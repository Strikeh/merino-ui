# Look rules

A project's brand and existing design go first: so break these defaults
where a rule says you may.

How a list, settings, form or overview page is laid out, and the items for each, is in `pages.md`.

## Words

- **Under a title, say how things stand** ("12 members, 2 invites waiting") or write nothing. Cut lines
  that repeat a heading or describe what the page is for. Fine: a hint that changes what they do.
- **Buttons name the action and its object**, such as `button` "Send invite", never "Submit" or "OK".
  Fine: "Cancel" and "Close".
- **Errors say what happened and what to do next**, in the field's `error` or an `alert`. Fine when the
  cause is unknown: say that.
- **Use the reader's words**, not the code's, and no sales words (seamless, effortless, unlock). Fine
  when the brand's voice does.
- **No small capital line above a heading.** `breadcrumb` says where a page sits.
  Fine when the brand already does it.
- **Separate facts with a gap or a new line**, not dots, bars or decorative signs. Fine where a format
  needs the sign, such as a range.
- **Write dates one way and money one way** across the product; set number columns with `numeric` on
  `table` cells. Fine: a relative time ("2 hours ago") in a feed.
- **Never invent customers, ratings or growth.** Sample data is plainly sample data. Fine:
  none.

## State, colour and feedback

- **Label only what differs.** In a list of people, files or records, the usual state gets no `badge`,
  dot or colour: a row that is active, paid or healthy shows none, and an invited, overdue or failed row
  does. Where a status must still be readable on every row, write the usual one as plain muted text.
  Counts per state go in `tabs`. Fine to label every row only when comparing states is what the page is
  for, such as a deployment or order queue.
- **Colour means a state or the one main action.** Fine: a category hue on `badge`, or the brand's colour.
- **A dot or spinner moves only while something is live now.** `status-dot` stands still. Fine: none.
- **Use `toast` for a result the page does not already show, or one the reader can undo.** A new row
  confirms itself. Fine: "Link copied".

## Decoration

- **No gradient, glow or grid behind content.** Fine when the chosen theme or brand has it.
- **Icons come from one set and each means something.** No emoji, and no sparkles for AI: name the
  action, such as "Summarize". Fine: emoji people typed themselves.
- **No coloured side bar on a card or row.** Fine for a quoted passage.
- **No arrow in a button.** Fine on a link that leaves the site.
- **Number only what happens in order**, with `steps` for a flow. Fine: a ranking.
- **Show real photos or none.** Fine: `avatar` initials.

## Layout

- **One content width across the product**, with left edges in line. Fine: a reading page or a wide table.
- **Group with space first, then one thin line.** No box inside a box: use `list` `variant="plain"` inside a
  `card`. Fine: a field or code block.
- **A row with one destination opens from anywhere on it.** In `list`, put `relative` on the `ListItem`
  and `after:absolute after:inset-0` on the title's link; give each button in `actions` `relative` so it
  keeps its own press. In `card`, use `CardLink`. Fine: rows with nowhere to go.
- **An inner corner is the outer corner minus the padding**, so curves run parallel. Fine when the
  padding exceeds the outer corner.
- **At most four text sizes in one view.** Fine: one display number.

## Loading and motion

- **One `skeleton` in the shape of the finished page**, and a fixed ratio for every picture, so nothing
  moves on load. Fine: skip both when content is there at once.
- **Content does not fade in as the reader scrolls.** `rise-in` is for one panel, once. Fine on a
  marketing page whose brand asks for it.

## Last look

Open the page at 1440 px and at 390 px. Take away what nobody would miss: a line, a box, an icon, a
label. Look again.

# Design rules

## Colour

- Take colour only from semantic roles: `bg-bg` for the page, `bg-surface` for cards and panels,
  `text-fg` for body text, `text-fg-muted` for secondary text, `border-border` for lines,
  `bg-accent` and `text-accent-fg` for the single main action, `text-danger`, `text-success` and
  `text-warning` for state. `bg-fill` groups things on a page without an outline; `pages.md` says where.
  `get_theme` lists the exact names.
- One accent per view. Use it for the primary action and the current selection, not for decoration.
- Light and dark are tuned separately. Never invert by hand and never test one theme only.
- Do not use Tailwind palette classes or hex values. Free items fail the library's own check when they do.

## Space and size

- Work on the density the project sets (`data-density`). Control heights, padding and gaps follow it,
  so do not hard-code heights on controls.
- Keep touch targets at `--merino-hit-min` (44 px) or larger on touch layouts.
- Group related controls with the same gap; separate groups with a larger one. Do not mix three gap sizes in a row.

## Type

- Use the type tokens (`text-ui-sm` and its siblings).
- The foundation installs Merino UI's typeface, Instrument Sans. A font that came with a project template
  (Geist, Inter, Arial, `system-ui`) is a leftover and makes way: remove its import or `font-family` rule
  and point the project's `--font-sans` at `var(--merino-font-sans)`.
- A font that the user, a brand file or existing product screens call for stays. Set both
  `--merino-font-sans` and `--merino-font-display` to it, after the foundation's imports, or the library's
  text and titles keep Instrument Sans.
- One heading level per section, in order. Body text stays at the base size; do not shrink it to fit.

## Shape and depth

- Radius comes from `data-radius`; use `rounded-card` for panels and the control radius classes for
  controls. Do not mix sharp and round corners in one view.
- Depth uses `shadow-ui-*` and a 1 px border. A card needs one of them, not both heavy. A group on a page
  is a fill instead of a card (`pages.md`).

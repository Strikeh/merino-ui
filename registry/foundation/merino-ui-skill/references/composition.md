# Composition rules

## Settings

The layout of a settings page, and of list, form and overview pages, is in `pages.md`.

- A page title, then sections. Each section has a heading. Add a description only when it changes what
  the reader does.
- Settings that apply at once use `switch`. Choices that apply on save use `checkbox`, `radio-group`
  or `select`, with one `button` (primary) to save.
- Free text uses `text-field` (one line) or `textarea`. A choice from a long list uses `combobox`.
- Confirm a saved change with `toast` only when the page does not already show it or the reader can
  undo it. Destructive actions ask through `dialog`.

## Forms

- One column unless fields are short and clearly paired. Label above the field.
- Group related fields; put the primary action last and aligned with the fields.
- Validate on blur or submit, not on every keystroke.

## Overlays

- `dialog` for a decision or a short task that blocks the page; never nest a dialog in a dialog.
- `toast` for a result that needs no action; it must not carry the only copy of an error.

## General

- Install each item once and import it; do not wrap an item in a copy that changes its behaviour.
- Pass state through props the item documents. If a prop you need does not exist, check
  `get_component` again before you edit the installed source.
- Items import shared code from the installed `core` folder; do not import from the library's package names.

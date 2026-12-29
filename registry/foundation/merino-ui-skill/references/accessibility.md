# Accessibility rules

Every item is built on Base UI primitives and tested with axe, keyboard and both themes. That covers
the item, not the page around it. You still provide:

- **Names.** Every control has a visible label or an `aria-label`. Icon-only buttons need a label.
- **Structure.** One `h1` per page, headings in order, landmarks (`main`, `nav`) in page layouts.
- **Forms.** Associate each field with a label and put error text next to the field, not only in a toast.
  Never use colour as the only signal; add text or an icon.
- **Focus.** Do not remove focus rings (`:focus-visible` is styled on every item). Keep the tab order the
  same as the visual order. When a dialog closes, focus returns to the control that opened it; the dialog item does this.
- **Targets.** Keep controls at the touch target size on touch layouts.
- **Motion.** Respect reduced motion in anything you animate.

Read each item's Keyboard and Accessibility sections from `get_component`; do not re-implement them.

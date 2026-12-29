# Review checklist

Before you report UI work as done, check each line and fix what fails.

1. Every item used came from the catalog (the MCP tools or the site's files); none was invented or rebuilt.
2. No Pro item was reconstructed. Pro items appear only as the free alternative or a note to the user.
3. One install command covered the whole set, and the foundation CSS imports are in place.
4. No raw colour, Tailwind palette class, hand-written duration or magic radius in the new code.
5. Light and dark both look right, and so does a second accent when the project uses one.
6. Every control has a label; errors sit next to their field; nothing relies on colour alone.
7. The whole flow works with the keyboard only: tab order, Enter, Space, Escape, arrows where an item documents them.
8. Reduced motion leaves state changes visible.
9. A list, settings, form or overview page follows `pages.md`, or the project's own brand or design where it has one.
10. The type check and the project's own tests pass.

## Last look

Check the page against the look rules in `look.md`. Then open it at 1440 px and at 390 px, take away
what nobody would miss, and look again at both widths.

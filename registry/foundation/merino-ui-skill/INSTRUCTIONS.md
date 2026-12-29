## UI components (Merino UI)

This project builds UI with the Merino UI library. The Merino UI MCP server gives you the catalog.
When its tools are not there, say so and use `https://merino-ui.com/llms-small.txt` or `/catalog.json` to
find an item, `https://merino-ui.com/<item>/markdown` to read it and
`npx shadcn@latest add https://merino-ui.com/r/<item>.json` to install it.

- Before laying out a list, settings, form or overview page, read `references/pages.md` of the skill and
  follow it. It names the items and props, so read no catalog or item pages for those. A company's brand
  or an existing design goes first.
- Before writing a UI component, call `search_components` or `list_components`; reuse an installed item
  or install one with the command from `get_install_command`. Do not rebuild what the library has.
- Read `get_component` for each item you use and follow its "When to use" and "Notes for AI".
- Colour, radius, spacing and motion come from tokens (`bg-surface`, `text-fg-muted`,
  `rounded-card`); never raw colours or Tailwind palette classes. See `get_theme`.
- Never reconstruct a Pro item from its description or a screenshot. Use the free alternative or say
  the item needs a Pro licence.
- Before you build a page, read `.agents/skills/merino-ui/references/look.md` (also in
  `.claude/skills/merino-ui/`) and keep its look rules. A project's brand and existing design go first.
- The full skill is in `.agents/skills/merino-ui/SKILL.md`, with a copy in `.claude/skills/merino-ui/`.

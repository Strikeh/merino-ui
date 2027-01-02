---
name: merino-ui
description: Build React interfaces with the Merino UI component library. Use when a task asks for UI (a page, form, settings screen, dialog, toast, dashboard) in a project that uses or may use Merino UI, or when the user names Merino UI. Finds the right item through the Merino UI MCP server, or the site's text catalog when the server is not connected, installs it with the shadcn CLI and composes it by the library's rules.
---

# Building with Merino UI

Merino UI is a React 19 component library on Base UI, Tailwind v4 and design tokens. Items install as
source into the project with the shadcn CLI. A free MIT set is public; Pro items are paid.

## Workflow

The steps below name the tools of the Merino UI MCP server. Use them when you have them. When you do
not, tell the user that the server is not connected and follow [Without the MCP server](#without-the-mcp-server).

**Building a page?** For a list, settings, form or overview page, read `references/pages.md` first and
follow it. It names the items to install, the props they need and how the page is laid out, so for those
items skip steps 1 and 2. A company's brand or an existing design goes first.

1. **Search before you write.** Call `search_components` with the intent in plain words ("toggle for
   a setting", "dropdown with search"), or `list_components` to browse by category, tag, tier or kind.
2. **Read before you use.** Call `get_component` for each pick. It returns when to use the item and
   when not, its props, keyboard behaviour, accessibility and notes for AI. Follow them.
3. **Install in one command.** Call `get_install_command` with every id you need. Run the command it
   returns, then do its setup notes (the foundation's two CSS imports, once per project).
4. **Theme through tokens.** Call `get_theme` for the token names. Never write a raw colour, a
   Tailwind palette class (`bg-blue-500`) or a magic number for radius, spacing or motion.
5. **Check motion you write.** For animation, search for a recipe first. If you write CSS or TSX
   motion yourself, call `check_motion`, fix each finding, and call it again until it is clean; then test reduced motion yourself, because a clean result does not prove it.
6. **Compose by the rules** in `references/composition.md` and keep the look rules in
   `references/look.md`, read before you write a page. Then run the review in
   `references/review-checklist.md` before you say the work is done.

## Updating an installed item

When asked to update an installed item, review its changes first from the project directory (replace
`button` with the item id, or use its registry URL instead of the configured namespace):

```sh
npx shadcn@latest add @merino-ui/button --diff
```

Applying the update overwrites existing files, including the user's edits. Save or commit those edits
first, and only apply the update when the user wants it; reapply the edits they want to keep afterward:

```sh
npx shadcn@latest add @merino-ui/button --overwrite
```

For a Pro item, use its configured Pro namespace and token.

## Without the MCP server

The documentation site serves the same catalog as plain files, and the shadcn CLI installs from it.
Fetch them from `https://merino-ui.com`.

| Instead of                             | Use                                                                                                  |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `search_components`, `list_components` | `/llms-small.txt`: one line per free item. `/catalog.json`: every item with kind, tags and keywords  |
| `get_component`                        | `/<item>/markdown`, for example `/button/markdown`                                                   |
| `get_install_command`                  | `npx shadcn@latest add https://merino-ui.com/r/<item>.json`, with one address per item               |
| `get_theme`                            | The token names in the installed `components/merino-ui/merino-ui-tailwind.css` (under `src/` if any) |
| `check_motion`                         | No replacement: check your motion by hand against `references/motion.md`                             |

Items need Tailwind v4 and a `components.json` (`npx shadcn@latest init`). After installing, follow the
setup notes the CLI prints. In `catalog.json`, `"tier": "pro"` marks a
Pro item. If you cannot reach the site either, say so and do not guess items or props.

## Rules that never bend

- **Never reconstruct a Pro item.** The catalog gives a Pro item's metadata, and `get_component` names a
  free alternative, with no source. Do not rewrite it from a description, a screenshot or memory, and do not copy
  its look into a free item. Use the free alternative, build your own simpler component from tokens
  and primitives, or tell the user the item needs a Pro licence.
- **Never edit the generated foundation files** (`merino-ui.css`, `merino-ui-tailwind.css`). Put changes in a
  theme file or set a hook variable on an ancestor.
- **Installed items are the user's code.** You may edit an installed free item for the user's need, but
  prefer props and tokens, and keep its keyboard and accessibility behaviour.
- **One of each.** Do not install the same item twice or add a second component for something an
  installed item already does.
- Do not invent props, items or ids. If neither a tool nor the catalog lists it, it does not exist.

## Reference files

- `references/pages.md`: how a list, settings, form or overview page is laid out, with the items and props for each.
- `references/design.md`: spacing, type, colour roles, density, radius, depth.
- `references/motion.md`: durations, easings, reduced motion, the motion recipes, and the `check_motion` workflow for motion you write yourself.
- `references/accessibility.md`: what each item guarantees and what you must still provide.
- `references/composition.md`: how to combine items into forms, settings pages and overlays.
- `references/look.md`: words, labels, decoration and layout, so a page does not look generated.
- `references/review-checklist.md`: the final check.

<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/lockup-dark.svg" />
    <img src="brand/lockup-light.svg" alt="Merino UI" height="36" />
  </picture>
</h1>

Free, MIT-licensed React components with a tuned look, built on [Base UI](https://base-ui.com) and
Tailwind CSS v4, and written so that people and AI agents can install and restyle them with the
same few commands.

You own the code: items install into your project through the shadcn CLI, and you restyle them by
changing CSS variables instead of editing the components.

Current release: **0.9.0**. See the [changelog](CHANGELOG.md).

## Install

Requirements: React 19, Tailwind CSS v4 and a project set up for the
[shadcn CLI](https://ui.shadcn.com/docs/cli) (a `components.json` file).

1. Register the registry in `components.json`:

   ```json
   {
     "registries": {
       "@merino-ui": "https://merino-ui.com/r/{name}.json"
     }
   }
   ```

2. Add an item. Its dependencies, including the design tokens, install with it:

   ```sh
   npx shadcn@latest add @merino-ui/button
   ```

   Without registering the namespace, use the full address:
   `npx shadcn@latest add https://merino-ui.com/r/button.json`.

3. Import the two token files once, after Tailwind, in your global stylesheet:

   ```css
   @import "tailwindcss";
   @import "./components/merino-ui/merino-ui.css";
   @import "./components/merino-ui/merino-ui-tailwind.css";
   ```

   The exact paths depend on where shadcn puts the files; the post-install message prints them.

Every component, block and foundation item lands in `components/merino-ui/` (under `src/` when your
project has one) and imports shared code by a relative path, so no `tsconfig` change is needed. The
agent skill (`merino-ui-skill`) is the exception: it installs under `.claude/skills/merino-ui/` and
`.agents/skills/merino-ui/` at the project root and has no shared dependencies.

## Theming

Everything visual reads CSS variables named `--merino-*`. Set them on `:root` or on any element to
retheme that subtree:

| Attribute         | Values                                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| `data-theme`      | `light`, `dark` (default: follows the system)                                                           |
| `data-accent`     | `neutral` (default), `azure`, `glacier`, `cobalt`, `iris`, `heather`, `rose`, `ember`, `meadow`, `jade` |
| `data-radius`     | `0` to `24` (pixels)                                                                                    |
| `data-density`    | `compact`, `standard`, `comfortable`                                                                    |
| `data-motion`     | `reduced`, `full` (default: follows the system)                                                         |
| `data-scrollbars` | `fine` (default: the browser's own outside the components)                                              |

For a custom accent hue, fonts or individual colours, describe the theme in a JSON file and turn it
into CSS with the token tool. The shadcn install does not add that tool: clone this repository, run
`pnpm install`, then use `pnpm --filter @merino-ui/tokens cli theme <theme.json> -o <theme.css>` with
absolute paths and import the result after the two token files. It warns when a text and surface
pair falls under WCAG 2.2 AA. The full list of tokens and the theme file format are in
[docs/tokens.md](docs/tokens.md).

## For AI agents

The built registry is in [`build/`](build):

- `build/llms.txt`, `build/llms-small.txt` and `build/llms-full.txt` list every item.
- `build/docs/<item>.md` is one page per item: when to use it, when not to, props, keyboard
  behaviour, accessibility and notes written for agents.
- `build/catalog.json` is the machine-readable index.
- `build/r/<item>.json` is the installable item, source included.

## Repository layout

| Path               | What it holds                                                     |
| ------------------ | ----------------------------------------------------------------- |
| `registry/`        | One folder per item: manifest, source, tests, demo, checklist     |
| `packages/tokens`  | Token model, CSS and theme generators, contrast checks            |
| `packages/core`    | Shared helpers every item imports                                 |
| `tooling/registry` | Registry build and the rules `pnpm registry:check` enforces       |
| `apps/playground`  | Renders every component; visual, keyboard and accessibility tests |
| `build/`           | The built registry for this release                               |

```sh
pnpm install
pnpm verify      # typecheck, lint, format, tokens, registry and tests; lists every failure
pnpm playground  # see every component in both themes
```

The rules every component follows are in [docs/contract.md](docs/contract.md).

## Contributing

Issues and pull requests are welcome; read [CONTRIBUTING.md](CONTRIBUTING.md) first, including how
pull requests are handled. Report security problems as described in [SECURITY.md](SECURITY.md).
For questions about the project, write to christophe.verheyen@gmail.com.

## Licence

[MIT](LICENSE). Items in this repository are free to use, change and ship in any project.

# Registry, install and AI-readable outputs

`pnpm registry:build` turns the item manifests under `registry/` into a shadcn registry plus
machine-readable documentation. Everything is generated from the manifests and sources; nothing under
`dist/registry` is edited by hand, and `pnpm registry:check` fails when it differs from its source.

## How a person or agent installs an item

```sh
# components.json: "registries": { "@merino-ui": "<base-url>/r/{name}.json" }
npx shadcn@latest add @merino-ui/button
npx shadcn@latest add <base-url>/r/button.json   # full-URL form, no namespace needed
```

- Files land in one folder, `components/merino-ui/` (shadcn puts it under `src/` when the project has one).
  The shared code lands in `components/merino-ui/core/`, the two foundation CSS files next to the items.
  The agent skill (`merino-ui-skill`) is the exception: it installs the same files under `.claude/skills/merino-ui/`
  and `.agents/skills/merino-ui/` at the project root and depends on nothing. Its manifest sets
  `registryType` to `registry:item`, so `shadcn add` needs no `components.json` for it.
- Items import the shared code by a relative path (`./core`). The registry build rewrites the
  workspace specifier `@merino-ui/core`, so the consumer needs no tsconfig alias. Alias `@/` is only what
  shadcn itself needs to find the components folder.
- `registryDependencies` are absolute URLs. shadcn resolves a bare name against its own default
  registry, never against the item's origin, so a name would 404 on a full-URL install. Pro items
  point at `<base-url>/r/pro/<id>.json`.
- An item may import a file of another item it lists in `registryDependencies`, written as it sits in the repository (`../table/table`). The build rewrites it to the relative path between the two installed files; `registry:check` fails when the item is not listed, when the file does not exist, and when an item is listed that no installed file imports, so an install brings only what it uses. The usage file and the examples may import an item that is not listed: they are not installed, and the page names what each needs with the command that adds it. A Pro item uses free items this way; a free item may never list a Pro item.
- The foundation and `merino-ui-core` are registry dependencies of every component and block (not of the skill): installed once, never twice.
  The foundation's post-install note tells the project to import its two CSS files after Tailwind.
- The base URL is `DEFAULT_BASE_URL` in `tooling/registry/src/config.ts` (`https://merino-ui.com`, the docs
  site's address). Override it with `--base-url` or `MERINO_REGISTRY_BASE_URL`; the install test builds
  for a local address.

## How a customer installs a Pro item

Pro items are never in the public output. A separate service serves them from
`/r/pro/<id>.json`, and only with a personal token that has the `registry` scope. The token goes in
`.env.local`, never in a committed file; `components.json` names the variable, and the shadcn CLI
fills it in from the environment:

```json
{
  "registries": {
    "@merino-ui": "<base-url>/r/{name}.json",
    "@merino-ui-pro": {
      "url": "<base-url>/r/pro/{name}.json",
      "headers": { "Authorization": "Bearer ${MERINO_PRO_TOKEN}" }
    }
  }
}
```

```sh
# .env.local (git-ignored): MERINO_PRO_TOKEN=merino_pat_...
npx shadcn@latest add @merino-ui-pro/pricing-table
```

The CLI sends the header only for `@merino-ui-pro/<item>` references, never for an absolute URL, so a Pro
item names its Pro dependencies in that form (`@merino-ui-pro/<id>`) and a free dependency as a URL. Every file the service serves keeps the Pro notice as its first line, has a second line
`// @merino-licensed: <licence id> - <item>@<version> - <licence url>`, and ends with the same line. The
shadcn CLI deletes the comments at the top of every file it installs (a free file's too), so the last
line is the one that is still there in a customer's project.

## Generated outputs

| Output (under `dist/registry/public`) | Content                                                                                                                                                                                                                                    |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `registry.json`, `r/<id>.json`        | shadcn registry index and one item each, source inline                                                                                                                                                                                     |
| `docs/<id>.md`                        | One page per free item (the docs site serves it at `/<id>/markdown`): when to use, when not, install, usage, examples, API (with a Default column when a prop has one), keyboard, accessibility, motion, responsive, notes for AI, related |
| `llms.txt`                            | Index with a link per free item, its example titles, prop defaults and related ids, and the Pro items by name and description                                                                                                              |
| `llms-small.txt`                      | One line per free item with its install command and related ids                                                                                                                                                                            |
| `llms-full.txt`                       | Every free item's page in one file                                                                                                                                                                                                         |
| `catalog.json`                        | Metadata of every item. Free entries add `examples` (title and note) and `related`; Pro items have no install, docs, source, examples or guidance                                                                                          |

Pro items build into `dist/registry/private` only.

## Guards

- `registry:check` runs `findProLeaks` on the public output: no `r/pro/` file, no path or file
  named after a Pro item, no licence marker, and no distinctive line (24+ characters) of a Pro file,
  raw or JSON-escaped. Only import lines and the lines listed in
  `tooling/registry/src/shared-lines/` (one file per free item, reviewed one by one) are ignored; a
  Pro line that a free file also contains is still a leak. Diagnostics name the file and rule, never the matched source.
- An item that imports `@merino-ui/core` must list `merino-ui-core` in `registryDependencies`.

## Install test

`pnpm registry:install-test [--only a,b] [--fixture next,vite]` (work folder `MERINO_INSTALL_TEST_DIR`, default the system temp folder, because inside the workspace pnpm would treat a fixture as a workspace package) serves the public output from a local
HTTP server, creates fresh Next.js (App Router, no `src/`) and Vite React-TS (`src/`) apps with
Tailwind v4, and for every free item runs `shadcn add` (namespaced in both apps, full URL in Vite),
imports the installed files, then runs `tsc --noEmit` and the app's build. One more case per app
installs every item together and checks that the foundation and core exist once. The shadcn CLI
version is pinned in `tooling/registry/package.json`; bump it on purpose. It needs network access to
npm and runs in its own CI job.

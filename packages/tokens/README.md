# @merino-ui/tokens

Token model and generators for the Merino UI foundation: OKLCH primitive scales, light and dark semantic
roles, accent presets, radius, density, type, depth and motion. The generated CSS is installed as
the registry item `merino-ui-foundation`. See `docs/tokens.md` in the repository root.

`@merino-ui/tokens/brand` is the browser entry: a brand colour in, the theme CSS, its contrast results, a
link and a `DESIGN.md` out.

In a clone of the repository run these as `pnpm --filter @merino-ui/tokens cli <command>` (paths are
relative to `packages/tokens`).

```sh
merino-ui-tokens build --out <dir> [--check]
merino-ui-tokens theme <theme.json> [-o out.css] [--strict]
merino-ui-tokens schema --out <file> [--check]
merino-ui-tokens contrast [--report file]
```

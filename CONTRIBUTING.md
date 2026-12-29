# Contributing

Thank you for helping. This repository is a published copy of the free set; the work happens in a
private source repository that is exported here on each release.

## How a pull request is handled

Pull requests are read and discussed here, but they are not merged here. When a change is accepted,
a maintainer ports it into the private source and credits you as a co-author of that commit. The
next release then carries your change, and the pull request is closed with a link to that release.
This keeps the export reproducible; it is not a judgement of your work.

By opening a pull request you agree that your contribution is licensed under the MIT licence of
this repository.

## Before you start

- For anything bigger than a fix, open an issue first so you do not build something we cannot take.
- Use only your own code. Do not paste in components, styles or text from other libraries.

## Setting up

You need Node 22 and pnpm.

```sh
pnpm install
pnpm verify
```

`pnpm verify` runs the typecheck, lint, format check, unit tests, token checks and the registry
check. A failed step does not stop the others: the run ends with a list of every failed step and
test. Run `pnpm e2e` too when you change an item or the playground: it takes screenshots,
checks accessibility with axe and walks the keyboard paths.

## What a component must do

[docs/contract.md](docs/contract.md) lists the rules and `pnpm registry:check` enforces them: Base
UI for behaviour, tokens for every colour and motion value, `className` and `ref` as plain props,
controlled and uncontrolled use, sentence-case copy, and a checklist of tests and screenshots.

When you add or change an item:

1. Keep its folder complete: `manifest.json`, source, `usage.tsx`, test, demo and `checklist.json`.
2. Write the guidance fields in the manifest (`whenToUse`, `whenNotToUse`, `notesForAI`, ...) for
   an agent that has never seen the item. Add two to six `examples` to a component, two to four to
   any other item (each a `<name>.example.tsx` file in the item folder that exports `Example`), two or three `related` item ids and a
   `default` on every prop that has one, in a row of its own. An example that passes a function to a component starts with `"use client"`.
3. Run `pnpm registry:build && pnpm registry:check`, then `pnpm e2e`. Look at every screenshot you
   update.
4. Say in the pull request what a person using the item would notice; maintainers write the
   changelog entry at release time.

## Reporting problems

Use the issue forms. For a bug, say what you did, what you expected and what happened, with your
browser, React version and a minimal example.

## Conduct

Everyone taking part follows the [code of conduct](CODE_OF_CONDUCT.md).

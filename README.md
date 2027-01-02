<p align="center">
  <a href="https://merino-ui.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.webp" />
      <img
        alt="Merino UI. Your AI built it. Nobody can tell. A project planner in a wide window and on a phone, with a pastel payment card beside them."
        src=".github/assets/hero-light.webp"
        width="100%"
      />
    </picture>
  </a>
</p>

<h1 align="center">Merino UI</h1>

<p align="center">
  React components, finished one by one.<br />
  You install the source, so every line is yours.
</p>

<p align="center">
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-017f93?style=flat-square" /></a>
  <a href="#install"><img alt="shadcn registry @merino-ui" src="https://img.shields.io/badge/shadcn-%40merino--ui-017f93?style=flat-square" /></a>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-017f93?style=flat-square" />
  <img alt="Tailwind CSS v4" src="https://img.shields.io/badge/Tailwind_CSS-v4-017f93?style=flat-square" />
  <a href="#components"><img alt="83 free components" src="https://img.shields.io/badge/free_components-83-017f93?style=flat-square" /></a>
  <a href="https://github.com/Strikeh/merino-ui/actions/workflows/ci.yml"><img alt="Checks on main" src="https://img.shields.io/github/actions/workflow/status/Strikeh/merino-ui/ci.yml?branch=main&style=flat-square&label=checks" /></a>
</p>

<p align="center">
  <a href="https://merino-ui.com"><b>Website</b></a>
  &nbsp;&nbsp;&nbsp;
  <a href="https://merino-ui.com/items"><b>Components</b></a>
  &nbsp;&nbsp;&nbsp;
  <a href="https://merino-ui.com/docs/introduction"><b>Docs</b></a>
  &nbsp;&nbsp;&nbsp;
  <a href="#install"><b>Install</b></a>
  &nbsp;&nbsp;&nbsp;
  <a href="https://merino-ui.com/items?tier=pro"><b>Pro</b></a>
  &nbsp;&nbsp;&nbsp;
  <a href="https://x.com/merino_ui"><b>@merino_ui on X</b></a>
</p>

**Merino UI is a library of React components for people who build with an AI agent and for people who
type every line themselves.** 83 components and 17 motion recipes are free
under the MIT licence. They are built on [Base UI](https://base-ui.com) and Tailwind CSS v4, come in
light and dark, and share one set of spacing, states and motion, so a page made from ten of them
looks like one design. The shadcn CLI copies the source into your project.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/agents-dark.webp" />
    <img
      alt="Works with the agent you already use: Claude Code, Codex, Gemini CLI and OpenCode"
      src=".github/assets/agents-light.webp"
      width="100%"
    />
  </picture>
</p>

## Showcase

Recorded in the components themselves. Select one to try it on [merino-ui.com](https://merino-ui.com). Those marked
<sup>Pro</sup> belong to [Merino UI Pro](#merino-ui-pro), and their source is not in this repository.
The others install for free. The picture at the top shows [Planner screen](https://merino-ui.com/planner-screen)&nbsp;<sup>[Pro](https://merino-ui.com/items?tier=pro)</sup>
and [Credit card](https://merino-ui.com/credit-card).

<table>
<tr>
<td width="50%" valign="top">
<a href="https://merino-ui.com/credit-card"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/credit-card-dark.webp">
<img alt="A pastel payment card above three fields. A card number and an expiry date are typed, and the card shows each digit as it arrives." src=".github/assets/credit-card-light.webp" width="100%">
</picture></a>
<br><a href="https://merino-ui.com/credit-card"><b>Credit card</b></a>
<br><sub>The card fills in while you type</sub>
</td>
<td width="50%" valign="top">
<a href="https://merino-ui.com/cover-flow"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/cover-flow-dark.webp">
<img alt="Photographs of small houses standing in a row like record covers. A cursor drags the row and the next cover turns to the front." src=".github/assets/cover-flow-light.webp" width="100%">
</picture></a>
<br><a href="https://merino-ui.com/cover-flow"><b>Cover flow</b></a> <sup><a href="https://merino-ui.com/items?tier=pro">Pro</a></sup>
<br><sub>A shelf of covers you flick through</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://merino-ui.com/streaming-answer"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/streaming-answer-dark.webp">
<img alt="A question is typed into a prompt field and sent. The answer appears above it a few words at a time." src=".github/assets/streaming-answer-light.webp" width="100%">
</picture></a>
<br><a href="https://merino-ui.com/streaming-answer"><b>Streaming answer</b></a>
<br><sub>An answer that arrives word by word</sub>
</td>
<td width="50%" valign="top">
<a href="https://merino-ui.com/take-back"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/take-back-dark.webp">
<img alt="A list of steps an assistant took. A cursor drags a line up the list, the steps below it are struck through, and Take back undoes them." src=".github/assets/take-back-light.webp" width="100%">
</picture></a>
<br><a href="https://merino-ui.com/take-back"><b>Take back</b></a> <sup><a href="https://merino-ui.com/items?tier=pro">Pro</a></sup>
<br><sub>Undo what an AI agent did, step by step</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://merino-ui.com/date-picker"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/date-picker-dark.webp">
<img alt="A date field that opens a calendar. The cursor picks next Monday from the shortcuts, then another day from the calendar." src=".github/assets/date-picker-light.webp" width="100%">
</picture></a>
<br><a href="https://merino-ui.com/date-picker"><b>Date picker</b></a>
<br><sub>Quick picks next to a full calendar</sub>
</td>
<td width="50%" valign="top">
<a href="https://merino-ui.com/sleep-goal"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/sleep-goal-dark.webp">
<img alt="A round clock with a coloured band for the night. A cursor turns the whole night later, then moves the wake-up time, and the hours of sleep follow." src=".github/assets/sleep-goal-light.webp" width="100%">
</picture></a>
<br><a href="https://merino-ui.com/sleep-goal"><b>Sleep goal</b></a> <sup><a href="https://merino-ui.com/items?tier=pro">Pro</a></sup>
<br><sub>Bedtime and wake-up on one dial</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://merino-ui.com/short-read"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/short-read-dark.webp">
<img alt="An article with a slider for reading time. As the cursor moves the slider, sentences leave and return until the text fits the time." src=".github/assets/short-read-light.webp" width="100%">
</picture></a>
<br><a href="https://merino-ui.com/short-read"><b>Short read</b></a>
<br><sub>Say how long you have, read that much</sub>
</td>
<td width="50%" valign="top">
<a href="https://merino-ui.com/marbles"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/marbles-dark.webp">
<img alt="Glass tubes, one for each idea, and a tray of ten marbles. The cursor drops marbles into the tubes and the counts below go up." src=".github/assets/marbles-light.webp" width="100%">
</picture></a>
<br><a href="https://merino-ui.com/marbles"><b>Marbles</b></a> <sup><a href="https://merino-ui.com/items?tier=pro">Pro</a></sup>
<br><sub>Spend ten votes by dropping marbles</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://merino-ui.com/latch-button"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/latch-button-dark.webp">
<img alt="Three rows with Add, Follow and Invite buttons. Each press shows that it is saving and settles on Added, Following or Invited." src=".github/assets/latch-button-light.webp" width="100%">
</picture></a>
<br><a href="https://merino-ui.com/latch-button"><b>Latch button</b></a>
<br><sub>One button to follow, save or invite</sub>
</td>
<td width="50%" valign="top">
<a href="https://merino-ui.com/seesaw"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/seesaw-dark.webp">
<img alt="A loan drawn as a seesaw, with the monthly amount on one end and the number of months on the other. The cursor tips it and the interest changes." src=".github/assets/seesaw-light.webp" width="100%">
</picture></a>
<br><a href="https://merino-ui.com/seesaw"><b>Seesaw</b></a> <sup><a href="https://merino-ui.com/items?tier=pro">Pro</a></sup>
<br><sub>Two numbers that pull on each other</sub>
</td>
</tr>
</table>

## Contents

- [Why Merino UI](#why-merino-ui)
- [Install](#install)
- [Usage](#usage)
- [Make it your brand](#make-it-your-brand)
- [Use it with an AI agent](#use-it-with-an-ai-agent)
- [Components](#components)
- [Merino UI Pro](#merino-ui-pro)
- [What is in this repository](#what-is-in-this-repository)
- [Contributing](#contributing)
- [Licence](#licence)

## Why Merino UI

- **You own the code.** An install copies readable TypeScript into your project. There is no runtime
  package of ours to keep up with.
- **Every state is there.** Hover, focus, busy, error, empty and disabled are drawn, not left to you.
- **Checked for everyone.** Each component runs axe on its states and walks its keyboard paths in its
  own tests, and colours are checked against WCAG 2.2 AA in light and dark.
- **Motion with a reason.** Components move on shared durations and easings, and hold still for people
  who ask their system for less motion.
- **Your look, in variables.** Accent, corner radius, density and theme are CSS variables, so you restyle
  without a fork.
- **Written for agents too.** Every item has a page in Markdown that says when to use it and when not
  to, and a skill teaches your agent the rules.

## Install

You need React 19, Tailwind CSS v4 and a project set up for the
[shadcn CLI](https://ui.shadcn.com/docs/cli) (a `components.json` file).

Add one item by its address. The design tokens and everything else it needs come with it:

```sh
npx shadcn@latest add https://merino-ui.com/r/button.json
```

Prefer short names? Register the namespace once in `components.json`:

```json
{
  "registries": {
    "@merino-ui": "https://merino-ui.com/r/{name}.json"
  }
}
```

```sh
npx shadcn@latest add @merino-ui/button @merino-ui/dialog
```

Then import the two token files once, after Tailwind, in your global stylesheet. The message after the
install prints the exact paths for your project:

```css
@import "tailwindcss";
@import "./components/merino-ui/merino-ui.css";
@import "./components/merino-ui/merino-ui-tailwind.css";
```

Items land in `components/merino-ui/` (under `src/` when your project has one) and import each other by
relative paths, so your `tsconfig` stays as it is. More in the
[installation guide](https://merino-ui.com/docs/installation).

## Usage

```tsx
import { LatchButton } from "@/components/merino-ui/latch-button";

export function FollowAuthor({ author }: { author: Author }) {
  return (
    <LatchButton
      subject={author.name}
      pressedLabel="Following"
      releaseLabel="Unfollow"
      defaultPressed={author.followed}
      onAction={(pressed) => saveFollow(author.id, pressed)}
    >
      Follow
    </LatchButton>
  );
}
```

Props, keyboard behaviour, examples and accessibility notes are on each item's page, such as
[Latch button](https://merino-ui.com/latch-button).

## Make it your brand

Everything you see reads CSS variables named `--merino-*`. Set these attributes on `:root`, or on any
element to restyle only what is inside it:

| Attribute         | Values                                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| `data-theme`      | `light`, `dark` (default: follows the system)                                                           |
| `data-accent`     | `neutral` (default), `azure`, `glacier`, `cobalt`, `iris`, `heather`, `rose`, `ember`, `meadow`, `jade` |
| `data-radius`     | `0` to `24` (pixels)                                                                                    |
| `data-density`    | `compact`, `standard`, `comfortable`                                                                    |
| `data-motion`     | `reduced`, `full` (default: follows the system)                                                         |
| `data-scrollbars` | `fine` (default: the browser's own outside the components)                                              |

For your own accent, fonts or single colours, describe the theme in a JSON file and let the token tool
write the CSS. It warns when a text and its background fall under WCAG 2.2 AA. The tool is in this
repository: clone it, run `pnpm install`, then
`pnpm --filter @merino-ui/tokens cli theme <theme.json> -o <theme.css>` with absolute paths. Every token
and the file format are in [docs/tokens.md](docs/tokens.md).

## Use it with an AI agent

Install the skill once. It tells your agent to search the catalog before it writes something new, how
to compose the pieces and what to check before it calls a page done:

```sh
npx shadcn@latest add https://merino-ui.com/r/merino-ui-skill.json
```

It lands in `.claude/skills/merino-ui/` and `.agents/skills/merino-ui/`, where Claude Code, Codex, Gemini
CLI and OpenCode look for skills. Any other agent can read the same facts from plain addresses:

- [`llms.txt`](https://merino-ui.com/llms.txt) lists every item in one line each, and
  [`llms-full.txt`](https://merino-ui.com/llms-full.txt) holds every page.
- `https://merino-ui.com/<item>/markdown` is one item's page in Markdown: when to use it, props, keyboard and
  examples.
- [`catalog.json`](https://merino-ui.com/catalog.json) is the index for tools, and `https://merino-ui.com/r/<item>.json` the
  installable item with its source.

## Components

83 free components and 17 motion recipes. Install one by its name:
`npx shadcn@latest add @merino-ui/<name>`.

<details>
<summary><b>Actions</b> (12)</summary>
<br>
<table>
<tr><th align="left">Name</th><th align="left">What it is</th><th align="left">Install name</th></tr>
<tr><td><a href="https://merino-ui.com/async-button"><b>Async button</b></a></td><td>Runs a task and shows working, done or failed on the button itself, at a fixed width</td><td><code>@merino-ui/async-button</code></td></tr>
<tr><td><a href="https://merino-ui.com/button"><b>Button</b></a></td><td>The action control: six looks, three sizes, a loading state that keeps the layout, and a render prop to turn it into a link</td><td><code>@merino-ui/button</code></td></tr>
<tr><td><a href="https://merino-ui.com/button-group"><b>Button group</b></a></td><td>Buttons joined under one frame with hairline dividers, across or down, with an optional text part</td><td><code>@merino-ui/button-group</code></td></tr>
<tr><td><a href="https://merino-ui.com/copy-button"><b>Copy button</b></a></td><td>Copies a value, says Copied for 2 seconds, and says plainly when the clipboard refuses</td><td><code>@merino-ui/copy-button</code></td></tr>
<tr><td><a href="https://merino-ui.com/icon-button"><b>Icon button</b></a></td><td>A square button for one icon: the label names it and fills a tooltip, with an optional key hint</td><td><code>@merino-ui/icon-button</code></td></tr>
<tr><td><a href="https://merino-ui.com/latch-button"><b>Latch button</b></a></td><td>A button that clicks in and stays in, such as Follow, Add or Invite</td><td><code>@merino-ui/latch-button</code></td></tr>
<tr><td><a href="https://merino-ui.com/mobile-app-store-button"><b>Mobile app store button</b></a></td><td>A link to your app in Google Play, the App Store or the Galaxy Store, drawn as that store's own badge: filled or outline, 40 or 48 px high</td><td><code>@merino-ui/mobile-app-store-button</code></td></tr>
<tr><td><a href="https://merino-ui.com/social-button"><b>Social button</b></a></td><td>Sign-in buttons for Google, Apple, Facebook, Microsoft, GitHub, X and Dribbble, in the words, colours and marks each of them publishes</td><td><code>@merino-ui/social-button</code></td></tr>
<tr><td><a href="https://merino-ui.com/split-button"><b>Split button</b></a></td><td>A main action beside a menu of related actions, as two Tab stops, built on the dropdown menu</td><td><code>@merino-ui/split-button</code></td></tr>
<tr><td><a href="https://merino-ui.com/theme-toggle"><b>Theme toggle</b></a></td><td>Chooses system, light or dark in three looks, remembers the choice and sets data-theme</td><td><code>@merino-ui/theme-toggle</code></td></tr>
<tr><td><a href="https://merino-ui.com/toggle"><b>Toggle</b></a></td><td>A button that stays on until pressed again, alone or in a group where one or several stay on</td><td><code>@merino-ui/toggle</code></td></tr>
<tr><td><a href="https://merino-ui.com/toolbar"><b>Toolbar</b></a></td><td>A row of buttons, toggles, groups and links that is one Tab stop with arrow keys, inline or floating</td><td><code>@merino-ui/toolbar</code></td></tr>
</table>
</details>

<details>
<summary><b>AI</b> (4)</summary>
<br>
<table>
<tr><th align="left">Name</th><th align="left">What it is</th><th align="left">Install name</th></tr>
<tr><td><a href="https://merino-ui.com/answer-feedback"><b>Answer feedback</b></a></td><td>Thumbs up or down for an answer; thumbs down asks what was wrong</td><td><code>@merino-ui/answer-feedback</code></td></tr>
<tr><td><a href="https://merino-ui.com/model-picker"><b>Model picker</b></a></td><td>Choose a model from a list with a short note each, and how much effort it should use</td><td><code>@merino-ui/model-picker</code></td></tr>
<tr><td><a href="https://merino-ui.com/prompt-field"><b>Prompt field</b></a></td><td>A text box for asking an AI: grows as you type, holds attached files and tools, and turns Send into Stop</td><td><code>@merino-ui/prompt-field</code></td></tr>
<tr><td><a href="https://merino-ui.com/streaming-answer"><b>Streaming answer</b></a></td><td>An answer that arrives piece by piece, with its status, a calm caret, and Copy and Try again</td><td><code>@merino-ui/streaming-answer</code></td></tr>
</table>
</details>

<details>
<summary><b>Data display</b> (14)</summary>
<br>
<table>
<tr><th align="left">Name</th><th align="left">What it is</th><th align="left">Install name</th></tr>
<tr><td><a href="https://merino-ui.com/avatar"><b>Avatar</b></a></td><td>A person's picture with an initials fallback, optional presence dot, five sizes and an overlapping group with a +N count</td><td><code>@merino-ui/avatar</code></td></tr>
<tr><td><a href="https://merino-ui.com/code-block"><b>Code block</b></a></td><td>Code with a file name, line numbers, marked lines and a Copy button; colours come from your own highlighter</td><td><code>@merino-ui/code-block</code></td></tr>
<tr><td><a href="https://merino-ui.com/credit-card"><b>Credit card</b></a></td><td>A payment card's face with the company, contactless waves, number, holder, expiry date and network mark</td><td><code>@merino-ui/credit-card</code></td></tr>
<tr><td><a href="https://merino-ui.com/description-list"><b>Description list</b></a></td><td>Label and value pairs, such as the facts of an invoice, in one or two columns, as a dl</td><td><code>@merino-ui/description-list</code></td></tr>
<tr><td><a href="https://merino-ui.com/indicator"><b>Indicator</b></a></td><td>A count or dot pinned to a corner of an avatar, icon or button, with text for screen readers</td><td><code>@merino-ui/indicator</code></td></tr>
<tr><td><a href="https://merino-ui.com/kbd"><b>Kbd</b></a></td><td>A key cap for a keyboard shortcut, alone or as a combination: Ctrl K on Windows and ⌘ K on a Mac, picked for the person reading</td><td><code>@merino-ui/kbd</code></td></tr>
<tr><td><a href="https://merino-ui.com/list"><b>List</b></a></td><td>Rows with a leading avatar or icon, a title, a description and trailing actions</td><td><code>@merino-ui/list</code></td></tr>
<tr><td><a href="https://merino-ui.com/rating-badge"><b>Rating badge</b></a></td><td>An award badge: stars, a title and a review count between two laurel branches, plain or in a card, in three sizes</td><td><code>@merino-ui/rating-badge</code></td></tr>
<tr><td><a href="https://merino-ui.com/rating-stars"><b>Rating stars</b></a></td><td>A rating from 0 to 5 as five soft stars, half stars included, in three sizes and colours, read out as one sentence</td><td><code>@merino-ui/rating-stars</code></td></tr>
<tr><td><a href="https://merino-ui.com/stat"><b>Stat</b></a></td><td>A labelled figure with an optional change that can mark a rise as bad news, a comparison note, a definition tooltip and a loading state; StatGroup lines several up between hairlines</td><td><code>@merino-ui/stat</code></td></tr>
<tr><td><a href="https://merino-ui.com/table"><b>Table</b></a></td><td>A basic styled table with a focusable scroll area, sticky header, striped rows and numeric columns</td><td><code>@merino-ui/table</code></td></tr>
<tr><td><a href="https://merino-ui.com/tag"><b>Tag</b></a></td><td>A label for a topic, person or filter, with an optional colour dot and a remove button named for it</td><td><code>@merino-ui/tag</code></td></tr>
<tr><td><a href="https://merino-ui.com/timeline"><b>Timeline</b></a></td><td>Events in order, each with a time and a state dot, joined by a rail</td><td><code>@merino-ui/timeline</code></td></tr>
<tr><td><a href="https://merino-ui.com/tree-view"><b>Tree view</b></a></td><td>Nested rows, such as folders and files, that open and close; one row can be current</td><td><code>@merino-ui/tree-view</code></td></tr>
</table>
</details>

<details>
<summary><b>Disclosure</b> (2)</summary>
<br>
<table>
<tr><th align="left">Name</th><th align="left">What it is</th><th align="left">Install name</th></tr>
<tr><td><a href="https://merino-ui.com/accordion"><b>Accordion</b></a></td><td>A stack of headings that each reveal a panel, one at a time or several together, with a smooth height animation</td><td><code>@merino-ui/accordion</code></td></tr>
<tr><td><a href="https://merino-ui.com/collapsible"><b>Collapsible</b></a></td><td>One trigger that folds a single region open and closed, using the fold-open motion recipe</td><td><code>@merino-ui/collapsible</code></td></tr>
</table>
</details>

<details>
<summary><b>Feedback</b> (11)</summary>
<br>
<table>
<tr><th align="left">Name</th><th align="left">What it is</th><th align="left">Install name</th></tr>
<tr><td><a href="https://merino-ui.com/alert"><b>Alert</b></a></td><td>An inline message with a tone, an icon, a title, a description and optional actions, shown in the flow of the page</td><td><code>@merino-ui/alert</code></td></tr>
<tr><td><a href="https://merino-ui.com/badge"><b>Badge</b></a></td><td>A small label for a status, category or count, with eight statuses that carry their own icon, nine label colours and three weights, that can render as a link</td><td><code>@merino-ui/badge</code></td></tr>
<tr><td><a href="https://merino-ui.com/banner"><b>Banner</b></a></td><td>A notice across the full width of the top of a page, with a tone, an optional action and a close button whose memory the caller decides</td><td><code>@merino-ui/banner</code></td></tr>
<tr><td><a href="https://merino-ui.com/empty-state"><b>Empty state</b></a></td><td>A placeholder for a list, table or page with nothing to show: an icon, a title, a short explanation and the next step</td><td><code>@merino-ui/empty-state</code></td></tr>
<tr><td><a href="https://merino-ui.com/meter"><b>Meter</b></a></td><td>A level within a known range, such as storage used, with a label, value text and optional named segments</td><td><code>@merino-ui/meter</code></td></tr>
<tr><td><a href="https://merino-ui.com/progress"><b>Progress</b></a></td><td>Progress for work with a known or unknown length, as a horizontal bar or a ring, with an optional label and value</td><td><code>@merino-ui/progress</code></td></tr>
<tr><td><a href="https://merino-ui.com/skeleton"><b>Skeleton</b></a></td><td>A quiet placeholder block, text lines or circle that holds the shape of content while it loads</td><td><code>@merino-ui/skeleton</code></td></tr>
<tr><td><a href="https://merino-ui.com/spinner"><b>Spinner</b></a></td><td>A turning arc for work of unknown length, named for screen readers and still under reduced motion</td><td><code>@merino-ui/spinner</code></td></tr>
<tr><td><a href="https://merino-ui.com/status-dot"><b>Status dot</b></a></td><td>A small coloured dot with an accessible label that shows a status at a glance</td><td><code>@merino-ui/status-dot</code></td></tr>
<tr><td><a href="https://merino-ui.com/steps"><b>Steps</b></a></td><td>Numbered steps that say where a person is in a flow: done, current and next, with links back to done steps</td><td><code>@merino-ui/steps</code></td></tr>
<tr><td><a href="https://merino-ui.com/toast"><b>Toast</b></a></td><td>Short, non-blocking notifications with five tones, an optional action, timeouts, a limit, swipe to dismiss and a promise call that follows one task from working to done or failed, announced politely to screen readers</td><td><code>@merino-ui/toast</code></td></tr>
</table>
</details>

<details>
<summary><b>Forms</b> (19)</summary>
<br>
<table>
<tr><th align="left">Name</th><th align="left">What it is</th><th align="left">Install name</th></tr>
<tr><td><a href="https://merino-ui.com/calendar"><b>Calendar</b></a></td><td>A month grid for picking one date, with arrow, Page Up, Page Down, Home and End keys, min, max and disabled days, and month names, digits and week start from the locale</td><td><code>@merino-ui/calendar</code></td></tr>
<tr><td><a href="https://merino-ui.com/checkbox"><b>Checkbox</b></a></td><td>A box that is checked, unchecked or mixed, with optional label and description, plus a group that collects a list of values</td><td><code>@merino-ui/checkbox</code></td></tr>
<tr><td><a href="https://merino-ui.com/choice-cards"><b>Choice cards</b></a></td><td>A radio or checkbox group drawn as cards, each with a title, a hint and an optional price</td><td><code>@merino-ui/choice-cards</code></td></tr>
<tr><td><a href="https://merino-ui.com/code-editor"><b>Code editor</b></a></td><td>A text box that colours code as people type, with places to fill in, Tab that indents without trapping the keyboard, line numbers and Copy</td><td><code>@merino-ui/code-editor</code></td></tr>
<tr><td><a href="https://merino-ui.com/code-field"><b>Code field</b></a></td><td>A one-time code input with one box per character; pasting a whole code fills every box</td><td><code>@merino-ui/code-field</code></td></tr>
<tr><td><a href="https://merino-ui.com/combobox"><b>Combobox</b></a></td><td>A text input that filters a list of options as you type and lets you pick one, with label, empty state, help text and error message</td><td><code>@merino-ui/combobox</code></td></tr>
<tr><td><a href="https://merino-ui.com/date-picker"><b>Date picker</b></a></td><td>A text field that reads a date typed in the locale's order, with a calendar button that opens Calendar in a popover and optional quick chips such as Today and Next Monday</td><td><code>@merino-ui/date-picker</code></td></tr>
<tr><td><a href="https://merino-ui.com/field"><b>Field</b></a></td><td>Gives any control or group of controls a label, a hint and an error, built on Base UI Field and Fieldset</td><td><code>@merino-ui/field</code></td></tr>
<tr><td><a href="https://merino-ui.com/number-field"><b>Number field</b></a></td><td>A number input with minus and plus buttons, an optional unit after the value, min, max and step, built on Base UI Number Field</td><td><code>@merino-ui/number-field</code></td></tr>
<tr><td><a href="https://merino-ui.com/password-field"><b>Password field</b></a></td><td>A password input with a reveal toggle, and opt-in live rules, a four-step strength meter with a next step, and Suggest one with Copy</td><td><code>@merino-ui/password-field</code></td></tr>
<tr><td><a href="https://merino-ui.com/photo-cropper"><b>Photo cropper</b></a></td><td>Move, zoom, turn and straighten a photo inside a round or square frame, or press both eyes and let it level, centre and size itself</td><td><code>@merino-ui/photo-cropper</code></td></tr>
<tr><td><a href="https://merino-ui.com/radio-group"><b>Radio group</b></a></td><td>A set of mutually exclusive options with a legend, optional descriptions, vertical or horizontal layout and arrow key navigation</td><td><code>@merino-ui/radio-group</code></td></tr>
<tr><td><a href="https://merino-ui.com/search-field"><b>Search field</b></a></td><td>A search input with a search icon, a clear button and an optional key hint that focuses it from anywhere on the page</td><td><code>@merino-ui/search-field</code></td></tr>
<tr><td><a href="https://merino-ui.com/select"><b>Select</b></a></td><td>A dropdown for choosing one option from a list, with label, groups, placeholder, help text and error message</td><td><code>@merino-ui/select</code></td></tr>
<tr><td><a href="https://merino-ui.com/slider"><b>Slider</b></a></td><td>A precise slider for one value or a range, with a value readout, three sizes, vertical orientation and full keyboard control</td><td><code>@merino-ui/slider</code></td></tr>
<tr><td><a href="https://merino-ui.com/switch"><b>Switch</b></a></td><td>An on and off control for a setting that applies at once, with optional label and description</td><td><code>@merino-ui/switch</code></td></tr>
<tr><td><a href="https://merino-ui.com/text-field"><b>Text field</b></a></td><td>A single-line text input with label, help text, error message, adornments and three sizes, wired for assistive technology</td><td><code>@merino-ui/text-field</code></td></tr>
<tr><td><a href="https://merino-ui.com/textarea"><b>Textarea</b></a></td><td>A multi-line text input with label, help text, error message, optional live character count and automatic growth</td><td><code>@merino-ui/textarea</code></td></tr>
<tr><td><a href="https://merino-ui.com/time-field"><b>Time field</b></a></td><td>A time of day you can type or pick: 930 becomes 09:30, the list steps by 15 minutes unless you set step, and the clock is 12-hour or 24-hour by locale</td><td><code>@merino-ui/time-field</code></td></tr>
</table>
</details>

<details>
<summary><b>Layout</b> (5)</summary>
<br>
<table>
<tr><th align="left">Name</th><th align="left">What it is</th><th align="left">Install name</th></tr>
<tr><td><a href="https://merino-ui.com/backdrop"><b>Backdrop</b></a></td><td>A picture with a readable glass panel on it: blur, three strengths, and a solid fallback where glass would be hard to read</td><td><code>@merino-ui/backdrop</code></td></tr>
<tr><td><a href="https://merino-ui.com/card"><b>Card</b></a></td><td>A surface that groups related content: header, photo, content and footer parts, words and chips on a photo, facts, progress, three looks, link or button behaviour and a link that the whole card follows</td><td><code>@merino-ui/card</code></td></tr>
<tr><td><a href="https://merino-ui.com/resizable-panels"><b>Resizable panels</b></a></td><td>Two or more panels side by side or stacked, with handles you drag or move with the arrow keys</td><td><code>@merino-ui/resizable-panels</code></td></tr>
<tr><td><a href="https://merino-ui.com/scroll-area"><b>Scroll area</b></a></td><td>A box that scrolls the browser's own way under a slim scrollbar with a thumb you can drag, and fades softly where there is more to see</td><td><code>@merino-ui/scroll-area</code></td></tr>
<tr><td><a href="https://merino-ui.com/separator"><b>Separator</b></a></td><td>A hairline that divides content, horizontal or vertical, with an optional label such as &quot;or continue with email&quot;</td><td><code>@merino-ui/separator</code></td></tr>
</table>
</details>

<details>
<summary><b>Navigation</b> (6)</summary>
<br>
<table>
<tr><th align="left">Name</th><th align="left">What it is</th><th align="left">Install name</th></tr>
<tr><td><a href="https://merino-ui.com/back-to-top"><b>Back to top</b></a></td><td>A round button that returns a page or a scroll container to its top; its edge is a ring that fills as you scroll and closes at the end</td><td><code>@merino-ui/back-to-top</code></td></tr>
<tr><td><a href="https://merino-ui.com/breadcrumb"><b>Breadcrumb</b></a></td><td>Shows where the current page sits in a hierarchy as a trail of links, and folds the middle of a long trail into a menu</td><td><code>@merino-ui/breadcrumb</code></td></tr>
<tr><td><a href="https://merino-ui.com/navigation-menu"><b>Navigation menu</b></a></td><td>A row of links and buttons for a site's main navigation, where a button opens a panel of links that each carry a short description</td><td><code>@merino-ui/navigation-menu</code></td></tr>
<tr><td><a href="https://merino-ui.com/on-this-page"><b>On this page</b></a></td><td>A list of a page's headings that marks the section in view and glides a 2 px line to it as the page scrolls, bending in beside sub-headings</td><td><code>@merino-ui/on-this-page</code></td></tr>
<tr><td><a href="https://merino-ui.com/pagination"><b>Pagination</b></a></td><td>Page navigation with previous and next, numbered pages and ellipses that keep the same width while you page</td><td><code>@merino-ui/pagination</code></td></tr>
<tr><td><a href="https://merino-ui.com/tabs"><b>Tabs</b></a></td><td>Switches between related panels of content with an underline or pill list, a sliding indicator, arrow key navigation, horizontal or vertical layout and an optional More menu that holds the tabs without room</td><td><code>@merino-ui/tabs</code></td></tr>
</table>
</details>

<details>
<summary><b>Overlays</b> (8)</summary>
<br>
<table>
<tr><th align="left">Name</th><th align="left">What it is</th><th align="left">Install name</th></tr>
<tr><td><a href="https://merino-ui.com/alert-dialog"><b>Alert dialog</b></a></td><td>A modal that asks one question before an action goes ahead</td><td><code>@merino-ui/alert-dialog</code></td></tr>
<tr><td><a href="https://merino-ui.com/context-menu"><b>Context menu</b></a></td><td>A menu of commands for one area, opened with a right click, a long press or the keyboard's context-menu key, with the same item parts as the dropdown menu</td><td><code>@merino-ui/context-menu</code></td></tr>
<tr><td><a href="https://merino-ui.com/dialog"><b>Dialog</b></a></td><td>A modal dialog with focus trap, scroll lock, Escape to close and focus return, built from small parts you compose</td><td><code>@merino-ui/dialog</code></td></tr>
<tr><td><a href="https://merino-ui.com/drawer"><b>Drawer</b></a></td><td>A panel that slides in from the edge of the screen, modal with focus trap, scroll lock, Escape and swipe to dismiss, built from small parts you compose</td><td><code>@merino-ui/drawer</code></td></tr>
<tr><td><a href="https://merino-ui.com/dropdown-menu"><b>Dropdown menu</b></a></td><td>A menu of commands opened from a button, with arrow-key navigation, typeahead, checkbox and radio items, nested menus and focus return, built from small parts you compose</td><td><code>@merino-ui/dropdown-menu</code></td></tr>
<tr><td><a href="https://merino-ui.com/hover-card"><b>Hover card</b></a></td><td>A small card that previews what a link points to</td><td><code>@merino-ui/hover-card</code></td></tr>
<tr><td><a href="https://merino-ui.com/popover"><b>Popover</b></a></td><td>A floating panel anchored to a trigger, with collision-aware placement, Escape and outside-click dismissal and focus return, built from small parts you compose</td><td><code>@merino-ui/popover</code></td></tr>
<tr><td><a href="https://merino-ui.com/tooltip"><b>Tooltip</b></a></td><td>A short label that appears when a control is hovered or focused, positioned beside it and never taking focus</td><td><code>@merino-ui/tooltip</code></td></tr>
</table>
</details>

<details>
<summary><b>Signature</b> (2)</summary>
<br>
<table>
<tr><th align="left">Name</th><th align="left">What it is</th><th align="left">Install name</th></tr>
<tr><td><a href="https://merino-ui.com/beam"><b>Beam</b></a></td><td>Lines between any elements you place yourself, with a light that runs along them, round every element it reaches and on along the next line</td><td><code>@merino-ui/beam</code></td></tr>
<tr><td><a href="https://merino-ui.com/short-read"><b>Short read</b></a></td><td>Text as long as the reader's time: a slider shows the marked sentences that fit, and the words that stay glide to their new place</td><td><code>@merino-ui/short-read</code></td></tr>
</table>
</details>

<details>
<summary><b>Motion recipes</b> (17)</summary>
<br>
<table>
<tr><th align="left">Name</th><th align="left">What it is</th><th align="left">Install name</th></tr>
<tr><td><a href="https://merino-ui.com/busy-button"><b>Busy button</b></a></td><td>A submit control swaps its label for three pulsing dots while work runs, without changing its width</td><td><code>@merino-ui/busy-button</code></td></tr>
<tr><td><a href="https://merino-ui.com/check-draw"><b>Check draw</b></a></td><td>A check mark draws itself in two strokes when something is confirmed</td><td><code>@merino-ui/check-draw</code></td></tr>
<tr><td><a href="https://merino-ui.com/drag-glide"><b>Drag and glide</b></a></td><td>Content is dragged with a mouse or pen, then glides to rest or to a snap point without overshooting</td><td><code>@merino-ui/drag-glide</code></td></tr>
<tr><td><a href="https://merino-ui.com/error-nudge"><b>Error nudge</b></a></td><td>A field shakes sideways once when its entry is rejected, so a failure is noticed without a pop-up</td><td><code>@merino-ui/error-nudge</code></td></tr>
<tr><td><a href="https://merino-ui.com/fold-open"><b>Fold open</b></a></td><td>A region unfolds to its natural height and folds back, pushing what is below it</td><td><code>@merino-ui/fold-open</code></td></tr>
<tr><td><a href="https://merino-ui.com/grow-from-trigger"><b>Grow from trigger</b></a></td><td>A popup scales and fades out of the control that opened it, and back into it when it closes</td><td><code>@merino-ui/grow-from-trigger</code></td></tr>
<tr><td><a href="https://merino-ui.com/icon-swap"><b>Icon swap</b></a></td><td>Two icons share one spot and trade places with a quick scale, blur and fade</td><td><code>@merino-ui/icon-swap</code></td></tr>
<tr><td><a href="https://merino-ui.com/list-enter-leave"><b>List enter and leave</b></a></td><td>Rows grow in when added and shrink out when removed, so the rows around them glide instead of jump</td><td><code>@merino-ui/list-enter-leave</code></td></tr>
<tr><td><a href="https://merino-ui.com/number-tick"><b>Number tick</b></a></td><td>Each digit of a number rolls to its new value, so a changing count reads as a change and not a flicker</td><td><code>@merino-ui/number-tick</code></td></tr>
<tr><td><a href="https://merino-ui.com/press"><b>Press</b></a></td><td>Any pressable surface scales down slightly while held and springs back on release</td><td><code>@merino-ui/press</code></td></tr>
<tr><td><a href="https://merino-ui.com/reorder-glide"><b>Reorder glide</b></a></td><td>Items that change place glide to their new position instead of teleporting</td><td><code>@merino-ui/reorder-glide</code></td></tr>
<tr><td><a href="https://merino-ui.com/rise-in"><b>Rise in</b></a></td><td>Content fades up into place on the enter spring when it mounts, optionally staggered by an index, and leaves faster</td><td><code>@merino-ui/rise-in</code></td></tr>
<tr><td><a href="https://merino-ui.com/skeleton-reveal"><b>Skeleton reveal</b></a></td><td>Placeholders fade out while the real content fades in over them, in the same space</td><td><code>@merino-ui/skeleton-reveal</code></td></tr>
<tr><td><a href="https://merino-ui.com/slide-from-edge"><b>Slide from edge</b></a></td><td>A panel slides in from the left, right, top or bottom edge and back out the same way</td><td><code>@merino-ui/slide-from-edge</code></td></tr>
<tr><td><a href="https://merino-ui.com/sliding-indicator"><b>Sliding indicator</b></a></td><td>A bar under the active tab or link glides to the next one instead of jumping</td><td><code>@merino-ui/sliding-indicator</code></td></tr>
<tr><td><a href="https://merino-ui.com/step-forward-back"><b>Step forward and back</b></a></td><td>A multi-step flow slides the next step in from the right and the previous one in from the left</td><td><code>@merino-ui/step-forward-back</code></td></tr>
<tr><td><a href="https://merino-ui.com/text-swap"><b>Text swap</b></a></td><td>Changing text fades and blurs out while the new text fades in over it, in the same spot</td><td><code>@merino-ui/text-swap</code></td></tr>
</table>
</details>

## Merino UI Pro

68 more components, 31 blocks, 18 whole screens and 8 motion
recipes, among them the pieces marked Pro above. Each has a page with a
[live preview](https://merino-ui.com/items?tier=pro). Pro has its [own licence](https://merino-ui.com/licence), and its source
is not in this repository.

## What is in this repository

The free set as of release **0.10.0**: its source, tests and the built registry. The
[changelog](CHANGELOG.md) says what changed.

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

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, including how pull
requests are handled, and report security problems as [SECURITY.md](SECURITY.md) describes. For questions
about the project, write to christophe.verheyen@gmail.com.

## Licence

[MIT](LICENSE). Use, change and ship everything in this repository in any project.

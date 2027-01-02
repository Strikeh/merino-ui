# Merino UI agent skill

> Agent skill for building with Merino UI: a workflow over the MCP tools or the site's text catalog, a page guide, rules for design, motion, accessibility, composition and look, a review checklist, and a short instruction block for AGENTS.md or CLAUDE.md.

Item `merino-ui-skill`, kind foundation, category `foundation`, free (MIT).

## When to use

- Once per project, when an AI agent (Claude Code, Codex, Grok Build) will build UI with Merino UI.
- To make an agent search the catalog, install through one command and review its own work.

## When not to use

- A project with no AI agent; the skill is plain markdown and does nothing at runtime.
- To grant access to Pro items; the skill never carries Pro source and tells agents not to reconstruct it.

## Install

```sh
npx shadcn@latest add @merino-ui/merino-ui-skill
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/merino-ui-skill.json
```

Files land in `.claude/skills/merino-ui/` and `.agents/skills/merino-ui/` at the project root, not in `components/merino-ui/`.

The skill is in .claude/skills/merino-ui/ and .agents/skills/merino-ui/. Add the block in its INSTRUCTIONS.md to your AGENTS.md or CLAUDE.md. Connect the Merino UI MCP server if you have it; without it the skill uses the site's text catalog and the shadcn CLI.

## Usage

```sh
npx shadcn@latest add @merino-ui/merino-ui-skill
cat .agents/skills/merino-ui/INSTRUCTIONS.md >> AGENTS.md
```

## API

No props.

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- The skill's accessibility reference tells agents to label controls, keep focus visible and respect reduced motion.

## Motion

Not applicable: markdown files only.

## Responsive

Not applicable: markdown files only.

## Notes for AI

- The same files land in .claude/skills/merino-ui/ and .agents/skills/merino-ui/, so Claude Code, Codex, Gemini CLI, OpenCode, Grok Build and other agents that read either folder find the skill. For an agent that reads neither, paste INSTRUCTIONS.md into its rules file.
- SKILL.md says never to reconstruct a Pro item; follow it.

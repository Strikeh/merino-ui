/**
 * The docs site's pages under /docs, in the order llms.txt lists them and the sidebar's Docs section
 * too, which leaves out the changelog: that has a row of its own. Here rather than in apps/docs because
 * llms.txt, built from this package, links each one and the public repository builds it without
 * the site.
 */
export const DOCS_PAGES = [
  {
    slug: "introduction",
    title: "Introduction",
    description: "What Merino UI is, how the library is organised and how free and Pro differ.",
  },
  {
    slug: "installation",
    title: "Installation",
    description: "Add the registry, install your first item and import the tokens.",
  },
  {
    slug: "updating",
    title: "Updating an item",
    description:
      "Review and apply updates to an installed item without losing track of your edits.",
  },
  {
    slug: "theming",
    title: "Theming and customisation",
    description: "Tokens, accents, radius and density, and how to override them.",
  },
  {
    slug: "theme",
    title: "Theme",
    description: "Where to set your brand colour, fonts, corners and spacing.",
  },
  {
    slug: "motion",
    title: "Motion system",
    description: "Durations, easings, springs, feels and reduced motion.",
  },
  {
    slug: "which-chart",
    title: "Which chart when",
    description:
      "Choose between line, bar, donut and pie charts, radial charts and gauges, and when bars read best.",
  },
  {
    slug: "ai-and-mcp",
    title: "AI and MCP",
    description:
      "Connect an agent with llms.txt or the shadcn MCP server today; a Merino UI MCP server is being built.",
  },
  {
    slug: "changelog",
    title: "Changelog",
    description: "Every release of Merino UI, newest first, with the items each one changed.",
  },
  {
    slug: "connect-pro",
    title: "Connect to Pro",
    description: "Sign in to Pro from Claude Code, Grok Build, VS Code or Codex.",
  },
] as const;

export type DocsSlug = (typeof DOCS_PAGES)[number]["slug"];

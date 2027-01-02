/**
 * The guides under /guides, in the order each group of the index lists them. Here rather than in
 * apps/docs because llms.txt, built from this package, names each guide and the public repository
 * builds it without the site.
 */

/** The index's groups, by what the reader wants to do, in its order. */
export const GUIDE_GROUPS = [
  { id: "agent", title: "Work with an agent" },
  { id: "build", title: "Build a part" },
  { id: "yours", title: "Make it yours" },
  { id: "everyone", title: "Work for everyone" },
] as const;

export interface GuidePage {
  slug: string;
  group: (typeof GUIDE_GROUPS)[number]["id"];
  title: string;
  description: string;
  /** The index row's short title and one line. */
  row: string;
  line: string;
  /** The free item whose still stands for the result. */
  still: string;
  /** The still already fills its frame, so the row does not enlarge it. */
  whole?: boolean;
  /** Once a blog article: its /blog address redirects here and stays its id in the feed. */
  movedFromBlog?: boolean;
  /** Written but not published: no list, file or address of the live site names it. */
  draft?: boolean;
}

const ALL: readonly GuidePage[] = [
  {
    slug: "let-your-agent-install-ui-mcp",
    group: "agent",
    title: "An MCP server for UI components: let your agent install them",
    description:
      "How an AI agent finds and installs React components through an MCP server and llms.txt, shown with a recorded session, the real files and our retrieval check.",
    row: "An MCP server for UI components",
    line: "Let your agent find, read and install parts by itself.",
    still: "code-block",
    movedFromBlog: true,
  },
  {
    slug: "take-the-generated-look-out-of-a-page",
    group: "agent",
    title: "How to take the generated look out of a page",
    description:
      "Fixes for the habits that make a generated interface look unfinished, with live before and after examples from free React components, and when to break each rule.",
    row: "Take the generated look out of a page",
    line: "The signs people notice first, each with its repair.",
    still: "card",
    whole: true,
    movedFromBlog: true,
  },
  {
    slug: "dark-mode-without-flash",
    group: "build",
    title: "Dark mode in Next.js and Vite, without the white flash",
    description:
      "Add dark mode to a Next.js or Vite app: follow the system, keep the visitor's choice, read it before the first paint so no white flash shows, and let Tailwind's dark classes follow.",
    row: "Dark mode in Next.js and Vite, without the white flash",
    line: "Follow the system, keep the visitor’s choice and open in the right theme.",
    still: "theme-toggle",
    draft: true,
  },
  {
    slug: "accessible-react-dialog",
    group: "build",
    title: "Accessible React dialog: focus, Escape, scroll lock and focus return",
    description:
      "How to build an accessible React dialog: where focus goes on open, how Tab and Escape behave, locking page scroll and returning focus, with the real source and test output.",
    row: "An accessible React dialog",
    line: "Where focus goes, what Escape does, and why the page behind stops scrolling.",
    still: "dialog",
    movedFromBlog: true,
  },
  {
    slug: "tokens-for-accent-radius-density",
    group: "yours",
    title: "Design tokens for accent, radius and density with Tailwind v4",
    description:
      "How to build design tokens with Tailwind v4: CSS variables, @theme inline and data attributes that switch accent, radius and density on any container, with a live demo.",
    row: "Design tokens for accent, radius and density",
    line: "Change three values and every part follows, in Tailwind CSS v4.",
    still: "slider",
    movedFromBlog: true,
  },
  {
    slug: "durations-easings-and-springs",
    group: "yours",
    title: "Animation duration and easing tokens: durations, easings and springs",
    description:
      "How to turn animation duration, easing and spring values into design tokens, with the real tokens, the physics behind a CSS spring and the tests that keep them from drifting.",
    row: "Animation duration and easing tokens",
    line: "One set of durations and curves for every movement.",
    still: "sliding-indicator",
    movedFromBlog: true,
  },
  {
    slug: "reduced-motion-in-react",
    group: "everyone",
    title: "Reduced motion in React: honour prefers-reduced-motion in components",
    description:
      "How to support reduced motion in React: what to remove, what to keep, and how to do it in CSS, with a hook and in tests, shown on working motion recipes.",
    row: "Reduced motion in React",
    line: "What to remove, what to keep, and how to test it.",
    still: "switch",
    movedFromBlog: true,
  },
  {
    slug: "aa-contrast-in-light-and-dark",
    group: "everyone",
    title: "WCAG AA contrast in light and dark mode: how Merino tests every pair",
    description:
      "How to keep WCAG AA contrast in dark mode as well as light: every text and surface pair, 78 accent hues and both themes, checked in CI, with the real output and a live measurement.",
    row: "WCAG AA contrast in light and dark mode",
    line: "Check every text and surface pair in both themes.",
    still: "badge",
    movedFromBlog: true,
  },
];

export const GUIDE_PAGES = ALL.filter((page) => !page.draft);

/** The published guides and the drafts, for an author's preview. */
export const ALL_GUIDE_PAGES = ALL;

export function guidePage(slug: string): Pick<GuidePage, "slug" | "title" | "description"> {
  const page = ALL.find((p) => p.slug === slug);
  if (!page) throw new Error(`no guide named "${slug}" in guide-pages.ts`);
  return { slug, title: page.title, description: page.description };
}

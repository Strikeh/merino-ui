/**
 * Components take every duration, easing, distance and scale from a motion token
 * (`duration-(--merino-dur-fast)`, `scale-(--merino-press-scale)`). The tokens carry the
 * reduced-motion branch, so a raw value would keep moving for a user who asked it not to.
 */

const rules: ReadonlyArray<{ why: string; pattern: RegExp }> = [
  { why: "raw duration or delay utility", pattern: /(?<![\w-])(?:duration|delay)-(?:\d|\[)/ },
  { why: "raw easing utility", pattern: /(?<![\w-])ease-(?:linear|in|out|in-out|\[)/ },
  { why: "raw time value", pattern: /(?<![A-Za-z0-9.#-])\d+(?:\.\d+)?m?s(?![\w-])/ },
  { why: "raw easing function", pattern: /\b(?:cubic-bezier|steps)\(/ },
  {
    why: "raw scale, translate or rotate utility",
    pattern:
      /(?<![\w-])-?(?:scale|translate-[xy]|translate|rotate)-(?:\d|\[(?!(?:calc\()?var\(--merino))/,
  },
  {
    why: "Tailwind animation other than spin or none",
    pattern: /\banimate-(?!spin\b|none\b)[\w[]/,
  },
];

const SPIN_DURATION_TOKEN = "[animation-duration:calc(var(--merino-";

export interface MotionViolation {
  line: number;
  why: string;
  text: string;
}

function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/(^|[^:"'`])\/\/.*$/gm, (_, lead: string) => lead);
}

/** Motion the foundation tokens do not own: raw values, and JS animation with no reduced branch. */
export function findRawMotion(source: string): MotionViolation[] {
  const out: MotionViolation[] = [];
  const stripped = stripComments(source);
  stripped.split("\n").forEach((text, index) => {
    for (const { why, pattern } of rules) {
      const match = pattern.exec(text);
      if (match) out.push({ line: index + 1, why, text: match[0] });
    }
  });
  // Tailwind's spin keyframes run for one second; the token duration must replace that.
  if (/\banimate-spin\b/.test(stripped) && !stripped.includes(SPIN_DURATION_TOKEN)) {
    out.push({
      line: 1,
      why: "animate-spin without a token duration",
      text: "animate-spin",
    });
  }
  const importsMotion = /from\s+["'](?:motion|motion\/react|framer-motion)["']/.test(stripped);
  if (importsMotion && !/\b(?:usePrefersReducedMotion|useReducedMotion)\b/.test(stripped)) {
    out.push({ line: 1, why: "JS motion with no reduced-motion branch", text: "motion import" });
  }
  return out;
}

import { describe, expect, it } from "vitest";
import { findRawMotion } from "../src/lint-motion.js";

const whys = (source: string) => findRawMotion(source).map((v) => v.why);

describe("findRawMotion", () => {
  it("accepts the token forms the components use", () => {
    const source = `
      "transition-[background-color] duration-(--merino-dur-fast) ease-(--merino-ease-standard)"
      "active:scale-(--merino-press-scale) active:translate-y-(--merino-press-y)"
      "data-starting-style:translate-y-[calc(var(--merino-enter-y)*4)]"
      "translate-x-[calc(var(--merino-switch-w)-var(--merino-switch-h))]"
      "[transition:transform_var(--merino-spring-toggle)]"
    `;
    expect(whys(source)).toEqual([]);
  });

  it("rejects a raw duration, delay, easing and time value", () => {
    expect(whys('"duration-150"')).toEqual(["raw duration or delay utility"]);
    expect(whys('"delay-75"')).toEqual(["raw duration or delay utility"]);
    expect(whys('"ease-in-out"')).toEqual(["raw easing utility"]);
    expect(whys('"[transition:opacity_200ms]"')).toEqual(["raw time value"]);
    expect(whys('"[transition-timing-function:cubic-bezier(0.2,0,0,1)]"')).toEqual([
      "raw easing function",
    ]);
  });

  it("rejects a raw scale or translate distance", () => {
    expect(whys('"active:scale-95"')).toEqual(["raw scale, translate or rotate utility"]);
    expect(whys('"translate-y-[6px]"')).toEqual(["raw scale, translate or rotate utility"]);
  });

  it("allows animate-spin only when a token sets its duration", () => {
    expect(whys('"animate-spin"')).toContain("animate-spin without a token duration");
    expect(whys('"animate-spin [animation-duration:calc(var(--merino-dur-slow)*5)]"')).toEqual([]);
    expect(whys('"animate-bounce"')).toContain("Tailwind animation other than spin or none");
  });

  it("requires a reduced-motion check beside JS animation", () => {
    expect(whys('import { animate } from "motion";')).toEqual([
      "JS motion with no reduced-motion branch",
    ]);
    expect(
      whys('import { animate } from "motion";\nconst reduced = usePrefersReducedMotion();'),
    ).toEqual([]);
  });

  it("ignores a value named only in a comment", () => {
    expect(whys("// was duration-200 before the tokens\nconst a = 1;")).toEqual([]);
  });
});

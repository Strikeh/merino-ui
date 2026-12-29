import { analyseMotionCss } from "../../tooling/registry/src/lint-motion-css";

/** The properties a recipe's stylesheet transitions or animates, sorted. */
export function animatedProperties(css: string): string[] {
  return [...analyseMotionCss(css).animated].sort();
}

/** Whether the stylesheet answers the system setting and the foundation's data-motion switch. */
export function reducedBranches(css: string): { systemSetting: boolean; attribute: boolean } {
  const analysis = analyseMotionCss(css);
  return { systemSetting: analysis.hasReducedMedia, attribute: analysis.hasReducedAttribute };
}

/** A stand-in for a running CSS animation that the test finishes or cancels by hand. */
export function controllableAnimation(animationName = "merino-list-leave"): {
  animation: Animation;
  finish: () => void;
  cancel: () => void;
} {
  let settle!: { finish: () => void; cancel: () => void };
  const finished = new Promise<Animation>((resolve, reject) => {
    settle = {
      finish: () => resolve(animation),
      cancel: () => reject(new DOMException("cancelled")),
    };
  });
  const animation = { playState: "running", finished, animationName } as unknown as Animation;
  return { animation, ...settle };
}

/** Makes every element report the given animations until the returned function restores jsdom's lack of them. */
export function stubGetAnimations(animations: Animation[]): () => void {
  const proto = HTMLElement.prototype as unknown as { getAnimations?: () => Animation[] };
  const before = proto.getAnimations;
  proto.getAnimations = () => animations;
  return () => {
    if (before) proto.getAnimations = before;
    else delete proto.getAnimations;
  };
}

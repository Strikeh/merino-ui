"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { usePrefersReducedMotion } from "@merino-ui/core";

/** Where the photo lies on the stage: the photo point in the middle, screen pixels per photo pixel, degrees. */
export interface View {
  x: number;
  y: number;
  s: number;
  t: number;
}

interface Curve {
  ms: number;
  at: (progress: number) => number;
}

/** The layout spring of the foundation as its CSS says it: "272ms linear(0, …, 1)". */
export function springCurve(value: string): Curve {
  const duration = /(\d*\.?\d+)(m?s)\b/.exec(value);
  const points = /linear\(([^)]*)\)/.exec(value)?.[1]?.split(",").map(Number.parseFloat) ?? [0, 1];
  return {
    ms: duration ? Number(duration[1]) * (duration[2] === "s" ? 1000 : 1) : 0,
    at: (progress) => {
      const place = Math.min(1, Math.max(0, progress)) * (points.length - 1);
      const index = Math.min(points.length - 2, Math.floor(place));
      const [a, b] = [points[index]!, points[index + 1]!];
      return a + (b - a) * (place - index);
    },
  };
}

const between = (from: View, to: View, share: number): View => ({
  x: from.x + (to.x - from.x) * share,
  y: from.y + (to.y - from.y) * share,
  // By ratio, so a zoom goes at one pace all the way.
  s: from.s * Math.pow(to.s / from.s, share),
  t: from.t + (to.t - from.t) * share,
});

/**
 * The view to draw: `target`, or on the way to it after `glide` was called. CSS cannot do this, since a
 * transition between two transforms turns the photo about the wrong point.
 */
export function useGlide(target: View, root: RefObject<HTMLElement | null>) {
  const systemReduced = usePrefersReducedMotion();
  const [move, setMove] = useState<{ from: View; curve: Curve; progress: number } | null>(null);
  const shown = move ? between(move.from, target, move.curve.at(move.progress)) : target;
  const latest = useRef(shown);
  useEffect(() => {
    latest.current = shown;
  });

  const frame = useRef(0);
  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    setMove(null);
  }, []);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  /** Glides from what is drawn now to the next target, in `times` times the token's time. */
  const glide = useCallback(
    (token: "--merino-spring-layout" | "--merino-dur-slow", times = 1) => {
      cancelAnimationFrame(frame.current);
      const element = root.current;
      const motion = element?.closest("[data-motion]")?.getAttribute("data-motion");
      const still = motion ? motion === "reduced" : systemReduced;
      const styles = element ? getComputedStyle(element) : null;
      const spring = springCurve(styles?.getPropertyValue("--merino-spring-layout") ?? "");
      const ms =
        token === "--merino-spring-layout"
          ? spring.ms
          : springCurve(styles?.getPropertyValue(token) ?? "").ms;
      if (still || !ms) return setMove(null);
      const curve = { ms: ms * times, at: spring.at };
      const from = latest.current;
      let start: number | undefined;
      const step = (now: number) => {
        start ??= now;
        const progress = (now - start) / curve.ms;
        if (progress >= 1) return setMove(null);
        setMove({ from, curve, progress });
        frame.current = requestAnimationFrame(step);
      };
      setMove({ from, curve, progress: 0 });
      frame.current = requestAnimationFrame(step);
    },
    [root, systemReduced],
  );

  return { shown, glide, stop, moving: move !== null };
}

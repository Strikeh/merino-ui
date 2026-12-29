"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Calls `onGone` once a row marked as leaving is done leaving: when its exit finishes, when the exit
 * is cancelled, and at once when no exit runs at all (animation turned off, or no stylesheet).
 * Attach the returned ref to the row.
 */
export function useLeaving<T extends HTMLElement>(
  leaving: boolean,
  onGone: () => void,
): RefObject<T | null> {
  const ref = useRef<T>(null);
  const latest = useRef(onGone);
  useEffect(() => {
    latest.current = onGone;
  });
  useEffect(() => {
    const element = ref.current;
    if (!leaving || !element) return;
    let live = true;
    // Only this recipe's own keyframes count: an unrelated paused or endless animation on the row must not keep it mounted.
    const running = (element.getAnimations?.() ?? []).filter(
      (a) =>
        a.playState !== "finished" &&
        (a as Partial<CSSAnimation>).animationName?.startsWith("merino-list-"),
    );
    // allSettled, because a cancelled animation rejects its finished promise and the row must still go.
    void Promise.allSettled(running.map((a) => a.finished)).then(() => {
      if (live) latest.current();
    });
    return () => {
      live = false;
    };
  }, [leaving]);
  return ref;
}

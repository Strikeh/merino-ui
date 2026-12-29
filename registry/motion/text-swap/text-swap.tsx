"use client";

import { useEffect, useState, type ComponentProps } from "react";

export interface TextSwapProps extends Omit<ComponentProps<"span">, "children"> {
  /** The text to show. When it changes the old text leaves and the new text enters. */
  text: string;
}

interface Leaving {
  key: number;
  text: string;
}

/** The copy that is leaving; it goes when its exit ends or is cancelled, or at once when none runs. */
function LeavingCopy({ text, onGone }: { text: string; onGone: () => void }) {
  const [node, setNode] = useState<HTMLSpanElement | null>(null);
  useEffect(() => {
    if (!node) return;
    let live = true;
    // Only this recipe's own keyframes count: an unrelated paused or endless animation must not keep the old copy mounted.
    const running = (node.getAnimations?.() ?? []).filter(
      (a) =>
        a.playState !== "finished" &&
        (a as Partial<CSSAnimation>).animationName?.startsWith("merino-text-"),
    );
    // allSettled, because a cancelled animation rejects its finished promise and the copy must still go.
    void Promise.allSettled(running.map((a) => a.finished)).then(() => {
      if (live) onGone();
    });
    return () => {
      live = false;
    };
  }, [node, onGone]);
  return (
    <span ref={setNode} data-state="out" aria-hidden="true">
      {text}
    </span>
  );
}

/** A short text that swaps in place. Needs text-swap.css. */
export function TextSwap({ text, className, ...props }: TextSwapProps) {
  const [current, setCurrent] = useState({ text, key: 0 });
  const [leaving, setLeaving] = useState<Leaving[]>([]);

  // Adjusting state during render is the supported way to derive state from a changed prop.
  if (current.text !== text) {
    setLeaving((list) => [...list, { key: current.key, text: current.text }]);
    setCurrent({ text, key: current.key + 1 });
  }

  const drop = (key: number): void => setLeaving((list) => list.filter((item) => item.key !== key));

  return (
    <span data-merino-text-swap className={className} {...props}>
      {leaving.map((item) => (
        <LeavingCopy key={item.key} text={item.text} onGone={() => drop(item.key)} />
      ))}
      <span key={current.key} data-state="in" data-initial={current.key === 0 ? "" : undefined}>
        {current.text}
      </span>
    </span>
  );
}

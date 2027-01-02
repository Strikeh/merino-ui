"use client";

import { useCallback, type Ref, type RefCallback } from "react";
import { cn } from "./cn";
import { fill } from "./hooks";

/**
 * The shared fold. A grid row going between 0fr and 1fr reaches the content's natural height without a
 * fixed size, and reverses from where it is when pressed again halfway.
 *
 * The element with these classes is the grid. Its one child clips (`min-h-0` and a hidden overflow),
 * and the children of that child are the content that fades and comes down. It is closed while it has
 * `data-state="closed"`, or Base UI's `data-starting-style` or `data-ending-style`: Base UI takes the
 * first of those off before React renders when the browser's page search opens a panel, so the match
 * has its height at once.
 *
 * With `data-handover` a fold closes because another opens: it takes the opening time and curve, and
 * the height the opening one measured, so what is below does not jump. The group they share sets
 * `--merino-fold-handover` to 1 itself, so it does not read the one of a group around it.
 */
export const foldRows = cn(
  "grid grid-rows-[1fr] grid-cols-[minmax(0,1fr)]",
  "data-[state=closed]:grid-rows-[0fr] data-starting-style:grid-rows-[0fr] data-ending-style:grid-rows-[0fr]",
  "[--merino-fold-opening:calc(var(--merino-open-fold-time)*(1+(var(--merino-fold-stretch,1)-1)*var(--merino-fold-height)))]",
  "[--merino-fold-closing:calc(var(--merino-close-fold-time)*(1+(var(--merino-fold-stretch,1)-1)*var(--merino-fold-height)))]",
  "[transition:grid-template-rows_calc(var(--merino-fold-opening)*var(--merino-fold-height))_var(--merino-open-fold-ease)_var(--merino-fold-wait)]",
  "data-[state=closed]:[transition:grid-template-rows_var(--merino-fold-closing)_var(--merino-close-fold-ease)_var(--merino-fold-wait)]",
  "data-ending-style:[transition:grid-template-rows_var(--merino-fold-closing)_var(--merino-close-fold-ease)_var(--merino-fold-wait)]",
  "data-handover:data-[state=closed]:[--merino-fold-opening:calc(var(--merino-open-fold-time)*(1+(var(--merino-fold-handover,1)-1)*var(--merino-fold-height)))]",
  "data-handover:data-ending-style:[--merino-fold-opening:calc(var(--merino-open-fold-time)*(1+(var(--merino-fold-handover,1)-1)*var(--merino-fold-height)))]",
  "data-handover:data-[state=closed]:[transition:grid-template-rows_calc(var(--merino-fold-opening)*var(--merino-fold-height))_var(--merino-open-fold-ease)_var(--merino-fold-wait)]",
  "data-handover:data-ending-style:[transition:grid-template-rows_calc(var(--merino-fold-opening)*var(--merino-fold-height))_var(--merino-open-fold-ease)_var(--merino-fold-wait)]",
);

/** Put beside `foldRows`, on the same element, unless the content stays in view while folded. */
export const foldContent = cn(
  "*:*:[transition:opacity_calc(var(--merino-fold-opening)*var(--merino-fold-fade))_var(--merino-ease-standard)_calc(var(--merino-fold-wait)_+_var(--merino-fold-delay)),translate_calc(var(--merino-fold-opening)*var(--merino-fold-height))_var(--merino-open-fold-ease)_var(--merino-fold-wait)]",
  "data-[state=closed]:*:*:opacity-0 data-starting-style:*:*:opacity-0 data-ending-style:*:*:opacity-0",
  "data-[state=closed]:*:*:[translate:0_calc(var(--merino-fold-shift)*-1)]",
  "data-starting-style:*:*:[translate:0_calc(var(--merino-fold-shift)*-1)]",
  "data-ending-style:*:*:[translate:0_calc(var(--merino-fold-shift)*-1)]",
  "data-[state=closed]:*:*:[transition:opacity_calc(var(--merino-fold-closing)*var(--merino-fold-fade))_var(--merino-ease-standard)_var(--merino-fold-wait),translate_var(--merino-fold-closing)_var(--merino-close-fold-ease)_var(--merino-fold-wait)]",
  "data-ending-style:*:*:[transition:opacity_calc(var(--merino-fold-closing)*var(--merino-fold-fade))_var(--merino-ease-standard)_var(--merino-fold-wait),translate_var(--merino-fold-closing)_var(--merino-close-fold-ease)_var(--merino-fold-wait)]",
  "data-handover:data-[state=closed]:*:*:[transition:opacity_calc(var(--merino-fold-opening)*var(--merino-fold-fade))_var(--merino-ease-standard)_var(--merino-fold-wait),translate_calc(var(--merino-fold-opening)*var(--merino-fold-height))_var(--merino-open-fold-ease)_var(--merino-fold-wait)]",
  "data-handover:data-ending-style:*:*:[transition:opacity_calc(var(--merino-fold-opening)*var(--merino-fold-fade))_var(--merino-ease-standard)_var(--merino-fold-wait),translate_calc(var(--merino-fold-opening)*var(--merino-fold-height))_var(--merino-open-fold-ease)_var(--merino-fold-wait)]",
);

/** For a fold that is put in the page already open: it starts folded, so it unfolds as it arrives. */
export const foldArrives = cn(
  "starting:grid-rows-[0fr] *:*:starting:opacity-0",
  "*:*:starting:[translate:0_calc(var(--merino-fold-shift)*-1)]",
);

/**
 * The turn of a chevron. While its panel moves, `useFold` puts it on the panel's time and curve; these
 * are the ones it starts on. Open is read from the `data-panel-open` of the trigger around it.
 */
export const foldTurn = cn(
  "[transition:rotate_var(--merino-close-fold-time)_var(--merino-close-fold-ease)]",
  "[[data-panel-open]_&]:[transition:rotate_calc(var(--merino-open-fold-time)*var(--merino-fold-height))_var(--merino-open-fold-ease)]",
);

/** A panel up to this many px takes the base time, one from `TALL` px up takes `SLOWEST` times it. */
const SHORT = 96;
const TALL = 480;
const SLOWEST = 1.4;

/** How many times the base time a panel of this height takes. */
export function foldStretch(height: number): number {
  const share = Math.min(1, Math.max(0, (height - SHORT) / (TALL - SHORT)));
  return Math.round((1 + (SLOWEST - 1) * share) * 1000) / 1000;
}

/**
 * Reading the height applies the page's pending styles, so a transition can start on the old number.
 * Such a transition is at its first frame and is given the new one here.
 */
function retime(element: Element, properties: string[], by: number): void {
  if (by === 1 || !element.getAnimations) return;
  for (const running of element.getAnimations()) {
    if (!properties.includes((running as CSSTransition).transitionProperty)) continue;
    const duration = Number(running.effect?.getTiming().duration);
    running.effect?.updateTiming({ duration: duration * by });
  }
}

const read = (element: Element, name: string): number =>
  Number(getComputedStyle(element).getPropertyValue(name)) || 1;

/** The height, and the content that fades and travels with it. */
function retimeFold(panel: Element, by: number): void {
  retime(panel, ["grid-template-rows"], by);
  for (const content of panel.firstElementChild?.children ?? []) {
    retime(content, ["opacity", "translate"], by);
  }
}

/** A panel's trigger, kept from while it was open: a closed one no longer says which it controls. */
const triggers = new WeakMap<Element, Element>();

/**
 * Puts a chevron on the clock and curve of its panel. It turns on the press, but Base UI moves the
 * panel a frame later, and only the panel's running transition has the number read since.
 */
function follow(trigger: Element, panel: Element): void {
  const height = panel
    .getAnimations?.()
    .find((a) => (a as CSSTransition).transitionProperty === "grid-template-rows");
  if (!height) return;
  // A CSS transition keeps its curve on the effect, not on its keyframes.
  const { duration, delay, easing } = height.effect!.getTiming();
  for (const running of trigger.getAnimations({ subtree: true })) {
    if ((running as CSSTransition).transitionProperty !== "rotate") continue;
    running.effect!.updateTiming({ duration: Number(duration), delay, easing });
    // A new transition gets its start only on the next frame: the chevron waits for it, or it would
    // lead by that frame.
    running.pause();
    running.currentTime = height.currentTime;
    const go = () => {
      // Another press has cancelled this turn: playing it or giving it a start would bring it back.
      if (running.playState !== "paused") return;
      if (height.startTime === null) running.play();
      else running.startTime = height.startTime;
    };
    void height.ready.then(go, go);
  }
}

/**
 * The folds closing for `opener` may have started on an earlier swap's time, before this one's height
 * was read. A group nested in this one keeps its own.
 */
function handOver(group: Element, shared: string, opener: Element, by: number): void {
  for (const other of group.querySelectorAll("[data-handover]")) {
    if (other === opener || other.closest(shared) !== group) continue;
    if (!other.matches("[data-state=closed], [data-ending-style]")) continue;
    retimeFold(other, by);
    const trigger = triggers.get(other);
    if (trigger) follow(trigger, other);
  }
}

/**
 * The ref of a fold: reads the height of its content before it moves, writes the stretch on the panel
 * and keeps the chevron of its trigger in step. `ref` is filled too. With `shared`, a
 * selector for a group above the panel, an opening fold also leaves its stretch there for the one that
 * closes in its place.
 */
export function useFold<T extends HTMLElement>(ref?: Ref<T>, shared?: string): RefCallback<T> {
  return useCallback(
    (panel: T | null) => {
      if (!panel) return;
      const empty = fill(ref, panel);
      const measure = (moving: boolean) => {
        const controls = panel.id
          ? (panel.getRootNode() as Document).querySelector?.(
              // Not CSS.escape, which jsdom lacks.
              `[aria-controls="${panel.id.replace(/["\\]/g, "\\$&")}"]`,
            )
          : null;
        if (controls) triggers.set(panel, controls);
        const height = panel.firstElementChild?.scrollHeight ?? 0;
        // Zero while the panel is hidden: it is measured again the moment it is shown.
        if (!height) return;
        const stretch = foldStretch(height);
        const group = shared ? panel.closest<HTMLElement>(shared) : null;
        const opening = !panel.matches("[data-ending-style], [data-state=closed]");
        // Only a fold that is moving hands over: an open one around the steps of a group is measured
        // again on every resize and would pass its own height to them.
        const hands = moving && opening && !!group;
        // What the folds closing for this one started with, read before it is written over.
        const handed = hands ? read(group, "--merino-fold-handover") : stretch;
        const moved = moving ? read(panel, "--merino-fold-stretch") : stretch;
        panel.style.setProperty("--merino-fold-stretch", String(stretch));
        if (shared && hands) {
          group.style.setProperty("--merino-fold-handover", String(stretch));
          handOver(group, shared, panel, stretch / handed);
        }
        if (!moving) return;
        retimeFold(panel, stretch / moved);
        const trigger = triggers.get(panel);
        if (trigger) follow(trigger, panel);
      };
      // A fold put in the page already open unfolds from its starting styles, so no attribute changes
      // to tell that it moves. Asking for its animations starts that transition.
      measure(
        !!panel.getAnimations &&
          panel
            .getAnimations()
            .some((a) => (a as CSSTransition).transitionProperty === "grid-template-rows"),
      );
      // The browser's page search measures the match in the task that reveals it, so the panel and its
      // text have to be whole then, not on their way. The times come back once that frame has been drawn.
      let frame = 0;
      let restore = () => {};
      const reveal = () => {
        // A second match in the same frames must not take the first's zero for the panel's own time.
        cancelAnimationFrame(frame);
        restore();
        const own = ["--merino-open-fold-time", "--merino-fold-delay", "--merino-fold-wait"].map(
          (name) => [name, panel.style.getPropertyValue(name)] as const,
        );
        for (const [name] of own) panel.style.setProperty(name, "0s");
        restore = () => {
          for (const [name, value] of own) {
            if (value) panel.style.setProperty(name, value);
            else panel.style.removeProperty(name);
          }
          restore = () => {};
        };
        // A frame callback runs before its paint, so the times go back only in the second one.
        const afterPaint = () => (frame = requestAnimationFrame(() => restore()));
        frame = requestAnimationFrame(afterPaint);
      };
      panel.addEventListener("beforematch", reveal);
      // The number is kept right before a press: fonts load, the width changes, content arrives.
      const clip = panel.firstElementChild;
      const sizes =
        typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => measure(false));
      const watchContent = () => {
        sizes?.disconnect();
        for (const child of clip?.children ?? []) sizes?.observe(child);
      };
      watchContent();
      // Watched rather than read on render: a Base UI panel changes these after its owner has rendered.
      // One observer for both: content that arrives with the change that opens a fold must not be
      // measured first, which would write the new number over the one the transition started with.
      const changes = new MutationObserver((records) => {
        if (records.some((record) => record.type === "childList")) watchContent();
        measure(records.some((record) => record.type === "attributes"));
      });
      changes.observe(panel, {
        attributes: true,
        attributeFilter: [
          "data-state",
          "data-starting-style",
          "data-ending-style",
          "data-clamped",
          "hidden",
        ],
      });
      if (clip) changes.observe(clip, { childList: true });
      return () => {
        cancelAnimationFrame(frame);
        restore();
        panel.removeEventListener("beforematch", reveal);
        changes.disconnect();
        sizes?.disconnect();
        empty();
      };
    },
    [ref, shared],
  );
}

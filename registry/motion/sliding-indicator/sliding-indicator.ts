"use client";

import { useLayoutEffect, type RefObject } from "react";

/**
 * Measures the item marked data-active="true" inside the container and writes its left offset and
 * width, in pixels, to --merino-indicator-x and --merino-indicator-w; with no active item it clears
 * them. Every item marked with a data-active attribute is observed, so a font loading or a sibling
 * growing re-measures. The first measure and every re-measure happen with data-ready off, so only a
 * change of active item slides.
 */
export function useSlidingIndicator(ref: RefObject<HTMLElement | null>, active: unknown): void {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const measure = (): void => {
      const item = root.querySelector<HTMLElement>('[data-active="true"]');
      if (!item) {
        root.style.removeProperty("--merino-indicator-x");
        root.style.removeProperty("--merino-indicator-w");
        return;
      }
      root.style.setProperty("--merino-indicator-x", String(item.offsetLeft));
      root.style.setProperty("--merino-indicator-w", String(item.offsetWidth));
    };
    measure();
    // Frame order matters: the browser must paint the first measure before data-ready turns the transition on.
    let frame = requestAnimationFrame(() => root.setAttribute("data-ready", "true"));
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(() => {
            cancelAnimationFrame(frame);
            root.removeAttribute("data-ready");
            measure();
            frame = requestAnimationFrame(() => root.setAttribute("data-ready", "true"));
          });
    observer?.observe(root);
    for (const item of root.querySelectorAll("[data-active]")) observer?.observe(item);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
    // The effect re-measures when the active item changes; the item itself is read from the DOM.
  }, [ref, active]);
}
